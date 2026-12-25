import { Fragment, useEffect, useRef, useState } from "react";
import { useCase } from "../context/CaseContext";
import { api, ApiError } from "../lib/api";
import { useSpeech } from "../lib/speech";
import { canRecord, startRecording, playBase64Wav } from "../lib/recorder";
import { retrieve, buildQuery, composePassageAnswer, copyFor } from "../legal/retrieve";
import { ACTS, KB } from "../legal/knowledge";

const T = {
  en: {
    title: "Ask Saathi",
    lede: "Ask about your rights by typing or speaking. Saathi answers only from the law passages in its library and shows you each one.",
    talkIn: "Talk in",
    readAloud: "Read answers aloud",
    placeholder: "Type your question, or tap the mic and speak…",
    listening: "Listening… speak now",
    send: "Ask",
    mic: "Speak your question",
    stopMic: "Stop listening",
    replay: "Read aloud",
    stopVoice: "Stop reading",
    thinking: "Searching the law library…",
    sourcesAi: "Law passages this answer is based on",
    sourcesRaw: "From the law",
    modeAi: "Explained in simple words from the passages below.",
    modePassages: "Showing the exact law passages. Add an AI key to get a simple explanation.",
    modeLocal: "Searched on this device. The server isn't connected, so you see the law passages directly.",
    callNalsa: "Call NALSA 15100",
    call112: "Call 112",
    tryAsking: "Try asking",
    library: (n, a) => `${n} passages from ${a} laws and helplines`,
    noMic: "Voice input works in Chrome, Edge and Safari. You can still type.",
    micBlocked: "Microphone access is blocked. Allow it in your browser's site settings, then tap the mic again.",
    noSpeech: "I didn't hear anything. Tap the mic and try again.",
    micError: "Voice input stopped. Tap the mic to try again.",
    noVoice: "This device has no voice for this language, so answers can't be read aloud.",
    clear: "New conversation",
    error: "Couldn't get an answer. Check your connection and ask again.",
    examples: [
      "Police is refusing to file my FIR. What can I do?",
      "My employer hasn't paid my last salary after I resigned.",
      "The shop won't refund a defective product.",
      "No reply to my RTI after 30 days.",
      "Lost money in a UPI fraud.",
      "Who can get a free lawyer?",
    ],
  },
  hi: {
    title: "साथी से पूछें",
    lede: "अपने अधिकारों के बारे में लिखकर या बोलकर पूछें। साथी केवल अपनी लाइब्रेरी के क़ानूनी प्रावधानों से जवाब देता है और हर प्रावधान आपको दिखाता है।",
    talkIn: "बात करें",
    readAloud: "जवाब बोलकर सुनाएँ",
    placeholder: "अपना सवाल लिखें, या माइक दबाकर बोलें…",
    listening: "सुन रहा हूँ… अब बोलिए",
    send: "पूछें",
    mic: "बोलकर सवाल पूछें",
    stopMic: "सुनना बंद करें",
    replay: "सुनें",
    stopVoice: "सुनाना बंद करें",
    thinking: "क़ानून लाइब्रेरी में खोज रहा हूँ…",
    sourcesAi: "यह जवाब इन क़ानूनी प्रावधानों पर आधारित है",
    sourcesRaw: "क़ानून में",
    modeAi: "नीचे दिए प्रावधानों से आसान शब्दों में समझाया गया।",
    modePassages: "क़ानून के प्रावधान ज्यों के त्यों दिखाए गए हैं। आसान व्याख्या के लिए AI key जोड़ें।",
    modeLocal: "इसी डिवाइस पर खोजा गया। सर्वर जुड़ा नहीं है, इसलिए क़ानूनी प्रावधान सीधे दिखाए गए हैं।",
    callNalsa: "NALSA 15100 पर कॉल करें",
    call112: "112 पर कॉल करें",
    tryAsking: "ऐसे पूछें",
    library: (n, a) => `${a} क़ानूनों और हेल्पलाइन के ${n} प्रावधान`,
    noMic: "बोलकर पूछना Chrome, Edge और Safari में काम करता है। आप लिखकर पूछ सकते हैं।",
    micBlocked: "माइक्रोफ़ोन की अनुमति बंद है। ब्राउज़र की साइट सेटिंग में अनुमति दें, फिर माइक दबाएँ।",
    noSpeech: "मुझे कुछ सुनाई नहीं दिया। माइक दबाकर फिर बोलें।",
    micError: "बोलकर पूछना रुक गया। माइक दबाकर फिर कोशिश करें।",
    noVoice: "इस डिवाइस में इस भाषा की आवाज़ नहीं है, इसलिए जवाब बोलकर नहीं सुनाए जा सकते।",
    clear: "नई बातचीत",
    error: "जवाब नहीं मिल सका। इंटरनेट जाँचें और फिर पूछें।",
    examples: [
      "पुलिस मेरी FIR दर्ज नहीं कर रही, क्या करूँ?",
      "नौकरी छोड़ने के बाद कंपनी ने आख़िरी तनख्वाह नहीं दी।",
      "दुकानदार ख़राब सामान का पैसा वापस नहीं कर रहा।",
      "30 दिन में RTI का जवाब नहीं आया।",
      "UPI धोखाधड़ी में पैसे कट गए।",
      "मुफ़्त वकील किसे मिल सकता है?",
    ],
  },
};

// Other Indian languages, served through Bhashini when the server has it configured.
export const LANG_NAMES = {
  bn: "বাংলা", gu: "ગુજરાતી", kn: "ಕನ್ನಡ", ml: "മലയാളം", mr: "मराठी", or: "ଓଡ଼ିଆ",
  pa: "ਪੰਜਾਬੀ", ta: "தமிழ்", te: "తెలుగు", ur: "اردو", as: "অসমীয়া",
};
const MORE = {
  en: { more: "More languages", recording: "Recording… tap stop when done", transcribing: "Converting your speech to text…", translated: "Translated with Bhashini from the English answer. The law passages are shown in English.", failed: "Couldn't reach the translation service. Try again, or switch to Hindi or English." },
  hi: { more: "अन्य भाषाएँ", recording: "रिकॉर्ड हो रहा है… पूरा होने पर रोकें दबाएँ", transcribing: "आपकी आवाज़ को लिखा जा रहा है…", translated: "अंग्रेज़ी जवाब का Bhashini से अनुवाद। क़ानूनी प्रावधान अंग्रेज़ी में दिखाए गए हैं।", failed: "अनुवाद सेवा से संपर्क नहीं हो सका। फिर कोशिश करें, या हिंदी/अंग्रेज़ी चुनें।" },
};

const ACT_COUNT = new Set(KB.filter((e) => e.act !== "helpline").map((e) => e.act)).size;

const ico = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };
const MicIcon = () => (<svg {...ico} width="24" height="24"><rect x="9" y="2.5" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3.5" /></svg>);
const StopIcon = () => (<svg {...ico} width="22" height="22"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" stroke="none" /></svg>);
const SpeakerIcon = () => (<svg {...ico} width="16" height="16"><path d="M11 5L6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M18.5 5.5a9 9 0 0 1 0 13" /></svg>);
const PhoneIcon = () => (<svg {...ico} width="15" height="15"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.7 2.6a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.5-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.6 2.6.7a2 2 0 0 1 1.7 2z" /></svg>);

function jumpToSource(msgId, n) {
  const el = document.getElementById(`src-${msgId}-${n}`);
  if (!el) return;
  el.open = true;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}

// Turns "... [1] ..." into small buttons that open the matching source.
function AnswerText({ text, msgId }) {
  const paras = String(text).split(/\n+/).filter(Boolean);
  return paras.map((p, i) => {
    const pieces = p.split(/(\[\d+\])/g);
    const isStep = /^\s*[-–•]\s+/.test(p);
    return (
      <p key={i} className={isStep ? "ans-step" : undefined}>
        {pieces.map((piece, j) => {
          const m = piece.match(/^\[(\d+)\]$/);
          if (!m) return <Fragment key={j}>{isStep && j === 0 ? piece.replace(/^\s*[-–•]\s+/, "") : piece}</Fragment>;
          return (
            <button key={j} type="button" className="cite-ref" onClick={() => jumpToSource(msgId, m[1])} aria-label={`Source ${m[1]}`}>
              {m[1]}
            </button>
          );
        })}
      </p>
    );
  });
}

function SourceList({ msg, t }) {
  const raw = msg.mode !== "ai";
  return (
    <div className="statute-list">
      <div className="statute-list-head">{raw ? t.sourcesRaw : t.sourcesAi}</div>
      {msg.sources.map((s, i) => (
        <details className="statute" id={`src-${msg.id}-${i + 1}`} key={s.id} open={raw}>
          <summary>
            <span className="statute-n">{i + 1}</span>
            <span className="statute-cite">
              <span className="statute-sec">{s.section}</span>
              <span className="statute-act">{s.act}</span>
            </span>
          </summary>
          <div className="statute-body">
            <div className="statute-title">{s.title}</div>
            <p>{s.text}</p>
            <a href={s.url} target="_blank" rel="noreferrer">{new URL(s.url).hostname.replace(/^www\./, "")}</a>
          </div>
        </details>
      ))}
    </div>
  );
}

export default function Saathi() {
  const { lang, token } = useCase();
  const [talkLang, setTalkLang] = useState(lang);
  const uiLang = lang === "hi" ? "hi" : "en";
  const isBhashini = !(talkLang in T);
  const t = T[talkLang] || T[uiLang];
  const more = MORE[talkLang] || MORE[uiLang];
  const tt = (l) => T[l] || T[uiLang];
  const [languages, setLanguages] = useState([]);
  const [recording, setRecording] = useState(null); // active recorder
  const [transcribing, setTranscribing] = useState(false);
  const audioRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingId, setSpeakingId] = useState(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const idRef = useRef(0);

  // Follow the app's language toggle.
  useEffect(() => setTalkLang(lang), [lang]);

  // Ask the server which extra languages are available (Bhashini).
  useEffect(() => {
    api("health").then((h) => setLanguages(h.features?.languages || [])).catch(() => setLanguages([]));
  }, []);

  const speech = useSpeech({ lang: talkLang, onFinal: (text) => ask(text) });

  useEffect(() => {
    if (!speech.speaking) setSpeakingId(null);
  }, [speech.speaking]);

  useEffect(() => {
    listRef.current?.lastElementChild?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  async function ask(raw) {
    const question = String(raw || "").trim();
    if (question.length < 2 || loading) return;
    const history = messages.slice(-6).map((m) => ({ role: m.role === "bot" ? "assistant" : "user", content: m.text }));
    const userMsg = { id: ++idRef.current, role: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    let reply;
    try {
      const data = await api("chat", { method: "POST", token, body: { question, lang: talkLang, history } });
      reply = { ...data, text: data.answer };
    } catch (e) {
      if (isBhashini) {
        reply = { mode: "error", text: more.failed, sources: [] };
      } else if (e instanceof ApiError && e.code === "OFFLINE") {
        const local = composePassageAnswer(retrieve(buildQuery(question, history)), talkLang, question);
        reply = { ...local, text: local.answer, local: true, disclaimer: copyFor(talkLang).footer };
      } else {
        reply = { mode: "error", text: t.error, sources: [] };
      }
    }
    const botMsg = { id: ++idRef.current, role: "bot", lang: talkLang, ...reply };
    setMessages((prev) => [...prev, botMsg]);
    setLoading(false);
    if (autoSpeak && botMsg.mode !== "error") {
      setSpeakingId(botMsg.id);
      say(botMsg);
    }
  }

  async function say(msg) {
    stopAll();
    if (msg.lang in T) {
      speech.speak(msg.spoken || msg.text, msg.lang);
      return;
    }
    try {
      const { audio } = await api("bhashini", { method: "POST", body: { task: "tts", lang: msg.lang, text: msg.spoken || msg.text } });
      if (audio) {
        audioRef.current = playBase64Wav(audio);
        audioRef.current.onended = () => setSpeakingId(null);
      }
    } catch {
      setSpeakingId(null);
    }
  }

  function stopAll() {
    speech.stopSpeaking();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
  }

  async function toggleRecording() {
    if (recording) {
      const rec = recording;
      setRecording(null);
      setTranscribing(true);
      try {
        const audio = await rec.stop();
        const { text } = await api("bhashini", { method: "POST", body: { task: "asr", lang: talkLang, audio }, timeout: 40000 });
        if (text?.trim()) ask(text);
      } catch {
        setMessages((prev) => [...prev, { id: ++idRef.current, role: "bot", lang: talkLang, mode: "error", text: more.failed, sources: [] }]);
      }
      setTranscribing(false);
      return;
    }
    try {
      stopAll();
      setRecording(await startRecording());
    } catch {
      setMessages((prev) => [...prev, { id: ++idRef.current, role: "bot", lang: talkLang, mode: "error", text: t.micBlocked, sources: [] }]);
    }
  }

  function toggleMic() {
    if (isBhashini) { toggleRecording(); return; }
    if (speech.listening) speech.stop();
    else speech.start();
  }

  function replay(msg) {
    if (speakingId === msg.id && (speech.speaking || audioRef.current)) {
      stopAll();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(msg.id);
    say(msg);
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask(input);
    }
  }

  const listening = isBhashini ? Boolean(recording) : speech.listening;
  const canMic = isBhashini ? canRecord() && languages.find((l) => l.code === talkLang)?.asr : speech.canListen;
  const micMessage = isBhashini ? (transcribing ? more.transcribing : recording ? more.recording : "") : !speech.canListen
    ? t.noMic
    : speech.error === "not-allowed" || speech.error === "service-not-allowed"
      ? t.micBlocked
      : speech.error === "no-speech"
        ? t.noSpeech
        : speech.error && speech.error !== "aborted"
          ? t.micError
          : "";
  const voiceMissing = !isBhashini && autoSpeak && speech.canSpeak && !speech.hasVoiceFor(talkLang) ? t.noVoice : "";

  return (
    <div className="saathi">
      <header className="saathi-head">
        <div>
          <h1 className="module-title">{t.title}</h1>
          <p className="module-lede">{t.lede}</p>
        </div>
        <div className="saathi-controls">
          <div className="seg" role="group" aria-label={t.talkIn}>
            <span className="seg-label">{t.talkIn}</span>
            <button type="button" className={talkLang === "hi" ? "on" : ""} aria-pressed={talkLang === "hi"} onClick={() => setTalkLang("hi")}>हिंदी</button>
            <button type="button" className={talkLang === "en" ? "on" : ""} aria-pressed={talkLang === "en"} onClick={() => setTalkLang("en")}>English</button>
            {languages.length > 0 && (
              <select className={isBhashini ? "on" : ""} value={isBhashini ? talkLang : ""} aria-label={more.more}
                onChange={(e) => e.target.value && setTalkLang(e.target.value)}>
                <option value="">{more.more}</option>
                {languages.filter((l) => l.translate).map((l) => <option key={l.code} value={l.code}>{LANG_NAMES[l.code] || l.code}</option>)}
              </select>
            )}
          </div>
          {speech.canSpeak && (
            <label className="switch">
              <input type="checkbox" checked={autoSpeak} onChange={(e) => { setAutoSpeak(e.target.checked); if (!e.target.checked) stopAll(); }} />
              <span>{t.readAloud}</span>
            </label>
          )}
        </div>
      </header>

      <div className="docket" ref={listRef} aria-live="polite">
        {messages.length === 0 && !loading && (
          <div className="docket-empty">
            <div className="lib-line">{t.library(KB.length, ACT_COUNT)}</div>
            <ul className="lib-acts">
              {Object.entries(ACTS).filter(([k]) => k !== "helpline").map(([k, a]) => <li key={k}>{a[talkLang] || a[uiLang]}</li>)}
            </ul>
            <div className="try-head">{t.tryAsking}</div>
            <div className="try-list">
              {t.examples.map((ex) => (
                <button type="button" key={ex} className="try-q" onClick={() => ask(ex)}>{ex}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => m.role === "user" ? (
          <div className="turn turn-user" key={m.id}><p>{m.text}</p></div>
        ) : (
          <article className={`turn turn-bot mode-${m.mode}`} key={m.id} lang={m.lang} dir={m.lang === "ur" ? "rtl" : undefined}>
            {m.emergency && (
              <a className="alarm-line" href="tel:112"><PhoneIcon />{tt(m.lang).call112}</a>
            )}
            <div className="answer"><AnswerText text={m.text} msgId={m.id} /></div>

            {m.translatedFrom && <p className="mode-note">{(MORE[m.lang] || MORE[uiLang]).translated}</p>}
            {m.sources?.length > 0 && <SourceList msg={m} t={tt(m.lang)} />}

            {m.mode === "no_match" && (
              <a className="nalsa-line" href="tel:15100"><PhoneIcon />{tt(m.lang).callNalsa}</a>
            )}

            {m.mode !== "error" && (
              <footer className="turn-foot">
                <span className="mode-note">
                  {m.mode === "no_match" ? "" : m.local ? tt(m.lang).modeLocal : m.mode === "ai" ? tt(m.lang).modeAi : tt(m.lang).modePassages}
                  {m.disclaimer ? ` ${m.disclaimer}` : ""}
                </span>
                {(speech.canSpeak || !(m.lang in T)) && (
                  <button type="button" className="replay" onClick={() => replay(m)}>
                    <SpeakerIcon />{speakingId === m.id ? tt(m.lang).stopVoice : tt(m.lang).replay}
                  </button>
                )}
              </footer>
            )}
          </article>
        ))}

        {loading && <div className="turn turn-bot pending"><span className="quill" aria-hidden="true"></span>{t.thinking}</div>}
      </div>

      <div className={`composer${listening ? " is-listening" : ""}`}>
        {canMic && (
          <button
            type="button"
            className="mic"
            onClick={toggleMic}
            aria-label={listening ? t.stopMic : t.mic}
            title={listening ? t.stopMic : t.mic}
            disabled={transcribing}
          >
            {listening ? <StopIcon /> : <MicIcon />}
          </button>
        )}
        <textarea
          ref={inputRef}
          rows={2}
          value={speech.listening ? speech.interim : input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={listening ? (isBhashini ? more.recording : t.listening) : t.placeholder}
          readOnly={listening}
          aria-label={t.placeholder}
          lang={talkLang}
        />
        <button type="button" className="ask" onClick={() => ask(input)} disabled={loading || input.trim().length < 2}>{t.send}</button>
      </div>
      <div className="composer-notes">
        {micMessage && <span>{micMessage}</span>}
        {voiceMissing && <span>{voiceMissing}</span>}
        {messages.length > 0 && (
          <button type="button" className="link-btn" onClick={() => { stopAll(); setMessages([]); }}>{t.clear}</button>
        )}
      </div>
    </div>
  );
}
