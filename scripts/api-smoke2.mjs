// Extra checks for the AI modules (run with the main smoke test).
import analyzeH, { normalize } from "../api/analyze.js";
import bhashiniH from "../api/bhashini.js";
import healthH from "../api/health.js";
import { computeDeadlines, buildIcs } from "../frontend/src/legal/deadlines.js";

function call(handler, { method = "POST", body = {}, headers = {} } = {}) {
  return new Promise((resolve) => {
    const res = { statusCode: 200, setHeader() {}, end(s) { resolve({ status: this.statusCode, body: JSON.parse(s) }); } };
    Promise.resolve(handler({ method, body, headers, query: {} }, res));
  });
}
let failed = 0;
const check = (name, ok, extra = "") => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); if (!ok) failed++; };
for (const k of ["ANTHROPIC_API_KEY", "MONGODB_URI", "VOYAGE_API_KEY", "BHASHINI_USER_ID", "BHASHINI_API_KEY"]) delete process.env[k];

let r = await call(analyzeH, { body: { text: "Flipkart delivered a broken phone and refuses refund of ₹12,000", lang: "en" } });
check("analyze: rules fallback without key", r.body.method === "rules" && r.body.category.key === "consumer" && r.body.extracted.amount[0] === "₹12,000");

process.env.ANTHROPIC_API_KEY = "test";
const realFetch = globalThis.fetch;
globalThis.fetch = async () => ({ ok: true, text: async () => JSON.stringify({ content: [{ type: "text", text: '```json\n{"category":"consumer","confidence":91,"reason":"Defective product from an online seller.","amounts":["₹12,000"],"parties":["Flipkart"],"durations":[],"incidentDate":"2026-11-20","keyDateMeaning":"delivery date","urgency":"medium","summary":"Seller refuses refund for a broken phone.","clarifyingQuestion":null}\n```' }] }) });
r = await call(analyzeH, { body: { text: "Flipkart delivered a broken phone and refuses refund of ₹12,000", lang: "en" } });
check("analyze: AI JSON parsed and normalised", r.body.method === "ai" && r.body.category.confidence === 91 && r.body.category.level === "high" && r.body.extracted.incidentDate === "2026-11-20");
globalThis.fetch = async () => ({ ok: false, status: 500, text: async () => "boom" });
r = await call(analyzeH, { body: { text: "Flipkart delivered a broken phone and refuses refund", lang: "en" } });
check("analyze: AI failure falls back to rules", r.body.method === "rules" && r.body.aiError === true);
globalThis.fetch = realFetch;
delete process.env.ANTHROPIC_API_KEY;

const n = normalize({ category: "astrology", confidence: 140, incidentDate: "yesterday", parties: "x" }, "en");
check("analyze: invalid model output is sanitised", n.category.key === "general" && n.category.confidence === 100 && n.extracted.incidentDate === null && n.extracted.party.length === 0);

r = await call(bhashiniH, { body: { task: "asr", lang: "mr", audio: "x" } });
check("bhashini: 503 when not configured", r.status === 503);
r = await call(healthH, { method: "GET" });
check("health: features reported", r.body.features && r.body.retrieval === "keyword" && r.body.features.languages.length === 0);

const d = computeDeadlines("consumer", "2025-01-10", new Date(2026, 11, 8));
check("deadlines: consumer limit is 2 years", d[0].due === "2027-01-10" && d[0].status === "open");
const w = computeDeadlines("employment", "2026-12-05", new Date(2026, 11, 8)); // Saturday -> Mon, Tue
check("deadlines: final wages in 2 working days (Sundays skipped)", w[0].due === "2026-12-08" && w[0].status === "soon", w[0].due);
const rti = computeDeadlines("rti", "2026-10-01", new Date(2026, 11, 8));
check("deadlines: RTI reply 30 days, appeal 60, second appeal undated", rti[0].due === "2026-10-31" && rti[0].status === "passed" && rti[1].due === "2026-11-30" && rti[2].due === null);
check("deadlines: general has none", computeDeadlines("general", "2026-01-01").length === 0);
const ics = buildIcs(d, "en", "LS-2026-0004");
check("reminders: .ics has event and alarms", ics.includes("BEGIN:VEVENT") && ics.includes("DTSTART;VALUE=DATE:20270110") && ics.includes("TRIGGER:-P3D"));

console.log(failed ? `\n${failed} check(s) failed` : "\nAll AI-module checks passed");
process.exit(failed ? 1 : 0);
