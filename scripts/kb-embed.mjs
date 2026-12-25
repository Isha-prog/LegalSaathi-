// Embeds every knowledge-base passage with Voyage and stores it in MongoDB Atlas,
// then creates the vector search index. Run after changing knowledge.js:
//
//   node --env-file=.env.local scripts/kb-embed.mjs
//
// Needs MONGODB_URI (an Atlas cluster; vector search is an Atlas feature) and VOYAGE_API_KEY.

import crypto from "node:crypto";
import { KB, KB_VERSION } from "../frontend/src/legal/knowledge.js";
import { embed, EMBED_DIM, VOYAGE_MODEL } from "../lib/ai.js";
import { getDb } from "../lib/db.js";
import { passageText, VECTOR_COLLECTION, VECTOR_INDEX } from "../lib/search.js";

if (!process.env.MONGODB_URI || !process.env.VOYAGE_API_KEY) {
  console.error("Set MONGODB_URI and VOYAGE_API_KEY (e.g. in .env.local) first.");
  process.exit(1);
}

const db = await getDb();
const col = db.collection(VECTOR_COLLECTION);
const existing = new Map((await col.find({}, { projection: { hash: 1 } }).toArray()).map((d) => [d._id, d.hash]));

const todo = KB.map((e) => {
  const text = passageText(e);
  const hash = crypto.createHash("sha1").update(VOYAGE_MODEL + EMBED_DIM + text).digest("hex");
  return { e, text, hash };
}).filter((x) => existing.get(x.e.id) !== x.hash);

console.log(`${KB.length} passages, ${todo.length} new or changed`);
for (let i = 0; i < todo.length; i += 32) {
  const batch = todo.slice(i, i + 32);
  const vectors = await embed(batch.map((x) => x.text), "document");
  await col.bulkWrite(batch.map((x, j) => ({
    replaceOne: {
      filter: { _id: x.e.id },
      replacement: { _id: x.e.id, act: x.e.act, embedding: vectors[j], hash: x.hash, kbVersion: KB_VERSION, updatedAt: new Date() },
      upsert: true,
    },
  })));
  console.log(`  embedded ${Math.min(i + 32, todo.length)}/${todo.length}`);
}

const ids = new Set(KB.map((e) => e.id));
const stale = [...existing.keys()].filter((id) => !ids.has(id));
if (stale.length) {
  await col.deleteMany({ _id: { $in: stale } });
  console.log(`removed ${stale.length} deleted passages`);
}

const indexes = await col.listSearchIndexes().toArray().catch(() => []);
if (!indexes.some((ix) => ix.name === VECTOR_INDEX)) {
  await col.createSearchIndex({
    name: VECTOR_INDEX,
    type: "vectorSearch",
    definition: { fields: [{ type: "vector", path: "embedding", numDimensions: EMBED_DIM, similarity: "cosine" }] },
  });
  console.log(`created vector index "${VECTOR_INDEX}" (Atlas takes about a minute to build it)`);
} else {
  console.log(`vector index "${VECTOR_INDEX}" already exists`);
}
process.exit(0);
