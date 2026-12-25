import { useNavigate } from "react-router-dom";
import { useCase } from "../context/CaseContext";
import { i18n } from "../i18n";
import { CATEGORIES } from "../data/categories";

const STATUS_ORDER = [
  "draft", "analyzed", "guidance_ready", "document_generated",
  "filed", "in_progress", "resolved", "closed",
];

// Court palette: navy, maroon, brass, forest, slate.
const CATEGORY_COLORS = {
  tenancy: "#1C2A40",
  consumer: "#6E1E2A",
  rti: "#A6823A",
  employment: "#3D6A3A",
  general: "#7A7466",
};

const iconProps = {
  width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round",
};

const Icons = {
  folder: <svg {...iconProps}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>,
  arrow: <svg {...iconProps}><circle cx="12" cy="12" r="10" /><path d="M12 8l4 4-4 4" /><path d="M8 12h8" /></svg>,
  check: <svg {...iconProps}><circle cx="12" cy="12" r="10" /><path d="M8 12.5l3 3 5-6" /></svg>,
  file: <svg {...iconProps}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>,
  plus: <svg {...iconProps} width="18" height="18"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M12 12v6" /><path d="M9 15h6" /></svg>,
  phone: <svg {...iconProps} width="18" height="18"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.66 2.63a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.45-1.23a2 2 0 0 1 2.11-.45c.85.32 1.73.54 2.63.66A2 2 0 0 1 22 16.92z" /></svg>,
  globe: <svg {...iconProps} width="18" height="18"><circle cx="12" cy="12" r="10" /><path d="M2 12h20" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>,
};

function Donut({ data, total, label }) {
  const r = 62;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <svg viewBox="0 0 160 160" width="190" height="190" role="img" aria-label={label}>
      <circle cx="80" cy="80" r={r} fill="none" stroke="var(--sunk)" strokeWidth="22" />
      {total > 0 &&
        data.map((d) => {
          const len = (d.count / total) * c;
          const el = (
            <circle
              key={d.key}
              cx="80" cy="80" r={r} fill="none"
              stroke={d.color} strokeWidth="22"
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-acc}
              transform="rotate(-90 80 80)"
            />
          );
          acc += len;
          return el;
        })}
      <text x="80" y="82" textAnchor="middle" className="donut-n">{total}</text>
      <text x="80" y="100" textAnchor="middle" className="donut-l">{label}</text>
    </svg>
  );
}

export default function Dashboard() {
  const { lang, user, cases, currentCase, unlockedStep, resetCase } = useCase();
  const t = i18n[lang];
  const navigate = useNavigate();

  const allCases = currentCase ? [currentCase, ...cases] : cases;

  const total = allCases.length;
  const active = allCases.filter((c) => !["draft", "resolved", "closed"].includes(c.status)).length;
  const resolved = allCases.filter((c) => c.status === "resolved").length;
  const draft = allCases.filter((c) => c.status === "draft").length;

  const byCategory = Object.keys(CATEGORIES)
    .map((key) => ({
      key,
      label: CATEGORIES[key].label[lang],
      color: CATEGORY_COLORS[key],
      count: allCases.filter((c) => c.categoryKey === key).length,
    }))
    .filter((d) => d.count > 0);

  const byStatus = STATUS_ORDER.map((s) => ({
    key: s,
    label: t["st_" + s],
    count: allCases.filter((c) => c.status === s).length,
  }));
  const maxStatus = Math.max(1, ...byStatus.map((s) => s.count));

  const recent = [...allCases]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  const fmtDate = (iso) =>
    new Date(iso).toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });

  function startNewCase() {
    if (currentCase && !window.confirm(t.dashConfirmNew)) return;
    resetCase();
    navigate("/app/step-1");
  }

  function continueCase() {
    navigate(`/app/step-${unlockedStep}`);
  }

  const firstName = (user?.name || "").split(" ")[0] || "";
  const stats = [
    { n: total, l: t.dashTotal, icon: Icons.folder, tone: "blue" },
    { n: active, l: t.dashActive, icon: Icons.arrow, tone: "amber" },
    { n: resolved, l: t.dashResolved, icon: Icons.check, tone: "green" },
    { n: draft, l: t.dashDraft, icon: Icons.file, tone: "slate" },
  ];

  return (
    <>
      <div className="dash-head">
        <div>
          <h1>{t.dashWelcome} {firstName}</h1>
          <p>{t.dashSub}</p>
        </div>
        <button className="btn-create" onClick={startNewCase}>
          {Icons.plus}
          {t.dashCreate}
        </button>
      </div>

      <div className="dash-stats">
        {stats.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className={`ic ${s.tone}`}>{s.icon}</div>
            <div className="n">{s.n}</div>
            <div className="l">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="saathi-promo">
        <div>
          <h2>{t.dashSaathiH}</h2>
          <p>{t.dashSaathiS}</p>
        </div>
        <button className="btn-create" onClick={() => navigate("/app/saathi")}>{t.dashSaathiBtn}</button>
      </div>

      {currentCase ? (
        <div className="continue-card">
          <div>
            <div className="k">{t.dashContinueK}</div>
            <div className="t">{currentCase.title}</div>
            <div className="progress">
              <div className="bar"><i style={{ width: `${(Math.min(unlockedStep, 5) / 5) * 100}%` }}></i></div>
              <span className="txt">{t["stepChip" + Math.min(unlockedStep, 5)]} · {t["st_" + currentCase.status]}</span>
            </div>
          </div>
          <button className="go" onClick={continueCase}>{t.dashContinueBtn}</button>
        </div>
      ) : (
        <div className="continue-card empty">
          <div>
            <div className="t" style={{ marginBottom: 6 }}>{t.dashNoCaseH}</div>
            <div className="k" style={{ marginBottom: 0 }}>{t.dashNoCaseS}</div>
          </div>
          <button className="go" onClick={startNewCase}>{t.dashStartBtn}</button>
        </div>
      )}

      <div className="dash-grid">
        <div className="dash-card">
          <h2>{t.dashByCategory}</h2>
          <div className="donut-wrap">
            <Donut data={byCategory} total={total} label={t.dashCasesWord} />
            {byCategory.length > 0 ? (
              <ul className="legend">
                {byCategory.map((d) => (
                  <li key={d.key}>
                    <i style={{ background: d.color }}></i>
                    {d.label}
                    <b>{d.count}</b>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted-note">{t.dashNoData}</p>
            )}
          </div>
        </div>

        <div className="dash-card">
          <h2>{t.dashByStatus}</h2>
          <div className="hbars">
            {byStatus.map((s) => (
              <div className="hbar" key={s.key}>
                <span>{s.label}</span>
                <div className="track"><i style={{ width: `${(s.count / maxStatus) * 100}%` }}></i></div>
                <span className="c">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dash-grid wide-left">
        <div className="dash-card">
          <h2>{t.dashRecent}</h2>
          {recent.length === 0 ? (
            <p className="muted-note">{t.dashNoData}</p>
          ) : (
            <div className="table-scroll">
              <table className="cases-table">
                <thead>
                  <tr>
                    <th>{t.dashColCase}</th>
                    <th>{t.dashColCategory}</th>
                    <th>{t.dashColStatus}</th>
                    <th>{t.dashColUpdated}</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((c) => (
                    <tr key={c.id}>
                      <td className="case-id-cell">
                        <div className="id">{c.id}</div>
                        <div className="ttl">{c.title}</div>
                      </td>
                      <td>{CATEGORIES[c.categoryKey]?.label[lang]}</td>
                      <td><span className={`st-pill st-${c.status}`}>{t["st_" + c.status]}</span></td>
                      <td>{fmtDate(c.updatedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="dash-card">
          <h2>{t.dashRes}</h2>
          <ul className="res-list">
            <li><span className="ic">{Icons.phone}</span>{t.dashRes1}</li>
            <li><span className="ic">{Icons.phone}</span>{t.dashRes2}</li>
            <li><span className="ic">{Icons.globe}</span>{t.dashRes3}</li>
          </ul>
        </div>
      </div>
    </>
  );
}