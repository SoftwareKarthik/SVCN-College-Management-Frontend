import { useState } from "react";
import { useParentPortal } from "../context/ParentPortalContext";

const DEC_DAYS = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1;
  const isSun = new Date(2026, 11, day).getDay() === 0;
  if (isSun) return { day, status: "Holiday" };
  if (day === 12) return { day, status: "On Duty" };
  if (day === 15) return { day, status: "Absent" };
  return { day, status: "Present" };
});

export default function ParentAttendance() {
  const { attendance } = useParentPortal();
  const [selectedDay, setSelectedDay] = useState(17);
  const [subjectFilter, setSubjectFilter] = useState("All");

  const conducted = attendance.reduce((s, a) => s + a.conducted, 0);
  const attended = attendance.reduce((s, a) => s + a.attended, 0);
  const overallPct = conducted ? Math.round((attended / conducted) * 100) : 0;
  const filteredSubjects = attendance.filter((a) => subjectFilter === "All" || a.code === subjectFilter);

  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header">
        <div>
          <h1>Day-Wise Attendance Management</h1>
          <p>Synced with Faculty Portal · Click any date to inspect sessions.</p>
        </div>
        <span className="sp-status-pill sp-status-good">Overall: {overallPct}%</span>
      </div>

      <div className="sp-stats-grid">
        <div className="sp-stat-card"><strong>{conducted}</strong><span>Classes Conducted</span></div>
        <div className="sp-stat-card"><strong>{attended}</strong><span>Classes Attended</span></div>
        <div className="sp-stat-card"><strong>{conducted - attended}</strong><span>Total Absences</span></div>
        <div className="sp-stat-card"><strong>1</strong><span>On-Duty Sessions</span></div>
      </div>

      <div className="sp-two-col">
        <section className="sp-card">
          <h2>December 2026 Attendance Calendar</h2>
          <div className="pp-cal-grid">
            {DEC_DAYS.map((d) => (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDay(d.day)}
                className={`pp-cal-cell pp-cal-${d.status.toLowerCase().replace(" ", "")} ${selectedDay === d.day ? "is-selected" : ""}`}
              >
                {d.day}
              </button>
            ))}
          </div>
          <p className="sp-meta-line" style={{ marginTop: 12 }}>
            Selected Date: <strong>{selectedDay} Dec 2026</strong> — Status: <strong>{DEC_DAYS[selectedDay - 1]?.status}</strong>
          </p>
        </section>

        <section className="sp-card">
          <div className="sp-card-head">
            <h2>Subject-Wise Attendance</h2>
            <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} style={{ padding: 6, borderRadius: 8 }}>
              <option value="All">All Subjects</option>
              {attendance.map((a) => <option key={a.code} value={a.code}>{a.code}</option>)}
            </select>
          </div>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <thead><tr><th>Code</th><th>Subject</th><th>Attended</th><th>%</th></tr></thead>
              <tbody>
                {filteredSubjects.map((a) => {
                  const pct = a.conducted ? Math.round((a.attended / a.conducted) * 100) : 0;
                  return (
                    <tr key={a.code}>
                      <td><code>{a.code}</code></td>
                      <td><strong>{a.subject}</strong></td>
                      <td>{a.attended}/{a.conducted}</td>
                      <td><strong>{pct}%</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
