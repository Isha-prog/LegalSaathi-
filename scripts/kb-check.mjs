// Validates the knowledge base: unique ids, known acts, both languages present.
import { KB, ACTS } from "../frontend/src/legal/knowledge.js";

let problems = 0;
const ids = new Set();
for (const e of KB) {
  const where = `entry "${e.id}"`;
  if (!e.id || ids.has(e.id)) { console.error(`${where}: missing or duplicate id`); problems++; }
  ids.add(e.id);
  if (!ACTS[e.act]) { console.error(`${where}: unknown act "${e.act}"`); problems++; }
  for (const f of ["title", "text"]) {
    for (const l of ["en", "hi"]) {
      if (!e[f]?.[l] || e[f][l].length < 3) { console.error(`${where}: ${f}.${l} is empty`); problems++; }
    }
  }
  if (!/[\u0900-\u097F]/.test(e.keys || "")) { console.error(`${where}: keys need Devanagari words for Hindi voice input`); problems++; }
}
console.log(problems ? `${problems} problem(s) found` : `Knowledge base OK: ${KB.length} passages across ${new Set(KB.map((e) => e.act)).size} sources`);
process.exit(problems ? 1 : 0);
