import { useEffect, useMemo, useState } from "react";
import { useCase } from "../context/CaseContext";
import { api, ApiError } from "../lib/api";
import { retrieve } from "../legal/retrieve";
import { analyzeRules } from "../legal/extract";
import { RETRIEVAL_CASES, CLASSIFICATION_CASES } from "../legal/evalset";
import { scoreRetrieval, scoreClassification } from "../legal/evaluate";
import { ACTS } from "../legal/knowledge";

const T = {
  en: {
    title: "Evaluation",
    lede: "How well the AI parts actually work, measured on a fixed test set. Baselines run in your browser; AI runs call the server.",
    retrieval: "Finding the right law",
    retrievalSub: (n) => `${n} questions in English, Hindi and Hinglish, including 5 the library doesn't cover.`,
    classification: "Understanding the problem",
    classificationSub: (n) => `${n} problem descriptions, each with the correct category.`,
    faith: "Staying true to the law",
    faithSub: "AI answers are split into claims and a second AI checks each claim against the passages the answer was given.",
    baseline: "Keyword", hybrid: "Hybrid (keyword + vector)", rules: "Keyword rules", ai: "AI",
    hit1: "Right passage ranked first", hit3: "Right passage in top 3", mrr: "Mean reciprocal rank", noMatch: "Uncovered questions sent to NALSA",
    accuracy: "Correct category", confident: "Correct when confidence ≥ 80",
    byAct: "Top-3 accuracy by law",
    run: "Run", running: "Running…",
    runHybrid: "Run hybrid retrieval", runAi: "Run AI classification", runFaith: "Check 6 AI answers",
    failures: "Misses", none: "No misses.",
    expected: "expected", got: "got", nothing: "nothing",
    faithScore: "Claims supported by the passages", fully: "Answers with every claim supported", cites: "Answers that cite a passage", citesValid: "Citations pointing to a real passage",
    supported: "supported", unsupported: "not in the passages",
    needServer: "This needs the deployed server.",
    needAccount: "Sign in with a registered account (not guest) to run AI evaluations; they use API credits.",
    notConfigured: "Not configured on the server:",
    history: "Previous runs",
    error: "The run failed. Check the server logs and try again.",
  },
  hi: {
    title: "मूल्यांकन",
    lede: "AI वाले हिस्से असल में कितना सही काम करते हैं, एक तय टेस्ट सेट पर मापा गया। बेसलाइन आपके ब्राउज़र में चलती है; AI रन सर्वर पर।",
    retrieval: "सही क़ानून ढूँढना",
    retrievalSub: (n) => `अंग्रेज़ी, हिंदी और हिंग्लिश में ${n} सवाल, जिनमें 5 ऐसे हैं जो लाइब्रेरी में नहीं हैं।`,
    classification: "समस्या समझना",
    classificationSub: (n) => `${n} समस्या विवरण, हर एक की सही श्रेणी के साथ।`,
    faith: "क़ानून के प्रति सच्चा रहना",
    faithSub: "AI जवाबों को दावों में बाँटा जाता है और दूसरा AI हर दावे को दिए गए प्रावधानों से जाँचता है।",
    baseline: "कीवर्ड", hybrid: "हाइब्रिड (कीवर्ड + वेक्टर)", rules: "कीवर्ड नियम", ai: "AI",
    hit1: "सही प्रावधान पहले स्थान पर", hit3: "सही प्रावधान टॉप 3 में", mrr: "मीन रेसिप्रोकल रैंक", noMatch: "अनकवर्ड सवाल NALSA भेजे गए",
    accuracy: "सही श्रेणी", confident: "भरोसा ≥ 80 होने पर सही",
    byAct: "क़ानून के अनुसार टॉप-3 सटीकता",
    run: "चलाएँ", running: "चल रहा है…",
    runHybrid: "हाइब्रिड खोज चलाएँ", runAi: "AI वर्गीकरण चलाएँ", runFaith: "6 AI जवाब जाँचें",
    failures: "चूक", none: "कोई चूक नहीं।",
    expected: "अपेक्षित", got: "मिला", nothing: "कुछ नहीं",
    faithScore: "प्रावधानों से समर्थित दावे", fully: "जिन जवाबों के सभी दावे समर्थित", cites: "जो जवाब प्रावधान का हवाला देते हैं", citesValid: "सही प्रावधान की ओर इशारा करने वाले हवाले",
    supported: "समर्थित", unsupported: "प्रावधानों में नहीं",
    needServer: "इसके लिए डिप्लॉय किया हुआ सर्वर चाहिए।",
    needAccount: "AI मूल्यांकन चलाने के लिए रजिस्टर्ड खाते से लॉग इन करें (गेस्ट नहीं); इनमें API क्रेडिट लगते हैं।",
    notConfigured: "सर्वर पर कॉन्फ़िगर नहीं:",
    history: "पिछले रन",
    error: "रन विफल रहा। सर्वर लॉग देखें और फिर कोशिश करें।",
  },
};

function Bars({ rows, labels }) {
  return (
    <div className="ev-bars">
      {rows.map((r) => (
        <div className="ev-row" key={r.label}>
          <div className="ev-label">{r.label}</div>
          {r.values.map((v, i) => (
            <div className={`ev-bar b${i}`} key={i} title={labels[i]}>
              <div className="ev-track"><i style={{ width: v == null ? 0 : `${Math.min(100, v)}%` }} /></div>
              <span>{v == null ? "—" : r.raw ? v : `${v}%`}</span>
            </div>
          ))}
        </div>
      ))}
      <div className="ev-legend">
        {labels.map((l, i) => <span key={l} className={`k b${i}`}><i />{l}</span>)}
      </div>
    </div>
  );
}

function Misses({ items, t, render }) {
  return (
    <details className="ev-misses">
      <summary>{t.failures} ({items.length})</summary>
      {items.length === 0 ? <p>{t.none}</p> : <ul>{items.map((f, i) => <li key={i}>{render(f)}</li>)}</ul>}
    </details>
  );
}

export default function Evaluation() {
  const { lang, token } = useCase();
  const t = T[lang];
  const [server, setServer] = useState({});
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState({});
  const [history, setHistory] = useState([]);

  const keyword = useMemo(() => scoreRetrieval(RETRIEVAL_CASES.map((c) => ({ case: c, got: retrieve(c.q).map((e) => e.id) }))), []);
  const rules = useMemo(() => scoreClassification(CLASSIFICATION_CASES.map((c) => {
    const a = analyzeRules(c.text, "en");
    return { case: c, got: a.category.key, confidence: a.category.confidence };
  })), []);

  useEffect(() => {
    if (!token) return;
    api("eval", { token }).then((d) => setHistory(d.runs || [])).catch(() => {});
  }, [token]);

  async function run(suite, extra = {}) {
    setBusy(suite);
    setMsg((m) => ({ ...m, [suite]: "" }));
    try {
      const r = await api("eval", { method: "POST", token, body: { suite, ...extra }, timeout: 70000 });
      setServer((s) => ({ ...s, [suite]: r.result }));
      setHistory((h) => [{ suite, result: r.result, ms: r.ms, createdAt: r.createdAt }, ...h].slice(0, 15));
      if (r.result.note) setMsg((m) => ({ ...m, [suite]: `${t.notConfigured} ${r.result.note}` }));
    } catch (e) {
      const text = e instanceof ApiError && e.code === "OFFLINE" ? t.needServer : e.status === 401 ? t.needAccount : t.error;
      setMsg((m) => ({ ...m, [suite]: text }));
    }
    setBusy("");
  }

  const hy = server.retrieval?.hybrid;
  const ai = server.classification?.ai;
  const fa = server.faithfulness;
  const fmtGot = (ids) => (ids.length ? ids.join(", ") : t.nothing);

  return (
    <div className="evaluation">
      <h1 className="module-title">{t.title}</h1>
      <p className="module-lede">{t.lede}</p>

      <section className="ev-card">
        <div className="ev-head">
          <div><h2>{t.retrieval}</h2><p>{t.retrievalSub(RETRIEVAL_CASES.length)}</p></div>
          <button type="button" className="btn-secondary" disabled={!!busy} onClick={() => run("retrieval")}>{busy === "retrieval" ? t.running : t.runHybrid}</button>
        </div>
        {msg.retrieval && <p className="ev-msg">{msg.retrieval}</p>}
        <Bars labels={[t.baseline, t.hybrid]} rows={[
          { label: t.hit1, values: [keyword.hit1, hy?.hit1 ?? null] },
          { label: t.hit3, values: [keyword.hit3, hy?.hit3 ?? null] },
          { label: t.noMatch, values: [keyword.noMatchAccuracy, hy?.noMatchAccuracy ?? null] },
        ]} />
        <p className="ev-small">{t.mrr}: {keyword.mrr}{hy ? ` → ${hy.mrr}` : ""}</p>
        <div className="ev-acts">
          <div className="ev-sub">{t.byAct}</div>
          {Object.entries(keyword.byAct).map(([act, v]) => (
            <span key={act}>{(ACTS[act] || {})[lang] || act}: <b>{v}%</b>{hy?.byAct?.[act] != null ? ` → ${hy.byAct[act]}%` : ""}</span>
          ))}
        </div>
        <Misses items={(hy || keyword).failures} t={t} render={(f) => <><q>{f.q}</q> {t.expected}: {fmtGot(f.expect)}; {t.got}: {fmtGot(f.got)}</>} />
      </section>

      <section className="ev-card">
        <div className="ev-head">
          <div><h2>{t.classification}</h2><p>{t.classificationSub(CLASSIFICATION_CASES.length)}</p></div>
          <button type="button" className="btn-secondary" disabled={!!busy} onClick={() => run("classification")}>{busy === "classification" ? t.running : t.runAi}</button>
        </div>
        {msg.classification && <p className="ev-msg">{msg.classification}</p>}
        <Bars labels={[t.rules, t.ai]} rows={[
          { label: t.accuracy, values: [rules.accuracy, ai?.accuracy ?? null] },
          ...Object.keys(rules.perClass).map((k) => ({ label: k, values: [rules.perClass[k], ai?.perClass?.[k] ?? null] })),
          { label: t.confident, values: [rules.confidentAccuracy, ai?.confidentAccuracy ?? null] },
        ]} />
        <Misses items={(ai || rules).failures} t={t} render={(f) => <><q>{f.text}</q> {t.expected}: {f.expect}; {t.got}: {f.got}{f.confidence != null ? ` (${f.confidence})` : ""}</>} />
      </section>

      <section className="ev-card">
        <div className="ev-head">
          <div><h2>{t.faith}</h2><p>{t.faithSub}</p></div>
          <button type="button" className="btn-secondary" disabled={!!busy} onClick={() => run("faithfulness", { n: 6 })}>{busy === "faithfulness" ? t.running : t.runFaith}</button>
        </div>
        {msg.faithfulness && <p className="ev-msg">{msg.faithfulness}</p>}
        {fa?.items && (
          <>
            <Bars labels={[t.ai]} rows={[
              { label: t.faithScore, values: [fa.faithfulness] },
              { label: t.fully, values: [fa.fullySupported] },
              { label: t.cites, values: [fa.citationRate] },
              { label: t.citesValid, values: [fa.citationValidity] },
            ]} />
            {fa.items.filter((x) => !x.skipped).map((x) => (
              <details className="ev-answer" key={x.q}>
                <summary><q>{x.q}</q> <b>{x.faithfulness}%</b></summary>
                <p className="ev-small">{x.sources.join(" · ")}</p>
                <p className="ev-answer-text">{x.answer}</p>
                <ul className="ev-claims">
                  {x.claims.map((c, i) => <li key={i} className={c.supported ? "ok" : "bad"}>{c.claim} <em>{c.supported ? t.supported : t.unsupported}</em></li>)}
                </ul>
              </details>
            ))}
          </>
        )}
      </section>

      {history.length > 0 && (
        <section className="ev-card">
          <h2>{t.history}</h2>
          <table className="cases-table">
            <tbody>
              {history.map((h, i) => (
                <tr key={i}>
                  <td>{new Date(h.createdAt).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td>{h.suite}</td>
                  <td>
                    {h.suite === "retrieval" && h.result?.hybrid && `Hit@3 ${h.result.keyword.hit3}% → ${h.result.hybrid.hit3}%`}
                    {h.suite === "classification" && h.result?.ai && `${h.result.rules.accuracy}% → ${h.result.ai.accuracy}%`}
                    {h.suite === "faithfulness" && h.result?.faithfulness != null && `${h.result.faithfulness}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
