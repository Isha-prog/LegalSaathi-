import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useCase } from "../context/CaseContext";
import { i18n } from "../i18n";

const STEPS = [
  { n: 1, path: "/app/step-1", labelKey: "nav1", subKey: "nav1sub" },
  { n: 2, path: "/app/step-2", labelKey: "nav2", subKey: "nav2sub" },
  { n: 3, path: "/app/step-3", labelKey: "nav3", subKey: "nav3sub" },
  { n: 4, path: "/app/step-4", labelKey: "nav4", subKey: "nav4sub" },
  { n: 5, path: "/app/step-5", labelKey: "nav5", subKey: "nav5sub" },
];

const iconProps = {
  width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round",
};

const GridIcon = () => (
  <svg {...iconProps}><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
);
const FilePlusIcon = () => (
  <svg {...iconProps}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M12 12v6" /><path d="M9 15h6" /></svg>
);
const ChevronIcon = () => (
  <svg {...iconProps} width="16" height="16"><polyline points="6 9 12 15 18 9" /></svg>
);
const ScaleIcon = () => (
  <svg {...iconProps}><path d="M12 3v18" /><path d="M5 21h14" /><path d="M4 7h16" /><path d="M7 7l-3 7a3 3 0 0 0 6 0z" /><path d="M17 7l-3 7a3 3 0 0 0 6 0z" /></svg>
);
const ChartIcon = () => (
  <svg {...iconProps}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></svg>
);
const LogoutIcon = () => (
  <svg {...iconProps}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
);

export default function Sidebar() {
  const { lang, unlockedStep, user, setUser } = useCase();
  const t = i18n[lang];
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const inSteps = pathname.startsWith("/app/step-");
  const [open, setOpen] = useState(inSteps);

  // Opening any step page expands the "New case" group automatically.
  useEffect(() => {
    if (inSteps) setOpen(true);
  }, [inSteps]);

  function toggleNewCase() {
    // Expanding from another page takes you to the furthest step you have unlocked.
    if (!open && !inSteps) navigate(`/app/step-${unlockedStep}`);
    setOpen((o) => !o);
  }

  function handleLogout() {
    setUser(null);
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3V21M7 6H4L2 11C2 12.1 3.3 13 5 13C6.7 13 8 12.1 8 11L6 6H7ZM17 6H20L22 11C22 12.1 20.7 13 19 13C17.3 13 16 12.1 16 11L18 6H17ZM4.5 21H19.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <div className="brand-name">LegalSaathi</div>
          <div className="brand-tag">{t.tagline}</div>
        </div>
      </div>

      <div className="nav-section-label">{t.navMenu}</div>
      <nav className="nav">
        <NavLink
          to="/app/dashboard"
          className={({ isActive }) => `nav-item menu${isActive ? " active" : ""}`}
        >
          <span className="nav-ic"><GridIcon /></span>
          <span className="label">{t.navDashboard}</span>
        </NavLink>

        <NavLink
          to="/app/saathi"
          className={({ isActive }) => `nav-item menu${isActive ? " active" : ""}`}
        >
          <span className="nav-ic"><ScaleIcon /></span>
          <span className="label">{t.navSaathi}</span>
        </NavLink>

        <button
          type="button"
          className={`nav-item menu${inSteps ? " active" : ""}${open ? " open" : ""}`}
          onClick={toggleNewCase}
          aria-expanded={open}
        >
          <span className="nav-ic"><FilePlusIcon /></span>
          <span className="label">{t.navNewCase}</span>
          <span className="chev"><ChevronIcon /></span>
        </button>

        {open && (
          <div className="nav-sub-list">
            {STEPS.map((step) => {
              const isDone = step.n < unlockedStep;
              const isLocked = step.n > unlockedStep;
              const classes = ["nav-sub"];
              if (isDone) classes.push("done");

              if (isLocked) {
                return (
                  <button key={step.n} className={classes.join(" ")} disabled title={t[step.subKey]}>
                    <span className="num">{step.n}</span>
                    <span>{t[step.labelKey]}</span>
                  </button>
                );
              }
              return (
                <NavLink
                  key={step.n}
                  to={step.path}
                  className={({ isActive }) => classes.concat(isActive ? "active" : []).join(" ")}
                >
                  <span className="num">{isDone ? "✓" : step.n}</span>
                  <span>{t[step.labelKey]}</span>
                </NavLink>
              );
            })}
          </div>
        )}
        <NavLink
          to="/app/evaluation"
          className={({ isActive }) => `nav-item menu${isActive ? " active" : ""}`}
        >
          <span className="nav-ic"><ChartIcon /></span>
          <span className="label">{t.navEval}</span>
        </NavLink>
      </nav>

      <div className="sidebar-foot">
        <div className="grounded-note">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" style={{ marginTop: 1 }} xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L4 6V11C4 16 7.4 20.4 12 22C16.6 20.4 20 16 20 11V6L12 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
          <span>{t.groundedNote}</span>
        </div>
        {user && (
          <div className="user-box">
            <div className="user-name">{user.name || "—"}</div>
            <div className="user-email">{user.email}</div>
            <button className="logout-btn" onClick={handleLogout}>
              <LogoutIcon />
              {t.logout}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
