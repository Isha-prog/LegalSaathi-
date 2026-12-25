// POST /api/bhashini
//   { task: "asr", lang, audio }  -> { text }     audio: base64 16 kHz mono WAV
//   { task: "tts", lang, text }   -> { audio }    base64 WAV
import { allow, readJson, send, clip } from "../lib/http.js";
import { bhashiniConfigured, bhashiniAsr, bhashiniTts, BHASHINI_LANGS } from "../lib/bhashini.js";

export default async function handler(req, res) {
  if (!allow(req, res, ["POST"])) return;
  if (!bhashiniConfigured()) return send(res, 503, { error: "BHASHINI_NOT_CONFIGURED" });
  const body = readJson(req);
  const lang = String(body.lang || "");
  if (!BHASHINI_LANGS.includes(lang)) return send(res, 400, { error: "LANGUAGE_NOT_SUPPORTED" });
  try {
    if (body.task === "asr") {
      const audio = String(body.audio || "");
      if (audio.length < 1000 || audio.length > 3_500_000) return send(res, 400, { error: "AUDIO_INVALID" });
      return send(res, 200, { text: await bhashiniAsr(audio, lang) });
    }
    if (body.task === "tts") {
      const text = clip(body.text, 900).trim();
      if (!text) return send(res, 400, { error: "TEXT_REQUIRED" });
      return send(res, 200, { audio: await bhashiniTts(text, lang) });
    }
    return send(res, 400, { error: "TASK_INVALID" });
  } catch (e) {
    console.error("Bhashini failed:", e.message);
    return send(res, 502, { error: "BHASHINI_FAILED", message: e.message.slice(0, 160) });
  }
}
