// Keyword retrieval over the curated knowledge base.
// Pure ES module with no browser or Node APIs, so the same code runs in
// api/chat.js on Vercel and in the browser when the API is unreachable.

import { KB, ACTS, NALSA } from "./knowledge.js";

// Hinglish / Hindi words people use -> canonical English search terms.
const SYNONYMS = {
  tankhwah: "salary wages", tankha: "salary wages", tankhwa: "salary wages", pagar: "salary wages",
  vetan: "salary wages", salary: "salary wages", majdoori: "wages", mazdoori: "wages",
  "तनख्वाह": "salary wages", "तनख़्वाह": "salary wages", "वेतन": "salary wages", "सैलरी": "salary wages",
  "मजदूरी": "wages", "मज़दूरी": "wages", "पगार": "salary wages",
  thana: "police station", thane: "police station", "थाना": "police station", "थाने": "police station",
  report: "fir complaint", "रिपोर्ट": "fir complaint", "एफआईआर": "fir", "एफ़आईआर": "fir",
  giraftar: "arrest", girftar: "arrest", pakad: "arrest", pakda: "arrest", hirasat: "custody",
  "गिरफ्तार": "arrest", "गिरफ़्तार": "arrest", "गिरफ्तारी": "arrest", "गिरफ़्तारी": "arrest", "हिरासत": "custody",
  zamanat: "bail", jamanat: "bail", "ज़मानत": "bail", "जमानत": "bail",
  pati: "husband", sasural: "in-laws", dahej: "dowry", maarpeet: "beating", marpeet: "beating",
  "पति": "husband", "ससुराल": "in-laws", "दहेज": "dowry", "मारपीट": "beating", "मारता": "beating", "पीटता": "beating",
  dukandar: "seller shop", dukaan: "shop", kharab: "defective", "दुकानदार": "seller shop", "खराब": "defective", "ख़राब": "defective",
  soochna: "information rti", suchna: "information rti", "सूचना": "information rti", "आरटीआई": "rti",
  vakil: "lawyer", wakil: "lawyer", vakeel: "lawyer", "वकील": "lawyer",
  muft: "free", "मुफ्त": "free", "मुफ़्त": "free",
  dhokha: "cheating fraud", thagi: "cheating fraud", "धोखा": "cheating fraud", "ठगी": "cheating fraud",
  chori: "theft", "चोरी": "theft",
  dhamki: "threat", "धमकी": "threat",
  badnaam: "defamation", "बदनाम": "defamation", "बदनामी": "defamation",
  chhedkhani: "harassment", chhed: "harassment", "छेड़छाड़": "harassment", "छेड़खानी": "harassment",
  naukri: "job employer", boss: "employer", malik: "employer", "मालिक": "employer", "नौकरी": "job employer",
};

const STOP = new Set((
  "a an the is are was were be been to of in on at for and or but with from by my me i we you your it this that what how why when where which who can do does did " +
  "not no dont didnt le li lo gaya gayi gaye raha rahi rahe diya di de please tell about should will would kya hai hain ho tha thi the ka ki ke ko me mein se aur ya mera meri mere mujhe hum humne kaise kar karna karu karun kare kya " +
  "nahi nahin bhi to toh hi koi kuch ab abhi agar par pe wala wali liye lie batao bataiye chahiye hoga hogi " +
  "क्या है हैं हो था थी थे का की के को में से और या मेरा मेरी मेरे मुझे हम कैसे कर करना करें करूँ नहीं भी तो ही कोई कुछ अब अगर पर लिए बताइए बताओ चाहिए होगा होगी जी"
).split(/\s+/));

const TOKEN_RE = /[\p{L}\p{M}\p{N}]+/gu;

function stem(tok) {
  if (/^[a-z]+$/.test(tok) && tok.length > 4) {
    return tok.replace(/(ings|ing|ies|ied|es|ed|s)$/, "");
  }
  return tok;
}

export function tokenize(text) {
  const raw = String(text || "").toLowerCase().normalize("NFC").match(TOKEN_RE) || [];
  const out = [];
  for (const t of raw) {
    if (STOP.has(t)) continue;
    if (/^[a-z]+$/.test(t) && t.length < 3) continue;
    out.push(stem(t));
    const syn = SYNONYMS[t];
    if (syn) for (const s of syn.split(" ")) out.push(stem(s));
  }
  return out;
}

// Pre-index the KB once.
const INDEX = KB.map((e) => {
  const keys = new Set(tokenize(e.keys + " " + e.section));
  const title = new Set(tokenize(e.title.en + " " + e.title.hi));
  const body = new Set(tokenize(e.text.en + " " + e.text.hi + " " + ACTS[e.act].en + " " + ACTS[e.act].hi));
  return { e, keys, title, body };
});

const DF = new Map();
for (const doc of INDEX) {
  const seen = new Set([...doc.keys, ...doc.title]);
  for (const t of seen) DF.set(t, (DF.get(t) || 0) + 1);
}
const N = INDEX.length;
const idf = (t) => Math.log(1 + N / (1 + (DF.get(t) || 0)));

function matchIn(set, q) {
  if (set.has(q)) return 1;
  if (q.length < 4) return 0;
  // Prefix match handles Hindi inflections (गिरफ्तार / गिरफ्तारी) and plurals.
  for (const t of set) {
    if (t.length >= 4 && (t.startsWith(q) || q.startsWith(t))) return 0.75;
  }
  return 0;
}

export const MIN_SCORE = 8;

export function retrieve(query, { limit = 3, relative = 0.6 } = {}) {
  const q = [...new Set(tokenize(query))];
  if (q.length === 0) return [];
  const scored = INDEX.map((doc) => {
    let score = 0;
    let hits = 0;
    for (const t of q) {
      const w = idf(t);
      const k = matchIn(doc.keys, t) * 3;
      const ti = matchIn(doc.title, t) * 2;
      const b = matchIn(doc.body, t) * 0.6;
      const best = Math.max(k, ti, b);
      if (best > 0) hits++;
      score += best * w;
    }
    return { doc, score, hits };
  })
    // Need at least two matching words (or one, for one-word questions).
    .filter((s) => s.score >= MIN_SCORE && s.hits >= Math.min(2, q.length))
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return [];
  const top = scored[0].score;
  // Keep only passages reasonably close to the best match.
  return scored
    .filter((s) => s.score >= top * relative)
    .slice(0, limit)
    .map((s) => ({ ...s.doc.e, score: Math.round(s.score * 10) / 10 }));
}

const DANGER_RE = /(maar dal|maar dega|jaan se|khatra|bachao|danger|emergency|kill me|suicide|abhi maar|जान से|मार डाल|मार देगा|खतरा|ख़तरा|बचाओ|आपातकाल|इमरजेंसी)/i;
export function isEmergency(text) {
  return DANGER_RE.test(String(text || ""));
}

function sectionHi(sec) {
  return sec
    .replace(/\bSections\b/g, "धाराएँ").replace(/\bSection\b/g, "धारा")
    .replace(/\bArticles\b/g, "अनुच्छेद").replace(/\bArticle\b/g, "अनुच्छेद")
    .replace(/\band\b/g, "और");
}

export function toSource(entry, lang) {
  const act = ACTS[entry.act];
  return {
    id: entry.id,
    act: act[lang] || act.en,
    section: lang === "hi" ? sectionHi(entry.section) : entry.section,
    title: entry.title[lang] || entry.title.en,
    text: entry.text[lang] || entry.text.en,
    url: act.url,
  };
}

const COPY = {
  en: {
    found: "Here is what the law says. These are the exact passages I found:",
    none: "I could not find this in my law library yet. For free advice from a lawyer, call the NALSA legal aid helpline 15100 or visit nalsa.gov.in.",
    emergency: "If you are in danger right now, call 112.",
    footer: "This is legal information, not legal advice. For your specific case, call NALSA on 15100 for a free lawyer.",
  },
  hi: {
    found: "क़ानून में यह लिखा है। मुझे ये प्रावधान मिले:",
    none: "यह जानकारी अभी मेरी क़ानून लाइब्रेरी में नहीं है। वकील से मुफ़्त सलाह के लिए NALSA हेल्पलाइन 15100 पर कॉल करें या nalsa.gov.in पर जाएँ।",
    emergency: "अगर आप अभी ख़तरे में हैं, तो 112 पर कॉल करें।",
    footer: "यह क़ानूनी जानकारी है, क़ानूनी सलाह नहीं। अपने मामले के लिए मुफ़्त वकील हेतु NALSA 15100 पर कॉल करें।",
  },
};

export function copyFor(lang) {
  return COPY[lang] || COPY.en;
}

// Answer used when no AI key is configured (or the AI call fails):
// show the passages themselves.
export function composePassageAnswer(results, lang, question = "") {
  const c = copyFor(lang);
  const emergency = isEmergency(question);
  if (results.length === 0) {
    return {
      mode: "no_match",
      answer: (emergency ? c.emergency + " " : "") + c.none,
      sources: [],
      helpline: NALSA.number,
      emergency,
    };
  }
  const sources = results.map((r) => toSource(r, lang));
  return {
    mode: "passages",
    answer: (emergency ? c.emergency + " " : "") + c.found,
    spoken: (emergency ? c.emergency + " " : "") + `${sources[0].title}. ${sources[0].text}`,
    sources,
    footer: c.footer,
    helpline: NALSA.number,
    emergency,
  };
}

// Builds the retrieval query. A follow-up like "iski saza kya hai?" has no
// legal words of its own, so it borrows the previous user question, but only
// when it finds nothing alone and reads like a follow-up.
const FOLLOW_UP_RE = /\b(iski|iska|iske|uski|uska|uske|isme|ismein|usme|ye|yeh|woh|aur|this|that|it|its|they|then|what about|and if)\b|(इसकी|इसका|इसके|उसकी|उसका|उसके|इसमें|उसमें|यह|ये|वह|और)/i;
export function buildQuery(question, history = []) {
  if (retrieve(question).length > 0) return question;
  if (!FOLLOW_UP_RE.test(question)) return question;
  const lastUser = [...history].reverse().find((m) => m && m.role === "user" && m.content !== question);
  return lastUser ? `${question} ${lastUser.content}` : question;
}

export { NALSA };
