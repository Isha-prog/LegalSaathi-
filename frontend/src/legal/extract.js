// Rule-based fact extraction and classification.
// Used when no AI key is configured (or the AI call fails), and as the
// baseline the Evaluation page compares the AI against.

import { CATEGORIES } from "../data/categories.js";

export const CATEGORY_KEYS = Object.keys(CATEGORIES);

export function levelFor(confidence) {
  if (confidence >= 80) return "high";
  if (confidence >= 55) return "medium";
  return "low";
}

function extract(text, lang) {
  const t = text.toLowerCase();
  const hi = lang === "hi";

  const amountMatch = text.match(/₹\s?[\d,]+/);
  const amount = amountMatch ? [amountMatch[0].replace(/\s/, "")] : [];

  const issue = [];
  const issueKeys = [];
  if (/landlord|deposit|\brent|tenant|flat|eviction|मकान मालिक|किराया|किरायेदार|जमा राशि/.test(t)) { issue.push(hi ? "किराया / जमा राशि विवाद" : "Tenancy / deposit dispute"); issueKeys.push("tenancy"); }
  if (/refund|seller|product|defect|broken|warranty|धनवापसी|विक्रेता|दुकानदार|दोषपूर्ण|खराब/.test(t)) { issue.push(hi ? "उपभोक्ता शिकायत" : "Consumer complaint"); issueKeys.push("consumer"); }
  if (/\brti|information act|no reply|no response|आरटीआई|सूचना का अधिकार|कोई जवाब नहीं/.test(t)) { issue.push(hi ? "RTI में देरी" : "RTI delay"); issueKeys.push("rti"); }
  if (/salary|wage|employer|termination|terminated|fired|वेतन|तनख्वाह|नियोक्ता|बर्खास्त/.test(t)) { issue.push(hi ? "वेतन / नौकरी विवाद" : "Wage / employment dispute"); issueKeys.push("employment"); }
  if (issue.length === 0 && text.trim().length > 0) { issue.push(hi ? "सामान्य शिकायत" : "General grievance"); issueKeys.push("general"); }

  const party = [];
  if (/landlord|मकान मालिक/.test(t)) party.push(hi ? "मकान मालिक" : "Landlord");
  if (/seller|shop|store|company|विक्रेता|दुकानदार|दुकान/.test(t)) party.push(hi ? "विक्रेता / दुकान" : "Seller / shop");
  if (/employer|office|नियोक्ता/.test(t)) party.push(hi ? "नियोक्ता" : "Employer");
  if (/\brti|आरटीआई/.test(t) && /authority|department|office|विभाग/.test(t)) party.push(hi ? "सरकारी विभाग" : "Government department");

  const time = [];
  const dayMatch = text.match(/(\d+)\s*(day|days|din|दिन)/i);
  const monthMatch = text.match(/(\d+)\s*(month|months|mahine|महीने|महीना)/i);
  if (dayMatch) time.push(hi ? `${dayMatch[1]} दिन` : `${dayMatch[1]} days`);
  else if (monthMatch) time.push(hi ? `${monthMatch[1]} महीने` : `${monthMatch[1]} months`);

  return { issue, issueKeys, amount, party, time };
}

// Finds a date the user wrote: 12/03/2026, 12-3-26, 2026-03-12, or relative
// ("3 months ago", "2 mahine se", "15 din pehle", "10 दिन पहले").
export function findDate(text, today = new Date()) {
  const s = String(text || "");
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const valid = (y, m, d) => {
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d && dt <= today ? iso(dt) : null;
  };
  let m = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (m) return valid(+m[1], +m[2], +m[3]);
  m = s.match(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})\b/); // Indian order: day/month/year
  if (m) return valid(+m[3] < 100 ? 2000 + +m[3] : +m[3], +m[2], +m[1]);
  m = s.match(/(\d+)\s*(days?|din|दिन|weeks?|hafte|हफ्ते|हफ़्ते|months?|mahine|mahina|महीने|महीना|years?|saal|साल)\s*(ago|back|pehle|pahle|se|पहले|से)/i);
  if (m) {
    const n = +m[1];
    const u = m[2].toLowerCase();
    const d = new Date(today);
    if (/day|din|दिन/.test(u)) d.setDate(d.getDate() - n);
    else if (/week|haft|हफ/.test(u)) d.setDate(d.getDate() - 7 * n);
    else if (/month|mahin|महीन/.test(u)) d.setMonth(d.getMonth() - n);
    else d.setFullYear(d.getFullYear() - n);
    return iso(d);
  }
  return null;
}

// Same shape as the AI result from /api/analyze, so the UI treats both alike.
export function analyzeRules(text, lang = "en") {
  const e = extract(String(text || ""), lang);
  const key = CATEGORY_KEYS.includes(e.issueKeys[0]) ? e.issueKeys[0] : "general";
  const base = CATEGORIES[key];
  // Several matched categories means the keywords disagree: lower confidence.
  const confidence = e.issueKeys.length > 1 ? Math.min(base.confidence, 60) : base.confidence;
  return {
    extracted: {
      ...e,
      incidentDate: findDate(text),
      keyDateMeaning: null,
      urgency: /urgent|danger|arrest|turant|khatra|तुरंत|खतरा|गिरफ्तार/i.test(text) ? "high" : "medium",
      summary: null,
    },
    category: { key, confidence, level: levelFor(confidence), reason: null, method: "rules" },
    clarifyingQuestion: null,
    method: "rules",
  };
}
