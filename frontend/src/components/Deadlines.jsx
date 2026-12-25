import { useMemo } from "react";
import { useCase } from "../context/CaseContext";
import { KB, ACTS } from "../legal/knowledge";
import { computeDeadlines, hasDeadlines, KEY_DATE_LABEL, googleCalendarUrl, buildIcs, toISO } from "../legal/deadlines";

const T = {
  en: {
    title: "Your deadlines",
    sub: "Calculated from the date below. Change it if it's wrong.",
    fromAi: "Filled in from your description",
    none: "There's no fixed legal deadline for this kind of case in our library. Act soon anyway, and call NALSA 15100 for advice.",
    pick: "Pick the date to see your deadlines.",
    daysLeft: (n) => (n === 0 ? "Today" : n === 1 ? "1 day left" : `${n} days left`),
    passed: (n) => `Passed ${-n} day${n === -1 ? "" : "s"} ago`,
    practice: "Good practice, not a legal limit",
    noDate: "Date depends on the next step",
    google: "Google Calendar",
    ics: "Download reminders (.ics)",
    icsNote: "Reminders alert you 3 days and 1 day before each date.",
    late: "This date has passed. You may still be able to file if you explain the delay; ask NALSA 15100.",
  },
  hi: {
    title: "आपकी समय सीमाएँ",
    sub: "नीचे दी गई तारीख़ से गिनी गई हैं। ग़लत हो तो बदलें।",
    fromAi: "आपके विवरण से भरी गई",
    none: "हमारी लाइब्रेरी में इस तरह के मामले की कोई तय क़ानूनी समय सीमा नहीं है। फिर भी जल्द कदम उठाएँ, और सलाह के लिए NALSA 15100 पर कॉल करें।",
    pick: "समय सीमाएँ देखने के लिए तारीख़ चुनें।",
    daysLeft: (n) => (n === 0 ? "आज" : `${n} दिन बाकी`),
    passed: (n) => `${-n} दिन पहले बीत गई`,
    practice: "अच्छी प्रथा, क़ानूनी सीमा नहीं",
    noDate: "तारीख़ अगले कदम पर निर्भर है",
    google: "Google Calendar",
    ics: "रिमाइंडर डाउनलोड करें (.ics)",
    icsNote: "हर तारीख़ से 3 दिन और 1 दिन पहले रिमाइंडर आएगा।",
    late: "यह तारीख़ बीत चुकी है। देरी का कारण बताकर आप शायद अब भी दर्ज कर सकें; NALSA 15100 से पूछें।",
  },
};

const KB_BY_ID = new Map(KB.map((e) => [e.id, e]));

export default function Deadlines() {
  const { lang, category, keyDate, setKeyDate, extracted, caseId } = useCase();
  const t = T[lang];
  const key = category?.key || "general";
  const deadlines = useMemo(() => computeDeadlines(key, keyDate), [key, keyDate]);
  const fmt = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });

  if (!hasDeadlines(key)) {
    return (
      <section className="deadlines">
        <h2>{t.title}</h2>
        <p className="dl-none">{t.none}</p>
      </section>
    );
  }

  function downloadIcs() {
    const blob = new Blob([buildIcs(deadlines, lang, caseId)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${caseId}-deadlines.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  const dated = deadlines.filter((d) => d.due);
  return (
    <section className="deadlines">
      <h2>{t.title}</h2>
      <p className="dl-sub">{t.sub}</p>
      <label className="dl-date">
        <span>{KEY_DATE_LABEL[key][lang]}</span>
        <input type="date" value={keyDate || ""} max={toISO(new Date())} onChange={(e) => setKeyDate(e.target.value || null)} />
        {keyDate && extracted?.incidentDate === keyDate && <em>{t.fromAi}</em>}
      </label>

      {!keyDate && <p className="dl-none">{t.pick}</p>}

      {keyDate && (
        <ol className="dl-list">
          {deadlines.map((d) => {
            const src = d.sourceId ? KB_BY_ID.get(d.sourceId) : null;
            return (
              <li key={d.id} className={`dl-item s-${d.status}`}>
                <div className="dl-when">
                  {d.due ? (
                    <>
                      <span className="dl-day">{fmt(d.due)}</span>
                      <span className="dl-left">{d.daysLeft < 0 ? t.passed(d.daysLeft) : t.daysLeft(d.daysLeft)}</span>
                    </>
                  ) : <span className="dl-left">{t.noDate}</span>}
                </div>
                <div className="dl-what">
                  <div className="dl-label">{d.label[lang]}</div>
                  <p>{d.note[lang]}</p>
                  {d.status === "passed" && d.basis === "law" && <p className="dl-late">{t.late}</p>}
                  <div className="dl-meta">
                    {src ? <span className="dl-src">{src.section}, {ACTS[src.act][lang]}</span> : <span className="dl-src">{t.practice}</span>}
                    {d.due && d.status !== "passed" && (
                      <a href={googleCalendarUrl(d, lang, caseId)} target="_blank" rel="noreferrer">{t.google}</a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {keyDate && dated.some((d) => d.status !== "passed") && (
        <div className="dl-actions">
          <button type="button" className="btn-secondary" onClick={downloadIcs}>{t.ics}</button>
          <span>{t.icsNote}</span>
        </div>
      )}
    </section>
  );
}
