// POST /api/chat  { question, lang, history?: [{role, content}] }
//
// lang: "hi" | "en" (answered directly) or a Bhashini language code such as
// "mr", "ta", "bn" (question translated to English, answered, translated back).
//
// 1. Hybrid retrieval (keyword + vector search when configured).
// 2. No match             -> NALSA 15100.
// 3. No ANTHROPIC_API_KEY  -> the passages themselves.
// 4. With a key            -> Claude explains ONLY those passages.

import { buildQuery, composePassageAnswer, toSource, isEmergency, copyFor, NALSA } from "../frontend/src/legal/retrieve.js";
import { allow, readJson, send, clip } from "../lib/http.js";
import { verifyToken, bearer } from "../lib/auth.js";
import { getDb, dbConfigured } from "../lib/db.js";
import { claude, claudeConfigured } from "../lib/ai.js";
import { hybridRetrieve } from "../lib/search.js";
import { bhashiniConfigured, bhashiniTranslate, BHASHINI_LANGS } from "../lib/bhashini.js";

export function systemPrompt(lang) {
  const language = lang === "hi"
    ? "Hindi written in Devanagari script, using everyday words (use common English legal terms like FIR or RTI where people use them)"
    : "simple Indian English";
  return [
    "You are LegalSaathi, a legal information assistant for people in India who are not lawyers.",
    "Answer ONLY from the numbered law passages provided in the user's message. Do not use any other knowledge.",
    `Reply in ${language}.`,
    "Explain what the law says about the person's situation in 3 to 6 short sentences, then give 2 or 3 practical next steps, each on its own line starting with a dash.",
    "Cite passages inline like [1] or [2] right after the sentence they support.",
    "Never invent section numbers, punishments, time limits, fees, amounts or helpline numbers that are not in the passages.",
    `If the passages do not actually answer the question, say so in one sentence and tell the person to call the free NALSA legal aid helpline ${NALSA.number}.`,
    "If the person may be in danger right now, first tell them to call 112.",
    "Write plain text only: no markdown, no bold, no headings, no tables. Your answer will also be read aloud.",
    "End with one short line saying this is legal information, not legal advice.",
  ].join("\n");
}

export function userPrompt(question, sources) {
  const passages = sources
    .map((s, i) => `[${i + 1}] ${s.act}, ${s.section}: ${s.title}\n${s.text}`)
    .join("\n\n");
  return `Law passages:\n\n${passages}\n\nQuestion: ${question}`;
}

export async function explain({ question, lang, sources, history = [] }) {
  const prior = history
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && m.content)
    .slice(-4)
    .map((m) => ({ role: m.role, content: clip(m.content, 1200) }));
  while (prior.length && prior[0].role !== "user") prior.shift();
  const text = await claude({
    system: systemPrompt(lang),
    messages: [...prior, { role: "user", content: userPrompt(question, sources) }],
  });
  return text.replace(/\*\*|__|#{1,6}\s/g, "").trim();
}

// Core pipeline for hi/en. Exported so the evaluation endpoint can reuse it.
export async function answer({ question, lang, history = [], retrievalMode = "auto" }) {
  const query = buildQuery(question, history);
  const found = await hybridRetrieve(query, { limit: 3, mode: retrievalMode });
  const base = composePassageAnswer(found.results, lang, question);
  let payload = { ...base, retrieval: found.method };
  if (found.results.length > 0 && claudeConfigured()) {
    try {
      const sources = found.results.map((r) => toSource(r, lang));
      const text = await explain({ question, lang, sources, history });
      payload = {
        mode: "ai", answer: text, spoken: text.replace(/\[\d+\]/g, ""), sources,
        helpline: NALSA.number, emergency: isEmergency(question), retrieval: found.method,
      };
    } catch (e) {
      console.error("AI explanation failed, falling back to passages:", e.message);
      payload.aiError = true;
    }
  }
  return payload;
}

async function logChat(req, { question, lang, mode, sourceIds }) {
  if (process.env.LOG_CHATS !== "true" || !dbConfigured()) return;
  try {
    let userId = null;
    try { userId = verifyToken(bearer(req))?.sub || null; } catch { /* auth not configured */ }
    const db = await getDb();
    await db.collection("chats").insertOne({ userId, question, lang, mode, sourceIds, createdAt: new Date() });
  } catch (e) {
    console.error("chat log failed:", e.message);
  }
}

export default async function handler(req, res) {
  if (!allow(req, res, ["POST"])) return;
  const body = readJson(req);
  const question = clip(body.question, 1500).trim();
  const lang = String(body.lang || "en");
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  if (question.length < 2) return send(res, 400, { error: "QUESTION_REQUIRED" });

  // Other Indian languages through Bhashini: translate in, answer in English, translate out.
  if (BHASHINI_LANGS.includes(lang)) {
    if (!bhashiniConfigured()) return send(res, 400, { error: "LANGUAGE_NOT_AVAILABLE" });
    try {
      const qEn = await bhashiniTranslate(question, lang, "en");
      const p = await answer({ question: qEn, lang: "en" });
      const translated = await bhashiniTranslate(p.answer, "en", lang);
      const spokenEn = p.mode === "passages" ? `${p.sources[0].title}. ${p.sources[0].text}` : p.spoken || p.answer;
      const spoken = p.mode === "passages" ? await bhashiniTranslate(spokenEn, "en", lang) : translated;
      await logChat(req, { question, lang, mode: p.mode, sourceIds: p.sources.map((s) => s.id) });
      return send(res, 200, {
        ...p, answer: translated, spoken: spoken.replace(/\[\d+\]/g, ""), translatedFrom: "en",
        questionEn: qEn, disclaimer: await bhashiniTranslate(copyFor("en").footer, "en", lang),
      });
    } catch (e) {
      console.error("Bhashini chat failed:", e.message);
      return send(res, 502, { error: "TRANSLATION_FAILED" });
    }
  }

  const l = lang === "hi" ? "hi" : "en";
  const payload = await answer({ question, lang: l, history });
  await logChat(req, { question, lang: l, mode: payload.mode, sourceIds: payload.sources.map((s) => s.id) });
  return send(res, 200, { ...payload, disclaimer: copyFor(l).footer });
}
