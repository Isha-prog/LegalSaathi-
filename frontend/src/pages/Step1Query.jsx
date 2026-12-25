import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCase } from "../context/CaseContext";
import { i18n } from "../i18n";
import { EXAMPLE_ISSUES } from "../data/exampleIssues";
import { CATEGORIES } from "../data/categories";
import { analyzeRules } from "../legal/extract";
import { api } from "../lib/api";

const AI_T = {
  en: {
    byAi: "Read by AI", byRules: "Keyword match (AI not connected)",
    summary: "What we understood", urgency: { high: "Urgent", medium: "Needs attention soon", low: "Not urgent" },
    keyDate: "Key date", clarify: "One question to get this right", answerPh: "Your answer", reanalyze: "Add answer and analyse again",
  },
  hi: {
    byAi: "AI ने पढ़ा", byRules: "कीवर्ड मिलान (AI जुड़ा नहीं)",
    summary: "हमने क्या समझा", urgency: { high: "तुरंत ध्यान दें", medium: "जल्द ध्यान दें", low: "जल्दी नहीं" },
    keyDate: "मुख्य तारीख़", clarify: "सही समझने के लिए एक सवाल", answerPh: "आपका जवाब", reanalyze: "जवाब जोड़कर फिर से जाँचें",
  },
};

function TagRow({ items, emptyLabel }) {
  if (!items || items.length === 0) {
    return <div className="tag-row"><span className="tag empty">{emptyLabel}</span></div>;
  }
  return (
    <div className="tag-row">
      {items.map((it, i) => <span className="tag" key={i}>{it}</span>)}
    </div>
  );
}

export default function Step1Query() {
  const { lang, queryText, setQueryText, extracted, setExtracted, unlockUpTo, setCategory, analysis, setAnalysis, setKeyDate, setGuidanceDone, setDocument } = useCase();
  const at = AI_T[lang];
  const [clarifyAnswer, setClarifyAnswer] = useState("");
  const t = i18n[lang];
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const textareaRef = useRef(null);

  function handleExampleClick(text) {
    setQueryText(text);
  }

  // Tapping a suggestion fills the box, scrolls to it and puts the cursor there.
  function fillExample(text) {
    setQueryText(text);
    textareaRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    textareaRef.current?.focus({ preventScroll: true });
  }

  async function handleAnalyze(textArg) {
    const text = typeof textArg === "string" ? textArg : queryText;
    if (text.trim().length < 8) {
      setShake(true);
      setTimeout(() => setShake(false), 900);
      return;
    }
    setLoading(true);
    let result;
    try {
      result = await api("analyze", { method: "POST", body: { text, lang } });
    } catch {
      result = analyzeRules(text, lang);
    }
    const base = CATEGORIES[result.category.key] || CATEGORIES.general;
    setExtracted(result.extracted);
    setCategory({ ...base, confidence: result.category.confidence, level: result.category.level, reason: result.category.reason, method: result.category.method });
    setAnalysis({
      method: result.method,
      summary: result.extracted.summary,
      urgency: result.extracted.urgency,
      clarifyingQuestion: result.clarifyingQuestion,
      keyDateMeaning: result.extracted.keyDateMeaning,
    });
    setKeyDate(result.extracted.incidentDate || null);
    // A new analysis invalidates guidance ticks and the drafted document.
    setGuidanceDone([]);
    setDocument(null);
    setLoading(false);
    unlockUpTo(2);
  }

  function handleClarify() {
    const answer = clarifyAnswer.trim();
    if (!answer) return;
    const next = `${queryText.trim()}\n${analysis.clarifyingQuestion} ${answer}`;
    setQueryText(next);
    setClarifyAnswer("");
    handleAnalyze(next);
  }

  function handleContinue() {
    navigate("/app/step-2");
  }

  return (
    <>
      <div className="eyebrow-row">
        <span className="step-chip">{t.stepChip1}</span>
      </div>
      <h1 className="module-title">{t.title1}</h1>
      <p className="module-lede">{t.lede1}</p>

      <div className="examples-row">
        <button className="example-chip" onClick={() => handleExampleClick(t.ex1)}>{t.ex1}</button>
        <button className="example-chip" onClick={() => handleExampleClick(t.ex2)}>{t.ex2}</button>
        <button className="example-chip" onClick={() => handleExampleClick(t.ex3)}>{t.ex3}</button>
      </div>

      <div className="query-panel">
        <textarea
          id="queryInput"
          ref={textareaRef}
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder={t.placeholder1}
          style={{ borderColor: shake ? "var(--rose)" : "" }}
        />
        <div className="query-panel-foot">
          <span className="hint-text">{t.hint1}</span>
          <button className={`btn-primary ${loading ? "loading" : ""}`} onClick={handleAnalyze} disabled={loading}>
            <span className="spinner"></span>
            <span className="btn-label">{t.analyzeBtn}</span>
          </button>
        </div>
      </div>

      {extracted && (
        <div className="page-fade" style={{ marginTop: 34 }}>
          <div className="seal-row">
            <div className="seal">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 12.5L9.5 18L20 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="txt">
              <div className="h">{t.resultH}</div>
              <div className="s">{t.resultS}</div>
            </div>
          </div>

          {analysis && (
            <div className="ai-read">
              <div className="ai-read-head">
                <span className={`method-badge ${analysis.method}`}>{analysis.method === "ai" ? at.byAi : at.byRules}</span>
                {analysis.urgency && <span className={`urgency u-${analysis.urgency}`}>{at.urgency[analysis.urgency]}</span>}
              </div>
              {analysis.summary && <p className="ai-summary"><span>{at.summary}:</span> {analysis.summary}</p>}
              {extracted.incidentDate && (
                <p className="ai-date"><span>{at.keyDate}:</span> {new Date(extracted.incidentDate + "T00:00:00").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" })}{analysis.keyDateMeaning ? ` (${analysis.keyDateMeaning})` : ""}</p>
              )}
              {analysis.clarifyingQuestion && (
                <div className="clarify">
                  <label htmlFor="clarify">{at.clarify}: <strong>{analysis.clarifyingQuestion}</strong></label>
                  <div className="clarify-row">
                    <input id="clarify" value={clarifyAnswer} onChange={(e) => setClarifyAnswer(e.target.value)} placeholder={at.answerPh}
                      onKeyDown={(e) => { if (e.key === "Enter") handleClarify(); }} />
                    <button type="button" className="btn-secondary" onClick={handleClarify} disabled={loading || !clarifyAnswer.trim()}>{at.reanalyze}</button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="extract-grid">
            <div className="extract-card">
              <div className="k">{t.k1}</div>
              <TagRow items={extracted.issue} emptyLabel={t.notFound} />
            </div>
            <div className="extract-card">
              <div className="k">{t.k2}</div>
              <TagRow items={extracted.amount} emptyLabel={t.notFound} />
            </div>
            <div className="extract-card">
              <div className="k">{t.k3}</div>
              <TagRow items={extracted.party} emptyLabel={t.notFound} />
            </div>
            <div className="extract-card">
              <div className="k">{t.k4}</div>
              <TagRow items={extracted.time} emptyLabel={t.notFound} />
            </div>
          </div>

          <div className="next-cta">
            <div className="l">
              <div className="h">{t.ctaH1}</div>
              <div className="s">{t.ctaS1}</div>
            </div>
            <button onClick={handleContinue}>{t.ctaBtn}</button>
          </div>
        </div>
      )}

      <section className="hint-section">
        <h2>{t.hintTitle}</h2>
        <p className="hint-sub">{t.hintSub}</p>
        <div className="hint-grid">
          {EXAMPLE_ISSUES.map((cat) => (
            <div className="hint-card" key={cat.key}>
              <h3>{cat.title[lang]}</h3>
              <p className="hint-desc">{cat.desc[lang]}</p>
              <div className="hint-examples">
                {cat.examples.map((ex, i) => (
                  <button type="button" className="hint-ex" key={i} onClick={() => fillExample(ex[lang])}>
                    “{ex[lang]}”
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}