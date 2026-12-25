import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { SEED_CASES } from "../data/mockCases";
import { api, getSession, saveSession, clearSession, ApiError } from "../lib/api";

const CaseContext = createContext(null);

const STEP_KEYS = ["step1", "step2", "step3", "step4", "step5"];

// Maps how far the user got in the 5-step flow to a dashboard status.
function deriveStatus(unlockedStep, caseStatus) {
  if (unlockedStep >= 5) {
    if (caseStatus === "filed") return "filed";
    if (caseStatus === "under_process") return "in_progress";
    if (caseStatus === "resolved") return "resolved";
    return "document_generated";
  }
  if (unlockedStep === 4) return "document_generated";
  if (unlockedStep === 3) return "guidance_ready";
  if (unlockedStep === 2) return "analyzed";
  return "draft";
}

export function CaseProvider({ children }) {
  // A stored session lets the user stay signed in across reloads.
  const initialSession = getSession();
  const [user, setUserState] = useState(initialSession?.user || null); // { name, email, demo? }
  const [token, setToken] = useState(initialSession?.token || null);
  const [lang, setLang] = useState("en");

  // Demo mode (no backend): sample cases. Signed-in mode: cases from MongoDB.
  const [cases, setCases] = useState(initialSession ? [] : SEED_CASES);

  // how far the user has progressed through the 5-step pipeline
  const [unlockedStep, setUnlockedStep] = useState(1);

  const [queryText, setQueryText] = useState("");
  const [extracted, setExtracted] = useState(null); // { issue, amount, party, time }
  const [category, setCategory] = useState(null); // { label, confidence, level, statute }
  const [guidanceDone, setGuidanceDone] = useState([]); // indices of completed procedure steps
  const [document, setDocument] = useState(null); // { type, body }
  const [caseStatus, setCaseStatus] = useState("draft"); // draft | filed | under_process | resolved
  const [analysis, setAnalysis] = useState(null); // { method, summary, urgency, clarifyingQuestion, keyDateMeaning }
  const [keyDate, setKeyDate] = useState(null); // YYYY-MM-DD that starts the legal clock

  // The case the user is working on right now (exists once step 1 is analysed)
  const caseNumber = `LS-2026-${String(cases.length + 1).padStart(4, "0")}`;
  const trimmed = queryText.trim();
  const currentCase = extracted
    ? {
        id: caseNumber,
        title: trimmed.length > 70 ? trimmed.slice(0, 67) + "…" : trimmed,
        categoryKey: category?.key || extracted.issueKeys?.[0] || "general",
        status: deriveStatus(unlockedStep, caseStatus),
        updatedAt: new Date().toISOString(),
        current: true,
      }
    : null;
  const caseId = currentCase ? caseNumber : "New — not yet filed";

  function unlockUpTo(step) {
    setUnlockedStep((prev) => Math.max(prev, step));
  }

  // Starting a fresh case first saves the one in progress to the list.
  function resetCase() {
    if (currentCase) {
      setCases((prev) => [...prev, { ...currentCase, current: false }]);
    }
    setUnlockedStep(1);
    setQueryText("");
    setExtracted(null);
    setCategory(null);
    setGuidanceDone([]);
    setDocument(null);
    setCaseStatus("draft");
    setAnalysis(null);
    setKeyDate(null);
  }

  // ── Backend session ──────────────────────────────────────────
  const loadCases = useCallback(async (tok) => {
    try {
      const data = await api("cases", { token: tok });
      setCases(data.cases || []);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) signOut();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-validate a stored session once on load.
  useEffect(() => {
    if (!initialSession) return;
    api("auth/me", { token: initialSession.token })
      .then(() => loadCases(initialSession.token))
      .catch((e) => { if (e instanceof ApiError && e.status === 401) signOut(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Email/password sign-in. Returns { ok } or { error }; falls back to demo mode
  // when the backend or database is not available.
  async function authenticate(kind, fields) {
    try {
      const data = await api(kind === "signup" ? "auth/signup" : "auth/login", { method: "POST", body: fields });
      saveSession(data.token, data.user);
      setToken(data.token);
      setUserState(data.user);
      setCases([]);
      loadCases(data.token);
      return { ok: true };
    } catch (e) {
      if (e instanceof ApiError && e.code === "OFFLINE") {
        startDemo({ email: fields.email, name: fields.name || fields.email.split("@")[0] });
        return { ok: true, demo: true };
      }
      return { error: e.code || "SERVER_ERROR" };
    }
  }

  function startDemo(demoUser) {
    clearSession();
    setToken(null);
    setUserState({ ...demoUser, demo: true });
    setCases(SEED_CASES);
  }

  function signOut() {
    clearSession();
    setToken(null);
    setUserState(null);
    setCases(SEED_CASES);
  }

  // Kept for existing callers: setUser(null) signs out, setUser({...}) starts a demo session.
  function setUser(next) {
    if (!next) signOut();
    else startDemo(next);
  }

  // Save the case in progress to MongoDB whenever its status or title changes.
  const lastSaved = useRef("");
  useEffect(() => {
    if (!token || !currentCase) return;
    const snapshot = `${currentCase.id}|${currentCase.status}|${currentCase.title}|${currentCase.categoryKey}|${keyDate}`;
    if (snapshot === lastSaved.current) return;
    const t = setTimeout(() => {
      lastSaved.current = snapshot;
      api("cases", { method: "POST", token, body: { case: { ...currentCase, queryText, keyDate } } }).catch(() => {
        lastSaved.current = "";
      });
    }, 700);
    return () => clearTimeout(t);
  }, [token, currentCase, queryText, keyDate]);

  const value = {
    user, setUser, token, authenticate, signOut,
    demoMode: Boolean(user?.demo),
    caseId,
    lang, setLang,
    cases, currentCase,
    unlockedStep, unlockUpTo, resetCase,
    queryText, setQueryText,
    extracted, setExtracted,
    category, setCategory,
    guidanceDone, setGuidanceDone,
    document, setDocument,
    caseStatus, setCaseStatus,
    analysis, setAnalysis,
    keyDate, setKeyDate,
  };

  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
}

export function useCase() {
  const ctx = useContext(CaseContext);
  if (!ctx) throw new Error("useCase must be used inside <CaseProvider>");
  return ctx;
}

export { STEP_KEYS };
