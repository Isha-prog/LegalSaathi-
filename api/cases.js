// GET  /api/cases        -> the signed-in user's cases, newest first
// POST /api/cases        -> create or update one case (matched by its case id)
// DELETE /api/cases?id=  -> remove one case

import { getDb } from "../lib/db.js";
import { requireUser } from "../lib/auth.js";
import { allow, readJson, send, sendError, clip } from "../lib/http.js";

const STATUSES = new Set([
  "draft", "analyzed", "guidance_ready", "document_generated",
  "filed", "in_progress", "resolved", "closed",
]);

function toClient(doc) {
  return {
    id: doc.caseId,
    title: doc.title,
    categoryKey: doc.categoryKey,
    status: doc.status,
    queryText: doc.queryText || "",
    keyDate: doc.keyDate || null,
    updatedAt: doc.updatedAt instanceof Date ? doc.updatedAt.toISOString() : doc.updatedAt,
  };
}

export default async function handler(req, res) {
  if (!allow(req, res, ["GET", "POST", "DELETE"])) return;
  try {
    const p = requireUser(req);
    if (!p) return send(res, 401, { error: "UNAUTHORIZED" });
    const db = await getDb();
    const cases = db.collection("cases");

    if (req.method === "GET") {
      const docs = await cases.find({ userId: p.sub }).sort({ updatedAt: -1 }).limit(200).toArray();
      return send(res, 200, { cases: docs.map(toClient) });
    }

    if (req.method === "DELETE") {
      const id = clip(req.query?.id, 40);
      if (!id) return send(res, 400, { error: "ID_REQUIRED" });
      await cases.deleteOne({ userId: p.sub, caseId: id });
      return send(res, 200, { ok: true });
    }

    const c = readJson(req).case || {};
    const caseId = clip(c.id, 40).trim();
    if (!/^[A-Za-z0-9-]{3,40}$/.test(caseId)) return send(res, 400, { error: "ID_INVALID" });
    const status = STATUSES.has(c.status) ? c.status : "draft";
    const now = new Date();
    await cases.updateOne(
      { userId: p.sub, caseId },
      {
        $set: {
          title: clip(c.title, 120),
          categoryKey: clip(c.categoryKey, 40) || "general",
          status,
          queryText: clip(c.queryText, 4000),
          keyDate: /^\d{4}-\d{2}-\d{2}$/.test(c.keyDate || "") ? c.keyDate : null,
          updatedAt: now,
        },
        $setOnInsert: { userId: p.sub, caseId, createdAt: now },
      },
      { upsert: true },
    );
    return send(res, 200, { ok: true });
  } catch (err) {
    return sendError(res, err);
  }
}
