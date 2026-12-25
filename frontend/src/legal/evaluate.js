// Metrics for the Evaluation page and `npm run eval`.
import { KB } from "./knowledge.js";

const ACT_OF = new Map(KB.map((e) => [e.id, e.act]));
const pct = (n, d) => (d ? Math.round((n / d) * 1000) / 10 : 0);

// rows: [{ case, got: [ids best-first] }]
export function scoreRetrieval(rows) {
  const covered = rows.filter((r) => r.case.expect.length > 0);
  const uncovered = rows.filter((r) => r.case.expect.length === 0);
  const hit = (r, k) => r.got.slice(0, k).some((id) => r.case.expect.includes(id));
  const mrr = covered.reduce((s, r) => {
    const i = r.got.findIndex((id) => r.case.expect.includes(id));
    return s + (i >= 0 ? 1 / (i + 1) : 0);
  }, 0);
  const byAct = {};
  for (const r of covered) {
    const act = ACT_OF.get(r.case.expect[0]) || "other";
    byAct[act] ||= { total: 0, hit3: 0 };
    byAct[act].total++;
    if (hit(r, 3)) byAct[act].hit3++;
  }
  const failures = rows.filter((r) => (r.case.expect.length ? !hit(r, 3) : r.got.length > 0))
    .map((r) => ({ q: r.case.q, expect: r.case.expect, got: r.got.slice(0, 3) }));
  return {
    total: rows.length,
    hit1: pct(covered.filter((r) => hit(r, 1)).length, covered.length),
    hit3: pct(covered.filter((r) => hit(r, 3)).length, covered.length),
    mrr: Math.round((mrr / (covered.length || 1)) * 1000) / 1000,
    noMatchAccuracy: pct(uncovered.filter((r) => r.got.length === 0).length, uncovered.length),
    byAct: Object.fromEntries(Object.entries(byAct).map(([k, v]) => [k, pct(v.hit3, v.total)])),
    failures,
  };
}

// rows: [{ case, got: categoryKey, confidence }]
export function scoreClassification(rows) {
  const correct = rows.filter((r) => r.got === r.case.expect);
  const keys = [...new Set(rows.map((r) => r.case.expect))];
  const perClass = Object.fromEntries(keys.map((k) => {
    const of = rows.filter((r) => r.case.expect === k);
    return [k, pct(of.filter((r) => r.got === k).length, of.length)];
  }));
  // Calibration: are confident answers actually right more often?
  const confident = rows.filter((r) => (r.confidence ?? 0) >= 80);
  return {
    total: rows.length,
    accuracy: pct(correct.length, rows.length),
    perClass,
    confidentAccuracy: confident.length ? pct(confident.filter((r) => r.got === r.case.expect).length, confident.length) : null,
    confidentShare: pct(confident.length, rows.length),
    failures: rows.filter((r) => r.got !== r.case.expect).map((r) => ({ text: r.case.text, expect: r.case.expect, got: r.got, confidence: r.confidence })),
  };
}
