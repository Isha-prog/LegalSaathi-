// Bhashini (Government of India, MeitY) speech and translation for Indian languages.
// Flow: getModelsPipeline once -> service ids + inference key -> call the inference endpoint.
// Docs: https://bhashini.gitbook.io/bhashini-apis

const CONFIG_URL = "https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsPipeline";
const PIPELINE_ID = process.env.BHASHINI_PIPELINE_ID || "64392f96daac500b55c543cd";

export const bhashiniConfigured = () => Boolean(process.env.BHASHINI_USER_ID && process.env.BHASHINI_API_KEY);

// Languages offered in the app through Bhashini (Hindi and English use the free browser voice).
export const BHASHINI_LANGS = ["bn", "gu", "kn", "ml", "mr", "or", "pa", "ta", "te", "ur", "as"];

let cached = globalThis.__lsBhashini; // { at, callbackUrl, keyName, keyValue, asr, tts, translation }

async function post(url, headers, body, timeout = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: controller.signal });
    const text = await r.text();
    if (!r.ok) throw new Error(`Bhashini ${r.status}: ${text.slice(0, 200)}`);
    return JSON.parse(text);
  } finally {
    clearTimeout(timer);
  }
}

async function pipeline() {
  if (cached && Date.now() - cached.at < 6 * 3600 * 1000) return cached;
  const cfg = await post(
    CONFIG_URL,
    { userID: process.env.BHASHINI_USER_ID, ulcaApiKey: process.env.BHASHINI_API_KEY },
    { pipelineTasks: [{ taskType: "asr" }, { taskType: "translation" }, { taskType: "tts" }], pipelineRequestConfig: { pipelineId: PIPELINE_ID } },
  );
  const ep = cfg.pipelineInferenceAPIEndPoint || {};
  const out = {
    at: Date.now(),
    callbackUrl: ep.callbackUrl || "https://dhruva-api.bhashini.gov.in/services/inference/pipeline",
    keyName: ep.inferenceApiKey?.name || "Authorization",
    keyValue: ep.inferenceApiKey?.value,
    asr: {}, tts: {}, translation: {},
  };
  for (const task of cfg.pipelineResponseConfig || []) {
    for (const c of task.config || []) {
      const src = c.language?.sourceLanguage;
      if (task.taskType === "translation") {
        out.translation[src] ||= {};
        out.translation[src][c.language?.targetLanguage] ||= c.serviceId;
      } else if (task.taskType === "asr" || task.taskType === "tts") {
        out[task.taskType][src] ||= c.serviceId;
      }
    }
  }
  cached = globalThis.__lsBhashini = out;
  return out;
}

async function infer(task, config, inputData) {
  const p = await pipeline();
  return post(p.callbackUrl, { [p.keyName]: p.keyValue }, { pipelineTasks: [{ taskType: task, config }], inputData });
}

export async function bhashiniAsr(base64Wav, lang) {
  const p = await pipeline();
  const serviceId = p.asr[lang];
  if (!serviceId) throw new Error(`Speech recognition not available for ${lang}`);
  const r = await infer("asr", { language: { sourceLanguage: lang }, serviceId, audioFormat: "wav", samplingRate: 16000 }, { audio: [{ audioContent: base64Wav }] });
  return r.pipelineResponse?.[0]?.output?.[0]?.source || "";
}

export async function bhashiniTranslate(text, from, to) {
  if (!text || from === to) return text;
  const p = await pipeline();
  const serviceId = p.translation[from]?.[to];
  if (!serviceId) throw new Error(`Translation ${from}->${to} not available`);
  const r = await infer("translation", { language: { sourceLanguage: from, targetLanguage: to }, serviceId }, { input: [{ source: text }] });
  return r.pipelineResponse?.[0]?.output?.map((o) => o.target).join(" ") || text;
}

export async function bhashiniTts(text, lang, gender = "female") {
  const p = await pipeline();
  const serviceId = p.tts[lang];
  if (!serviceId) throw new Error(`Voice not available for ${lang}`);
  const r = await infer("tts", { language: { sourceLanguage: lang }, serviceId, gender, samplingRate: 22050 }, { input: [{ source: text.slice(0, 900) }] });
  return r.pipelineResponse?.[0]?.audio?.[0]?.audioContent || "";
}

export async function bhashiniLanguages() {
  const p = await pipeline();
  return BHASHINI_LANGS.filter((l) => p.asr[l] || p.translation[l]?.en).map((l) => ({
    code: l, asr: Boolean(p.asr[l]), tts: Boolean(p.tts[l]), translate: Boolean(p.translation[l]?.en && p.translation.en?.[l]),
  }));
}
