import { useState } from "react";
import { useStudentPortal } from "../context/StudentPortalContext";
import { getStatusInfo } from "../data/attendanceStatus";

function classesNeededForTarget(attended, conducted, targetPct) {
  if (!conducted) return 0;
  const t = targetPct / 100;
  if (attended / conducted >= t) return 0;
  return Math.ceil((t * conducted - attended) / (1 - t));
}

export default function Attendance() {
  const { attendance } = useStudentPortal();
  const [targetPct, setTargetPct] = useState(85);
  const subjects = attendance?.subjects || [];
  const monthly = attendance?.monthly || [];
  const totalConducted = attendance?.totalClasses || 0;
  const totalAttended = attendance?.attendedClasses || 0;
  const totalAbsent = totalConducted - totalAttended;
  const overallPct = totalConducted ? Math.round((totalAttended / totalConducted) * 100) : 0;
  const overallStatus = getStatusInfo(overallPct);
  const neededOverall = classesNeededForTarget(totalAttended, totalConducted, targetPct);

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Attendance Management</h1>
          <p>Subject-wise attendance, monthly overview, and target attendance calculator.</p>
        </div>
        <span className={`sp-status-pill sp-status-${overallStatus.cls}`}>
          Overall: {overallPct}% · {overallStatus.label}
        </span>
      </div>

      <section className="sp-card">
        <h2>Attendance Review</h2>
        <p><span className={`sp-status-pill sp-status-${overallStatus.cls}`}>{overallStatus.label}</span> {overallStatus.review} Minimum required: 75%.</p>
        <ul className="sp-scale">
          {[["95–100%", 95], ["85–94%", 85], ["80–84%", 80], ["75–79%", 75], ["Below 75%", 0]].map(([range, v]) => (
            <li key={range} className={`sp-status-${getStatusInfo(v).cls}`}><strong>{getStatusInfo(v).label}</strong>{range}</li>
          ))}
        </ul>
      </section>

      {totalConducted > 0 && overallPct < 75 && (
        <div className="sp-alert sp-alert-error">
          Your attendance is below the required threshold. You may be at risk of detention.
        </div>
      )}

      <div className="sp-stats-grid">
        <div className="sp-stat-card"><strong>{totalConducted}</strong><span>Total Classes Conducted</span></div>
        <div className="sp-stat-card"><strong>{totalAttended}</strong><span>Classes Attended</span></div>
        <div className="sp-stat-card"><strong>{totalAbsent}</strong><span>Classes Absent</span></div>
        <div className="sp-stat-card"><strong>{overallPct}%</strong><span>Overall Percentage</span></div>
      </div>

      {/* Target Calculator */}
      <section className="sp-card">
        <div className="sp-card-head">
          <div>
            <h2>Consecutive Classes Calculator</h2>
            <p>Calculate how many consecutive classes you need to attend to reach your target.</p>
          </div>
          <div className="sp-inline-control">
            <label htmlFor="target-pct">Target %:</label>
            <input
              id="target-pct"
              type="number"
              min="75"
              max="99"
              value={targetPct}
              onChange={(e) => setTargetPct(Math.min(99, Math.max(75, Number(e.target.value) || 75)))}
            />
          </div>
        </div>
        <p className="sp-calc-result">
          {neededOverall === 0
            ? `You have already met or exceeded ${targetPct}% overall attendance.`
            : `You need to attend ${neededOverall} consecutive classes to reach ${targetPct}% overall attendance.`}
        </p>
      </section>

      {/* Subject-wise Table */}
      <section className="sp-card">
        <h2>Subject-Wise Attendance</h2>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject</th>
                <th>Conducted</th>
                <th>Attended</th>
                <th>Percentage</th>
                <th>Status and Review</th>
              </tr>
            </thead>
            <tbody>
              {subjects.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: "1.5rem", color: "#64748b" }}>No finalized attendance sessions recorded yet.</td></tr>
              ) : subjects.map((row) => {
                const conducted = row.conducted ?? row.total ?? 0;
                const attended = row.attended ?? 0;
                const pct = conducted ? Math.round((attended / conducted) * 100) : (row.percentage ?? 0);
                const st = getStatusInfo(pct);
                const code = row.code || row.subject;
                return (
                  <tr key={code}>
                    <td><code>{code}</code></td>
                    <td>
                      <strong>{row.subject}</strong>
                      {row.faculty && <div className="sp-review">{row.faculty}</div>}
                    </td>
                    <td>{conducted}</td>
                    <td>{attended}</td>
                    <td>
                      <div className="sp-progress-cell">
                        <div className="sp-progress-bar">
                          <span style={{ width: `${pct}%` }} className={`sp-fill-${st.cls}`} />
                        </div>
                        <strong>{pct}%</strong>
                      </div>
                    </td>
                    <td><span className={`sp-status-pill sp-status-${st.cls}`}>{st.label}</span><div className="sp-review">{st.review}</div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Monthly Overview */}
      <section className="sp-card">
        <h2>Monthly Attendance Overview</h2>
        <div className="sp-monthly-grid">
          {monthly.map((m) => (
            <div key={m.month} className="sp-month-card">
              <span>{m.month}</span>
              <strong>{m.percentage}%</strong>
              <div className="sp-progress-bar">
                <span style={{ width: `${m.percentage}%` }} className={`sp-fill-${getStatusInfo(m.percentage).cls}`} />
              </div>
              <div className="sp-month-label">{getStatusInfo(m.percentage).label}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
