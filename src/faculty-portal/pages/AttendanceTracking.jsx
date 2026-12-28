import { useState } from "react";
import { Link } from "react-router-dom";
import { useFacultyPortal } from "../context/FacultyPortalContext";
import { useTracked } from "../useTracked";

export default function AttendanceTracking() {
  const TRACKED_STUDENTS = useTracked();
  const { faculty } = useFacultyPortal();
  const [period, setPeriod] = useState("Daily");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");

  const alerts = TRACKED_STUDENTS.filter((s) => s.overallPct < 75 || s.consecutiveAbsences >= 2);

  const flatRecords = TRACKED_STUDENTS.flatMap((st) =>
    st.dailyRecords.map((rec, idx) => ({
      id: `${st.usn}-${rec.date}-${idx}`,
      usn: st.usn,
      name: st.name,
      section: st.section,
      overallPct: st.overallPct,
      ...rec,
    }))
  ).filter((r) => {
    const matchSearch =
      !search.trim() ||
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.usn.toLowerCase().includes(search.toLowerCase());
    const matchSub = subjectFilter === "All" || r.code === subjectFilter;
    const matchDate = !dateFilter || r.date === dateFilter;
    return matchSearch && matchSub && matchDate;
  });

  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div>
          <span className="fp-pill">
            {faculty.isClassTeacher ? "Class Teacher · Full Section A Overview" : "Subject Faculty View"}
          </span>
          <h1>Student Day-Wise Attendance Tracking</h1>
          <p>Monitor individual attendance, history, and consecutive absence alerts.</p>
        </div>
        <div className="fp-tabs">
          {["Daily", "Weekly", "Monthly"].map((p) => (
            <button key={p} type="button" className={`fp-tab ${period === p ? "is-active" : ""}`} onClick={() => setPeriod(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Attendance Alerts */}
      {alerts.length > 0 && (
        <section className="fp-card">
          <div className="fp-card-head">
            <h3>Attendance Alerts &amp; Attention Required</h3>
            <span className="fp-badge fp-badge-ongoing">{alerts.length} Students Flagged</span>
          </div>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Student</th><th>USN</th><th>Overall</th><th>Consecutive Absences</th><th>Action</th></tr></thead>
              <tbody>
                {alerts.map((s) => (
                  <tr key={s.usn}>
                    <td><strong>{s.name}</strong></td>
                    <td><code>{s.usn}</code></td>
                    <td>{s.overallPct}%</td>
                    <td>{s.consecutiveAbsences}</td>
                    <td>
                      <Link to={`/faculty-portal/attendance-tracking/${s.usn}`} className="fp-btn fp-btn-ghost fp-btn-sm">View Details</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Filters + Day-wise Records */}
      <section className="fp-card">
        <div className="fp-card-head">
          <h3>{period} Attendance History</h3>
        </div>
        <div className="fp-tabs fp-filter-bar">
          <input
            type="search"
            className="fp-search"
            placeholder="Filter by student or USN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="fp-select-sm" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
            <option value="All">All Subjects</option>
            <option value="BCS501">BCS501 · Software Engg</option>
            <option value="BCSL504">BCSL504 · Web Tech Lab</option>
            <option value="BCS502">BCS502 · Computer Networks</option>
          </select>
          <input type="date" className="fp-select-sm" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </div>

        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Student</th>
                <th>USN</th>
                <th>Subject</th>
                <th>Session</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {flatRecords.map((r) => (
                <tr key={r.id}>
                  <td>{r.date}</td>
                  <td>
                    <Link to={`/faculty-portal/attendance-tracking/${r.usn}`} className="fp-link-sm">
                      {r.name}
                    </Link>
                  </td>
                  <td><code>{r.usn}</code></td>
                  <td>{r.subject} ({r.code})</td>
                  <td>{r.session}</td>
                  <td>
                    <span
                      className={`fp-badge ${
                        r.status === "Present"
                          ? "fp-badge-completed"
                          : r.status === "Absent"
                          ? "fp-badge-ongoing"
                          : "fp-badge-upcoming"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
