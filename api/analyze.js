// POST /api/analyze  { text, lang }
// AI reads the user's description: structured facts + category with a real
// confidence and reason + one clarifying question when it's unclear.
// Falls back to the keyword rules when no API key is set or the call fails.

import { allow, readJson, send, clip } from "../lib/http.js";
import { claudeJson, claudeConfigured } from "../lib/ai.js";
import { analyzeRules, levelFor, CATEGORY_KEYS } from "../frontend/src/legal/extract.js";

const CATEGORY_GUIDE = `
tenancy: rent, security deposit, landlord/tenant disputes, eviction by a landlord
consumer: defective goods, deficient services, refunds, online orders, banks/insurers as service providers, misleading ads
rti: Right to Information requests to government offices, no reply, appeals
employment: unpaid or late salary/wages, illegal deductions, minimum wage, bonus, overtime, termination dues
general: anything else (criminal matters, police, family, domestic violence, property, cyber fraud) or too unclear to tell`;

const ISSUE_LABELS = {
  tenancy: { en: "Tenancy / deposit dispute", hi: "किराया / जमा राशि विवाद" },
  consumer: { en: "Consumer complaint", hi: "उपभोक्ता शिकायत" },
  rti: { en: "RTI delay", hi: "RTI में देरी" },
  employment: { en: "Wage / employment dispute", hi: "वेतन / नौकरी विवाद" },
  general: { en: "General grievance", hi: "सामान्य शिकायत" },
};

export function prompt(text, lang, today) {
  const out = lang === "hi" ? "Hindi (Devanagari)" : "English";
  return {
    system: [
      "You extract facts from an Indian citizen's description of a legal problem and classify it.",
      "Return ONLY a JSON object, no prose, matching exactly this shape:",
      `{"category":"tenancy|consumer|rti|employment|general","confidence":0-100,"reason":"one sentence in ${out}",`,
      `"amounts":["₹ amounts exactly as stated"],"parties":["who the problem is with, short, in ${out}"],`,
      `"durations":["time periods mentioned, in ${out}"],"incidentDate":"YYYY-MM-DD or null","keyDateMeaning":"what incidentDate refers to, in ${out}, or null",`,
      `"urgency":"low|medium|high","summary":"one sentence in ${out}","clarifyingQuestion":"one short question in ${out}, or null"}`,
      "Categories:" + CATEGORY_GUIDE,
      "confidence is how sure you are of the category: above 85 only when the text clearly fits; below 55 when it could fit several or none.",
      `Today is ${today}. Resolve relative dates ("2 months ago", "last Monday") to an absolute incidentDate. incidentDate is the date that starts a legal clock: the purchase or failure date for consumer, the RTI filing date for rti, the last working day or salary due date for employment, the vacating date for tenancy. Use null if unknown.`,
      "urgency is high if anyone may be in danger, someone was arrested, or a deadline is days away.",
      "Ask a clarifyingQuestion only when the answer would change the category or the key date; otherwise null.",
      "Never invent facts that are not in the text.",
    ].join("\n"),
    messages: [{ role: "user", content: text }],
  };
}

export function normalize(raw, lang) {
  const key = CATEGORY_KEYS.includes(raw.category) ? raw.category : "general";
  const confidence = Math.max(0, Math.min(100, Math.round(Number(raw.confidence) || 0)));
  const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()).map((x) => x.trim()).slice(0, 4) : []);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw.incidentDate || "") ? raw.incidentDate : null;
  return {
    extracted: {
      issue: [ISSUE_LABELS[key][lang] || ISSUE_LABELS[key].en],
      issueKeys: [key],
      amount: list(raw.amounts),
      party: list(raw.parties),
      time: list(raw.durations),
      incidentDate: date,
      keyDateMeaning: date ? clip(raw.keyDateMeaning, 120) || null : null,
      urgency: ["low", "medium", "high"].includes(raw.urgency) ? raw.urgency : "medium",
      summary: clip(raw.summary, 300) || null,
    },
    category: { key, confidence, level: levelFor(confidence), reason: clip(raw.reason, 300) || null, method: "ai" },
    clarifyingQuestion: raw.clarifyingQuestion ? clip(raw.clarifyingQuestion, 200) : null,
    method: "ai",
  };
}

export async function analyze(text, lang) {
  if (!claudeConfigured()) return analyzeRules(text, lang);
  try {
    const today = new Date().toISOString().slice(0, 10);
    const raw = await claudeJson({ ...prompt(text, lang, today), maxTokens: 600 });
    return normalize(raw, lang);
  } catch (e) {
    console.error("AI analysis failed, using rules:", e.message);
    return { ...analyzeRules(text, lang), aiError: true };
  }
}

export default async function handler(req, res) {
  if (!allow(req, res, ["POST"])) return;
  const body = readJson(req);
  const text = clip(body.text, 3000).trim();
  const lang = body.lang === "hi" ? "hi" : "en";
  if (text.length < 8) return send(res, 400, { error: "TEXT_TOO_SHORT" });
  return send(res, 200, await analyze(text, lang));
}
