import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCase } from "../context/CaseContext";
import { i18n } from "../i18n";

export default function Topbar() {
  const { lang, setLang, caseId, user, demoMode, unlockedStep, signOut } = useCase();
  const navigate = useNavigate();
  const t = i18n[lang];
  const { pathname } = useLocation();
  const onDashboard = pathname.endsWith("/dashboard") || pathname.endsWith("/saathi") || pathname.endsWith("/evaluation");

  return (
    <div className="topbar">
      <div className="case-id">
        <div className="k">{onDashboard ? t.dashSignedIn : t.caseLabel}</div>
        <div className="v">{onDashboard ? user?.email : caseId}</div>
      </div>
      {demoMode && <div className="demo-note" title={t.demoNoteLong}>{t.demoNote}</div>}
      <div className="lang-toggle">
        <button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>
          English
        </button>
        <button className={lang === "hi" ? "active" : ""} onClick={() => setLang("hi")}>
          हिंदी
        </button>
      </div>
      <nav className="mobile-nav" aria-label="Menu">
        <NavLink to="/app/dashboard">{t.navDashboard}</NavLink>
        <NavLink to="/app/saathi">{t.navSaathi}</NavLink>
        <NavLink to={`/app/step-${Math.min(unlockedStep, 5)}`} className={({ isActive }) => (isActive || pathname.startsWith("/app/step-") ? "active" : "")}>{t.navNewCase}</NavLink>
        <NavLink to="/app/evaluation">{t.navEval}</NavLink>
        <button type="button" className="out" onClick={() => { signOut(); navigate("/login"); }}>{t.logout}</button>
      </nav>
    </div>
  );
}
