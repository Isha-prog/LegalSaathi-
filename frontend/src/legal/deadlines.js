// Legal deadlines engine. Each "law" deadline comes from a provision in the
// knowledge base (sourceId); "practice" items are good practice, not law.

const DAY = 86400000;

export function toISO(d) {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

const parse = (iso) => new Date(iso + "T00:00:00");

function addDays(iso, n) { const d = parse(iso); d.setDate(d.getDate() + n); return toISO(d); }
function addYears(iso, n) { const d = parse(iso); d.setFullYear(d.getFullYear() + n); return toISO(d); }
// Working days: Sundays are skipped (the usual weekly holiday).
function addWorkingDays(iso, n) {
  const d = parse(iso);
  let left = n;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) left--;
  }
  return toISO(d);
}

export const KEY_DATE_LABEL = {
  consumer: { en: "Date of purchase, delivery or the service problem", hi: "ख़रीद, डिलीवरी या सेवा में समस्या की तारीख़" },
  rti: { en: "Date your RTI reached the office", hi: "आपकी RTI दफ़्तर में पहुँचने की तारीख़" },
  employment: { en: "Your last working day (or the date salary was due)", hi: "आपका आख़िरी कार्य दिवस (या वेतन देय होने की तारीख़)" },
  tenancy: { en: "Date you vacated the house", hi: "मकान खाली करने की तारीख़" },
};

const RULES = {
  consumer: [
    { id: "cpa-limit", basis: "law", sourceId: "cpa-38-69", due: (k) => addYears(k, 2),
      label: { en: "Last date to file a consumer complaint", hi: "उपभोक्ता शिकायत दर्ज करने की अंतिम तारीख़" },
      note: { en: "Complaints must be filed within 2 years of the problem. A late complaint is accepted only if the Commission agrees there was sufficient cause.", hi: "शिकायत समस्या के 2 वर्ष के भीतर दर्ज करनी होती है। देर से आई शिकायत तभी स्वीकार होती है जब आयोग पर्याप्त कारण माने।" } },
  ],
  rti: [
    { id: "rti-reply", basis: "law", sourceId: "rti-7", due: (k) => addDays(k, 30),
      label: { en: "Reply due from the Public Information Officer", hi: "लोक सूचना अधिकारी से जवाब की अंतिम तारीख़" },
      note: { en: "If no reply comes by this date, the request counts as refused and information later must be given free.", hi: "इस तारीख़ तक जवाब न आए तो आवेदन अस्वीकृत माना जाता है और बाद में सूचना मुफ़्त देनी होगी।" } },
    { id: "rti-first-appeal", basis: "law", sourceId: "rti-19", due: (k) => addDays(k, 60),
      label: { en: "Last date for first appeal (if there's no reply)", hi: "प्रथम अपील की अंतिम तारीख़ (जवाब न आने पर)" },
      note: { en: "File the first appeal with the officer senior to the PIO within 30 days after the reply period ends. If you got a reply, count 30 days from the reply instead.", hi: "जवाब की अवधि ख़त्म होने के 30 दिन के भीतर PIO से वरिष्ठ अधिकारी के पास प्रथम अपील करें। जवाब मिला हो तो जवाब की तारीख़ से 30 दिन गिनें।" } },
    { id: "rti-second-appeal", basis: "law", sourceId: "rti-19", due: () => null,
      label: { en: "Second appeal to the Information Commission", hi: "सूचना आयोग में द्वितीय अपील" },
      note: { en: "Within 90 days of the first appeal decision (or of the date it should have been decided).", hi: "प्रथम अपील के निर्णय (या जिस तारीख़ तक निर्णय होना था) के 90 दिन के भीतर।" } },
  ],
  employment: [
    { id: "wages-final", basis: "law", sourceId: "wages-17", due: (k) => addWorkingDays(k, 2),
      label: { en: "Final wages were due", hi: "अंतिम वेतन देय था" },
      note: { en: "After resignation, removal or dismissal, wages due must be paid within 2 working days.", hi: "इस्तीफ़े, हटाए जाने या बर्ख़ास्तगी के बाद बकाया वेतन 2 कार्य दिवसों में देना होता है।" } },
    { id: "wages-claim", basis: "law", sourceId: "wages-45", due: (k) => addYears(k, 3),
      label: { en: "Last date to file a wage claim", hi: "वेतन दावा दर्ज करने की अंतिम तारीख़" },
      note: { en: "Claims for unpaid wages go to the authority under the Code on Wages within 3 years.", hi: "बकाया वेतन के दावे वेतन संहिता के तहत प्राधिकारी के पास 3 वर्ष के भीतर जाते हैं।" } },
  ],
  tenancy: [
    { id: "tenancy-demand", basis: "practice", sourceId: null, due: (k) => addDays(k, 30),
      label: { en: "Send a written demand for your deposit", hi: "जमा राशि की लिखित माँग भेजें" },
      note: { en: "Not a legal limit, and rent laws differ by state, but a dated written demand soon after vacating is strong evidence.", hi: "यह क़ानूनी सीमा नहीं है और किराया क़ानून राज्य अनुसार अलग हैं, पर मकान खाली करने के बाद जल्दी भेजी गई लिखित माँग मज़बूत सबूत है।" } },
  ],
};

export function hasDeadlines(key) {
  return Boolean(RULES[key]);
}

// status: "passed" | "soon" (30 days or less) | "open" | "undated"
export function computeDeadlines(key, keyDate, today = new Date()) {
  const rules = RULES[key];
  if (!rules || !/^\d{4}-\d{2}-\d{2}$/.test(keyDate || "")) return [];
  const t0 = parse(toISO(today)).getTime();
  return rules.map((r) => {
    const due = r.due(keyDate);
    const daysLeft = due ? Math.round((parse(due).getTime() - t0) / DAY) : null;
    const status = due === null ? "undated" : daysLeft < 0 ? "passed" : daysLeft <= 30 ? "soon" : "open";
    return { id: r.id, basis: r.basis, sourceId: r.sourceId, label: r.label, note: r.note, due, daysLeft, status };
  });
}

const compact = (iso) => iso.replace(/-/g, "");

export function googleCalendarUrl(d, lang, caseId) {
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: `LegalSaathi: ${d.label[lang]}`,
    dates: `${compact(d.due)}/${compact(addDays(d.due, 1))}`,
    details: `${caseId ? caseId + "\n" : ""}${d.note[lang]}`,
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

// iCalendar file: one all-day event per dated deadline, alarms 3 days and 1 day before.
export function buildIcs(deadlines, lang, caseId) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const esc = (x) => String(x).replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
  const events = deadlines.filter((d) => d.due && d.status !== "passed").map((d) => [
    "BEGIN:VEVENT",
    `UID:${caseId || "case"}-${d.id}@legalsaathi`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(d.due)}`,
    `DTEND;VALUE=DATE:${compact(addDays(d.due, 1))}`,
    `SUMMARY:${esc("LegalSaathi: " + d.label[lang])}`,
    `DESCRIPTION:${esc((caseId ? caseId + "\n" : "") + d.note[lang])}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P3D", `DESCRIPTION:${esc(d.label[lang])}`, "END:VALARM",
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P1D", `DESCRIPTION:${esc(d.label[lang])}`, "END:VALARM",
    "END:VEVENT",
  ].join("\r\n"));
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//LegalSaathi//Deadlines//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...events, "END:VCALENDAR"].join("\r\n");
}
