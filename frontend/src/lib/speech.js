// Voice input and output with the browser's built-in Web Speech API.
// No server, no cost. Speech recognition works in Chrome, Edge and Safari;
// Firefox has text-to-speech but no recognition, so the mic button hides there.

import { useCallback, useEffect, useRef, useState } from "react";

const LOCALES = { hi: "hi-IN", en: "en-IN" };

function getRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function pickVoice(voices, locale) {
  const base = locale.slice(0, 2);
  const exact = voices.filter((v) => v.lang?.replace("_", "-").toLowerCase() === locale.toLowerCase());
  const loose = voices.filter((v) => v.lang?.toLowerCase().startsWith(base));
  const pool = exact.length ? exact : loose;
  // Prefer natural-sounding network voices when the browser offers them.
  return pool.find((v) => /google|natural|neural/i.test(v.name)) || pool[0] || null;
}

// Long text is cut off by some browsers, so speak sentence by sentence.
function chunk(text) {
  const clean = String(text || "")
    .replace(/\[\d+\]/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const parts = clean.split(/(?<=[.?!।])\s+/);
  const out = [];
  for (const p of parts) {
    if (p.length <= 220) { out.push(p); continue; }
    for (let i = 0; i < p.length; i += 200) out.push(p.slice(i, i + 200));
  }
  return out.filter(Boolean);
}

export function useSpeech({ lang, onFinal }) {
  const Recognition = getRecognitionCtor();
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState("");
  const [voices, setVoices] = useState([]);
  const recRef = useRef(null);
  const finalRef = useRef("");
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  useEffect(() => {
    if (!canSpeak) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener?.("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, [canSpeak]);

  const stopSpeaking = useCallback(() => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, [canSpeak]);

  const speak = useCallback((text, speakLang = lang) => {
    if (!canSpeak || !text) return;
    window.speechSynthesis.cancel();
    const locale = LOCALES[speakLang] || "en-IN";
    const voice = pickVoice(voices, locale);
    const parts = chunk(text);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = locale;
      if (voice) u.voice = voice;
      u.rate = speakLang === "hi" ? 0.95 : 1;
      if (i === 0) u.onstart = () => setSpeaking(true);
      if (i === parts.length - 1) {
        u.onend = () => setSpeaking(false);
        u.onerror = () => setSpeaking(false);
      }
      window.speechSynthesis.speak(u);
    });
  }, [canSpeak, lang, voices]);

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    if (!Recognition) return;
    stopSpeaking();
    setError("");
    setInterim("");
    finalRef.current = "";
    const rec = new Recognition();
    rec.lang = LOCALES[lang] || "en-IN";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      let live = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) finalRef.current += r[0].transcript;
        else live += r[0].transcript;
      }
      setInterim((finalRef.current + " " + live).trim());
    };
    rec.onerror = (event) => setError(event.error || "error");
    rec.onend = () => {
      setListening(false);
      const text = finalRef.current.trim();
      setInterim("");
      if (text) onFinalRef.current?.(text);
    };
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [Recognition, lang, stopSpeaking]);

  useEffect(() => () => recRef.current?.abort?.(), []);

  const hasVoiceFor = useCallback(
    (l) => Boolean(pickVoice(voices, LOCALES[l] || "en-IN")),
    [voices],
  );

  return {
    canListen: Boolean(Recognition),
    canSpeak,
    hasVoiceFor,
    listening, speaking, interim, error,
    start, stop, speak, stopSpeaking,
  };
}
