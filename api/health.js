// GET /api/health -> what's configured; the frontend uses `features` to decide what to show.
import { dbConfigured } from "../lib/db.js";
import { claudeConfigured, voyageConfigured, CLAUDE_MODEL, VOYAGE_MODEL } from "../lib/ai.js";
import { vectorConfigured } from "../lib/search.js";
import { bhashiniConfigured, bhashiniLanguages } from "../lib/bhashini.js";
import { KB, KB_VERSION } from "../frontend/src/legal/knowledge.js";
import { send } from "../lib/http.js";

export default async function handler(req, res) {
  let languages = [];
  let bhashini = bhashiniConfigured() ? "configured" : "not_configured";
  if (bhashiniConfigured()) {
    try {
      languages = await Promise.race([bhashiniLanguages(), new Promise((_, r) => setTimeout(() => r(new Error("timeout")), 6000))]);
    } catch (e) {
      bhashini = "error";
      console.error("Bhashini languages failed:", e.message);
    }
  }
  send(res, 200, {
    ok: true,
    database: dbConfigured() ? "configured" : "not_configured",
    auth: process.env.AUTH_SECRET ? "configured" : "not_configured",
    ai: claudeConfigured() ? `configured (${CLAUDE_MODEL})` : "passages_only",
    embeddings: voyageConfigured() ? `configured (${VOYAGE_MODEL})` : "not_configured",
    retrieval: vectorConfigured() ? "hybrid" : "keyword",
    bhashini,
    knowledgeBase: { version: KB_VERSION, passages: KB.length },
    features: { ai: claudeConfigured(), hybrid: vectorConfigured(), languages },
  });
}
