import { Link } from "react-router-dom";
import { useCase } from "../context/CaseContext";
import { i18n } from "../i18n";

function Tick() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
      <path d="M4 12.5L9.5 18L20 6" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function PortalHeroCopy({ showCtas = true }) {
  const { lang } = useCase();
  const t = i18n[lang];

  return (
    <div>
      <span className="portal-badge">{t.p_heroBadge}</span>
      <h1>
        {t.p_heroTitle1}
        <span>{t.p_heroTitle2}</span>
      </h1>
      <p className="portal-lede">{t.p_heroLede}</p>

      {showCtas && (
        <div className="portal-cta-row">
          <Link to="/signup" className="btn-hero primary">{t.p_ctaStart}</Link>
          <Link to="/login#how" className="btn-hero ghost">{t.p_seeHow}</Link>
        </div>
      )}

      <div className="portal-trust">
        <div className="item"><span className="ck"><Tick /></span>{t.p_pt1}</div>
        <div className="item"><span className="ck"><Tick /></span>{t.p_pt2}</div>
        <div className="item"><span className="ck"><Tick /></span>{t.p_pt3}</div>
      </div>
    </div>
  );
}