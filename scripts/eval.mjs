// Runs the evaluation suites from the command line.
//   npm run eval                                       keyword + rules baselines (no keys needed)
//   node --env-file=.env.local scripts/eval.mjs all    also hybrid, AI classification, faithfulness
process.env.EVAL_PUBLIC = "true";
const { default: handler } = await import("../api/eval.js");

const call = (suite, extra = {}) => new Promise((resolve) => {
  const res = { statusCode: 200, setHeader() {}, end(s) { resolve(JSON.parse(s)); } };
  handler({ method: "POST", headers: {}, body: { suite, ...extra } }, res);
});

const all = process.argv.includes("all");
const r = (await call("retrieval")).result;
console.log("Retrieval   keyword  Hit@1 %s%%  Hit@3 %s%%  MRR %s  no-match %s%%", r.keyword.hit1, r.keyword.hit3, r.keyword.mrr, r.keyword.noMatchAccuracy);
if (r.hybrid) console.log("            hybrid   Hit@1 %s%%  Hit@3 %s%%  MRR %s  no-match %s%%", r.hybrid.hit1, r.hybrid.hit3, r.hybrid.mrr, r.hybrid.noMatchAccuracy);
for (const f of (r.hybrid || r.keyword).failures) console.log("   miss:", f.q, "| expected", f.expect.join(",") || "none", "| got", f.got.join(",") || "none");

const c = (await call("classification")).result;
console.log("Classification  rules %s%%%s", c.rules.accuracy, c.ai ? `   AI ${c.ai.accuracy}% (confident & correct ${c.ai.confidentAccuracy}%)` : "");
if (all) {
  const f = (await call("faithfulness", { n: 6 })).result;
  if (f.items) console.log("Faithfulness  %s%% claims supported, %s%% answers fully supported, citations valid %s%%", f.faithfulness, f.fullySupported, f.citationValidity);
  else console.log("Faithfulness ", f.note);
}
process.exit(0);
