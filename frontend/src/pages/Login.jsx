import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCase } from "../context/CaseContext";
import { i18n } from "../i18n";
import PortalShell from "../components/PortalShell";
import PortalHeroCopy from "../components/PortalHeroCopy";

const svgProps = {
  width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round",
};

const ICONS = {
  message: <svg {...svgProps}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>,
  tag: <svg {...svgProps}><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><path d="M7 7h.01" /></svg>,
  checkSquare: <svg {...svgProps}><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>,
  file: <svg {...svgProps}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>,
  activity: <svg {...svgProps}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  search: <svg {...svgProps}><circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" /></svg>,
  shield: <svg {...svgProps}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  map: <svg {...svgProps}><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" /><path d="M8 2v16" /><path d="M16 6v16" /></svg>,
  globe: <svg {...svgProps}><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>,
  home: <svg {...svgProps}><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
  bag: <svg {...svgProps}><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg>,
  briefcase: <svg {...svgProps}><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>,
  lock: <svg {...svgProps} width="20" height="20"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
};

function Check({ size = 11 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M4 12.5L9.5 18L20 6" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InfoDot() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M12 16v-5" /><path d="M12 8h.01" />
    </svg>
  );
}

export default function Login() {
  const { lang, setUser, authenticate } = useCase();
  const t = i18n[lang];
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const errs = {};
    if (!email.trim()) errs.email = t.errRequired;
    else if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = t.errEmail;
    if (!password) errs.password = t.errRequired;
    else if (password.length < 6) errs.password = t.errPasswordShort;
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    const result = await authenticate("login", { email, password });
    setSubmitting(false);
    if (result.error) {
      setErrors({ form: result.error === "INVALID_CREDENTIALS" ? t.errInvalidCreds : t.errServer });
      return;
    }
    navigate("/app/dashboard");
  }

  function handleGuest() {
    setUser({ email: "guest@legalsaathi.app", name: "Guest" });
       navigate("/app/dashboard");
  }

  const stats = [
    { n: "4", l: t.p_st1l },
    { n: "2", l: t.p_st2l },
    { n: "5", l: t.p_st3l },
    { n: "PDF", l: t.p_st4l },
  ];
  const steps = [
    { icon: ICONS.message, h: t.p_s1h, d: t.p_s1d },
    { icon: ICONS.tag, h: t.p_s2h, d: t.p_s2d },
    { icon: ICONS.checkSquare, h: t.p_s3h, d: t.p_s3d },
    { icon: ICONS.file, h: t.p_s4h, d: t.p_s4d },
    { icon: ICONS.activity, h: t.p_s5h, d: t.p_s5d },
  ];
  const features = [
    { icon: ICONS.search, h: t.p_f1h, d: t.p_f1d },
    { icon: ICONS.shield, h: t.p_f2h, d: t.p_f2d },
    { icon: ICONS.map, h: t.p_f3h, d: t.p_f3d },
    { icon: ICONS.file, h: t.p_f4h, d: t.p_f4d },
    { icon: ICONS.globe, h: t.p_f5h, d: t.p_f5d },
    { icon: ICONS.activity, h: t.p_f6h, d: t.p_f6d },
  ];
  const cats = [
    { icon: ICONS.home, h: t.p_c1h, d: t.p_c1d, a: t.p_c1a },
    { icon: ICONS.bag, h: t.p_c2h, d: t.p_c2d, a: t.p_c2a },
    { icon: ICONS.file, h: t.p_c3h, d: t.p_c3d, a: t.p_c3a },
    { icon: ICONS.briefcase, h: t.p_c4h, d: t.p_c4d, a: t.p_c4a },
  ];
  const ready = [t.p_r1, t.p_r2, t.p_r3, t.p_r4];
  const notices = [t.p_n1, t.p_n2, t.p_n3, t.p_n4];
  const faqs = [
    { q: t.p_q1, a: t.p_a1 },
    { q: t.p_q2, a: t.p_a2 },
    { q: t.p_q3, a: t.p_a3 },
    { q: t.p_q4, a: t.p_a4 },
  ];

  return (
    <PortalShell>
      {/* HERO + LOGIN */}
      <section className="portal-hero" id="home">
        <div className="portal-hero-inner">
          <PortalHeroCopy />

          <div className="portal-card">
            <div className="portal-card-head">
              <div className="ic">{ICONS.lock}</div>
              <div>
                <h2>{t.p_cardTitle}</h2>
                <div className="sub">{t.p_cardSub}</div>
              </div>
            </div>

            <div className="portal-card-body">
              <form onSubmit={handleSubmit} noValidate>
                <div className="field">
                  <label htmlFor="email">{t.emailLabel}</label>
                  <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                  {errors.email && <div className="field-error">{errors.email}</div>}
                </div>

                <div className="field" style={{ marginBottom: 8 }}>
                  <label htmlFor="password">{t.passwordLabel}</label>
                  <div className="pw-wrap">
                    <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                    <button type="button" className="pw-toggle" onClick={() => setShowPassword((s) => !s)}>
                      {showPassword ? t.p_hide : t.p_show}
                    </button>
                  </div>
                  {errors.password && <div className="field-error">{errors.password}</div>}
                </div>

                <div className="card-row">
                  <button type="button" className="link-btn" onClick={() => setShowForgot((s) => !s)}>{t.p_forgot}</button>
                </div>
                {showForgot && <div className="forgot-note">{t.p_forgotNote}</div>}

                {errors.form && <div className="form-error" role="alert">{errors.form}</div>}
                <button type="submit" className="auth-submit" disabled={submitting}>
                  {submitting ? t.pleaseWait : t.loginBtn}
                </button>
              </form>

              <div className="auth-divider">{t.orDivider}</div>
              <button className="guest-btn" onClick={handleGuest} type="button">{t.guestBtn}</button>

              <div className="card-register">
                {t.p_newUser}
                <Link to="/signup">{t.p_registerNow}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <div className="portal-stats">
        <div className="portal-stats-inner">
          {stats.map((s, i) => (
            <div className="stat" key={i}>
              <div className="n">{s.n}</div>
              <div className="l">{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* HOW IT WORKS */}
      <section className="portal-section" id="how">
        <div className="sec-head center">
          <span className="sec-pill">{t.p_navHow}</span>
          <h2 className="sec-title">{t.p_howTitle}</h2>
          <p className="sec-sub">{t.p_howSub}</p>
        </div>
        <div className="steps-grid">
          {steps.map((s, i) => (
            <div className="step-card" key={i}>
              <span className="num">0{i + 1}</span>
              <div className="ico">{s.icon}</div>
              <div className="h">{s.h}</div>
              <div className="d">{s.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCT PREVIEW */}
      <section className="portal-section">
        <div className="preview">
          <div className="preview-copy">
            <h2>{t.p_pvTitle}</h2>
            <p>{t.p_pvSub}</p>
            <ul className="pv-points">
              <li><span className="ck"><Check /></span>{t.p_pvB1}</li>
              <li><span className="ck"><Check /></span>{t.p_pvB2}</li>
              <li><span className="ck"><Check /></span>{t.p_pvB3}</li>
            </ul>
          </div>

          <div className="window" aria-hidden="true">
            <div className="window-bar"><i></i><i></i><i></i></div>
            <div className="window-body">
              <div className="bubble">{t.ex2}</div>

              <div className="pv-card">
                <div className="pv-label">{t.p_pvMatched}</div>
                <div className="pv-title">{t.p_c2h}</div>
                <div className="pv-conf">
                  <span>{t.confLabel}: 89%</span>
                  <div className="bar"><i></i></div>
                </div>
                <span className="pv-act">{t.p_c2a}</span>
              </div>

              <div className="pv-card">
                <div className="pv-label">{t.p_pvNext}</div>
                <ul className="pv-steps">
                  <li><span className="n">1</span>{t.p_pv1}</li>
                  <li><span className="n">2</span>{t.p_pv2}</li>
                  <li><span className="n">3</span>{t.p_pv3}</li>
                </ul>
              </div>

              <div className="pv-card pv-doc">
                <div className="ic">{ICONS.file}</div>
                <div>
                  <div className="t">{t.p_pvDraft}</div>
                  <div className="s">{t.p_pvDraftSub}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="portal-section" id="features">
        <div className="sec-head center">
          <span className="sec-pill">{t.p_navFeatures}</span>
          <h2 className="sec-title">{t.p_featTitle}</h2>
          <p className="sec-sub">{t.p_featSub}</p>
        </div>
        <div className="feat-grid">
          {features.map((f, i) => (
            <div className="feat-card" key={i}>
              <div className="ic">{f.icon}</div>
              <div className="h">{f.h}</div>
              <div className="d">{f.d}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ISSUES COVERED */}
      <section className="portal-section" id="issues">
        <div className="sec-head center">
          <span className="sec-pill">{t.p_navIssues}</span>
          <h2 className="sec-title">{t.p_issuesTitle}</h2>
          <p className="sec-sub">{t.p_issuesSub}</p>
        </div>
        <div className="cat-grid">
          {cats.map((c, i) => (
            <div className="cat-card" key={i}>
              <div className="ic">{c.icon}</div>
              <div className="h">{c.h}</div>
              <div className="d">{c.d}</div>
              <span className="act">{c.a}</span>
            </div>
          ))}
        </div>
      </section>

      {/* KEEP READY + NOTICES */}
      <section className="portal-section" id="notices">
        <div className="two-col">
          <div className="info-card">
            <h3>{t.p_readyTitle}</h3>
            <ul className="info-list">
              {ready.map((r, i) => (
                <li key={i}><span className="bullet ok"><Check /></span>{r}</li>
              ))}
            </ul>
          </div>
          <div className="info-card">
            <h3>{t.p_noticeTitle}</h3>
            <ul className="info-list">
              {notices.map((n, i) => (
                <li key={i}><span className="bullet note"><InfoDot /></span>{n}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="portal-section" id="faq">
        <div className="sec-head center">
          <span className="sec-pill">{t.p_navFaq}</span>
          <h2 className="sec-title">{t.p_faqTitle}</h2>
        </div>
        <div className="faq">
          {faqs.map((f, i) => (
            <details key={i}>
              <summary>{f.q}</summary>
              <div className="ans">{f.a}</div>
            </details>
          ))}
        </div>
      </section>

      {/* CTA BAND */}
      <section className="portal-section">
        <div className="cta-band">
          <h2>{t.p_bandH}</h2>
          <p>{t.p_bandS}</p>
          <div className="btns">
            <Link to="/signup" className="btn-hero primary">{t.p_ctaStart}</Link>
            <button type="button" className="btn-hero ghost" onClick={handleGuest}>{t.guestBtn}</button>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
