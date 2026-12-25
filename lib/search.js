// Hybrid retrieval: keyword scoring (always available) + semantic vector search
// (Voyage embeddings in MongoDB Atlas Vector Search), merged with
// reciprocal rank fusion. Falls back to keyword-only when either service is missing.

import { retrieve } from "../frontend/src/legal/retrieve.js";
import { KB } from "../frontend/src/legal/knowledge.js";
import { embed, voyageConfigured } from "./ai.js";
import { getDb, dbConfigured } from "./db.js";

export const VECTOR_COLLECTION = "kb_passages";
export const VECTOR_INDEX = "kb_vector";
// Atlas reports cosine similarity as (1 + cos) / 2, so 0.5 means unrelated.
// Tune with the Evaluation page.
export const VECTOR_MIN = Number(process.env.VECTOR_MIN_SCORE || 0.74);

const BY_ID = new Map(KB.map((e) => [e.id, e]));

export const vectorConfigured = () => voyageConfigured() && dbConfigured();

export function passageText(e) {
  return [e.title.en, e.title.hi, e.section, e.text.en, e.text.hi, e.keys].join("\n");
}

export async function vectorSearch(query, k = 5, queryVector = null) {
  const vector = queryVector || (await embed([query], "query"))[0];
  const db = await getDb();
  const rows = await db.collection(VECTOR_COLLECTION).aggregate([
    { $vectorSearch: { index: VECTOR_INDEX, path: "embedding", queryVector: vector, numCandidates: 60, limit: k } },
    { $project: { _id: 1, score: { $meta: "vectorSearchScore" } } },
  ]).toArray();
  return rows
    .filter((r) => BY_ID.has(r._id))
    .map((r) => ({ id: r._id, score: Math.round(r.score * 1000) / 1000 }));
}

// Returns { results: KB entries (best first), method, keyword, vector }.
export async function hybridRetrieve(query, { limit = 3, mode = "auto", queryVector = null } = {}) {
  const keyword = retrieve(query, { limit: 8, relative: 0.35 });
  const keywordTop = retrieve(query, { limit });
  if (mode === "keyword" || !vectorConfigured()) {
    return { results: keywordTop, method: "keyword", keyword: keyword.map((e) => e.id), vector: [] };
  }
  let vector = [];
  try {
    vector = (await vectorSearch(query, 6, queryVector)).filter((v) => v.score >= VECTOR_MIN);
  } catch (e) {
    console.error("vector search failed, using keyword only:", e.message);
    return { results: keywordTop, method: "keyword", keyword: keyword.map((e) => e.id), vector: [], vectorError: true };
  }
  // Reciprocal rank fusion (k = 60 is the standard constant).
  const fused = new Map();
  keyword.forEach((e, i) => fused.set(e.id, (fused.get(e.id) || 0) + 1 / (60 + i)));
  vector.forEach((v, i) => fused.set(v.id, (fused.get(v.id) || 0) + 1 / (60 + i)));
  const ranked = [...fused.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => BY_ID.get(id));
  const results = ranked.slice(0, limit);
  return { results, method: "hybrid", keyword: keyword.map((e) => e.id), vector };
}
