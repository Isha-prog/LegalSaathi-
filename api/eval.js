// Evaluation harness.
//   POST /api/eval { suite: "retrieval" }       keyword vs hybrid retrieval on the test set
//   POST /api/eval { suite: "classification" }  rules vs AI category accuracy
//   POST /api/eval { suite: "faithfulness", n } AI answers judged claim-by-claim against their passages
//   GET  /api/eval                               recent runs (when MongoDB is configured)
// Needs a signed-in user (these calls cost API credits) unless EVAL_PUBLIC=true.

import { allow, readJson, send, sendError } from "../lib/http.js";
import { requireUser } from "../lib/auth.js";
import { getDb, dbConfigured } from "../lib/db.js";
import { claudeJson, claudeConfigured, embed, voyageConfigured } from "../lib/ai.js";
import { hybridRetrieve, vectorConfigured, VECTOR_MIN } from "../lib/search.js";
import { retrieve, toSource } from "../frontend/src/legal/retrieve.js";
import { analyzeRules } from "../frontend/src/legal/extract.js";
import { RETRIEVAL_CASES, CLASSIFICATION_CASES } from "../frontend/src/legal/evalset.js";
import { scoreRetrieval, scoreClassification } from "../frontend/src/legal/evaluate.js";
import { analyze } from "./analyze.js";
import { explain } from "./chat.js";

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  }));
  return out;
}

async function runRetrieval() {
  const keyword = scoreRetrieval(RETRIEVAL_CASES.map((c) => ({ case: c, got: retrieve(c.q).map((e) => e.id) })));
  if (!vectorConfigured()) return { keyword, hybrid: null, note: "Vector search is not configured (needs VOYAGE_API_KEY and MONGODB_URI, then npm run kb:embed)." };
  const vectors = await embed(RETRIEVAL_CASES.map((c) => c.q), "query");
  const rows = await pool(RETRIEVAL_CASES, 6, async (c, i) => {
    const r = await hybridRetrieve(c.q, { queryVector: vectors[i] });
    return { case: c, got: r.results.map((e) => e.id) };
  });
  return { keyword, hybrid: scoreRetrieval(rows), vectorMinScore: VECTOR_MIN };
}

async function runClassification() {
  const rules = scoreClassification(CLASSIFICATION_CASES.map((c) => {
    const a = analyzeRules(c.text, "en");
    return { case: c, got: a.category.key, confidence: a.category.confidence };
  }));
  if (!claudeConfigured()) return { rules, ai: null, note: "ANTHROPIC_API_KEY is not set." };
  const rows = await pool(CLASSIFICATION_CASES, 5, async (c) => {
    const a = await analyze(c.text, /[\u0900-\u097F]/.test(c.text) ? "hi" : "en");
    return { case: c, got: a.category.key, confidence: a.method === "ai" ? a.category.confidence : null };
  });
  return { rules, ai: scoreClassification(rows) };
}

const JUDGE = [
  "You check whether an answer is fully supported by the law passages it was given.",
  "Split the answer into its factual claims (ignore greetings, the disclaimer and generic advice like 'keep copies').",
  "For each claim decide if the passages state or directly imply it. A claim with a number, deadline, section or punishment not in the passages is unsupported.",
  'Return ONLY JSON: {"claims":[{"claim":"...","supported":true|false,"passage":1}],"notes":"one sentence"}',
].join("\n");

async function runFaithfulness(n) {
  if (!claudeConfigured()) return { note: "ANTHROPIC_API_KEY is not set." };
  const covered = RETRIEVAL_CASES.filter((c) => c.expect.length > 0);
  // Spread the sample across the test set rather than taking the first n.
  const step = covered.length / n;
  const sample = Array.from({ length: n }, (_, i) => covered[Math.floor(i * step)]);
  const items = await pool(sample, 3, async (c) => {
    const lang = c.lang === "hi" ? "hi" : "en";
    const found = await hybridRetrieve(c.q);
    if (!found.results.length) return { q: c.q, skipped: "no passages retrieved" };
    const sources = found.results.map((r) => toSource(r, lang));
    const answer = await explain({ question: c.q, lang, sources });
    const cites = [...answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
    const judged = await claudeJson({
      system: JUDGE, maxTokens: 900,
      messages: [{ role: "user", content: `Passages:\n${sources.map((s, i) => `[${i + 1}] ${s.section}: ${s.text}`).join("\n\n")}\n\nAnswer:\n${answer}` }],
    });
    const claims = Array.isArray(judged.claims) ? judged.claims : [];
    const supported = claims.filter((x) => x.supported === true).length;
    return {
      q: c.q, answer, sources: sources.map((s) => s.section),
      claims, faithfulness: claims.length ? Math.round((supported / claims.length) * 1000) / 10 : 100,
      citesSomething: cites.length > 0,
      citationsValid: cites.every((k) => k >= 1 && k <= sources.length),
      notes: judged.notes || "",
    };
  });
  const scored = items.filter((x) => !x.skipped);
  const avg = (f) => (scored.length ? Math.round((scored.reduce((s, x) => s + f(x), 0) / scored.length) * 10) / 10 : 0);
  return {
    n: scored.length,
    faithfulness: avg((x) => x.faithfulness),
    fullySupported: avg((x) => (x.faithfulness === 100 ? 100 : 0)),
    citationRate: avg((x) => (x.citesSomething ? 100 : 0)),
    citationValidity: avg((x) => (x.citationsValid ? 100 : 0)),
    items,
  };
}

export default async function handler(req, res) {
  if (!allow(req, res, ["GET", "POST"])) return;
  try {
    const user = process.env.EVAL_PUBLIC === "true" ? { sub: "public" } : requireUser(req);
    if (!user) return send(res, 401, { error: "UNAUTHORIZED" });

    if (req.method === "GET") {
      if (!dbConfigured()) return send(res, 200, { runs: [] });
      const db = await getDb();
      const runs = await db.collection("eval_runs").find({}, { projection: { "result.items": 0, "result.keyword.failures": 0, "result.hybrid.failures": 0 } })
        .sort({ createdAt: -1 }).limit(15).toArray();
      return send(res, 200, { runs: runs.map(({ _id, ...r }) => r) });
    }

    const body = readJson(req);
    const started = Date.now();
    let result;
    if (body.suite === "retrieval") result = await runRetrieval();
    else if (body.suite === "classification") result = await runClassification();
    else if (body.suite === "faithfulness") result = await runFaithfulness(Math.max(2, Math.min(8, Number(body.n) || 6)));
    else return send(res, 400, { error: "SUITE_INVALID" });

    const run = { suite: body.suite, result, ms: Date.now() - started, createdAt: new Date(), config: { ai: claudeConfigured(), embeddings: voyageConfigured() } };
    if (dbConfigured()) {
      try { await (await getDb()).collection("eval_runs").insertOne({ ...run }); } catch (e) { console.error("eval save failed:", e.message); }
    }
    return send(res, 200, run);
  } catch (err) {
    return sendError(res, err);
  }
}
