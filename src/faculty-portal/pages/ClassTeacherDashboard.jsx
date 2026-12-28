import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function ClassTeacherDashboard() {
  const { faculty, students, assignments, announcements } = useFacultyPortal();
  const sec = faculty.assignedSection;
  const lowAttendance = students.filter((s) => s.attendance < 75);
  const attentionStudents = students.filter((s) => s.attention);
  const sectionAssignments = assignments.filter((a) => a.subject.includes("5th Sem Sec A"));
  const sectionAnnouncements = announcements.filter((a) => a.target.includes("Section A"));

  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div>
          <span className="fp-pill">Class Teacher View · {sec.semester} · {sec.section}</span>
          <h1>Class Teacher Dashboard</h1>
          <p>{sec.department} — Monitoring assigned section only ({sec.section}).</p>
        </div>
      </div>

      <div className="fp-stats-grid">
        <div className="fp-stat-card"><div><span>Assigned Section</span><strong>{sec.section}</strong></div></div>
        <div className="fp-stat-card"><div><span>Total Students</span><strong>{sec.totalStudents}</strong></div></div>
        <div className="fp-stat-card"><div><span>Section Attendance</span><strong>{sec.attendancePct}%</strong></div></div>
        <div className="fp-stat-card"><div><span>Low Attendance (&lt;75%)</span><strong>{lowAttendance.length}</strong></div></div>
      </div>

      <div className="fp-stack">
        <section className="fp-card">
          <h3>Students Requiring Attention</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead>
                <tr><th>USN</th><th>Name</th><th>Attendance</th><th>CGPA</th><th>Pending</th></tr>
              </thead>
              <tbody>
                {attentionStudents.map((s) => (
                  <tr key={s.usn}>
                    <td><code>{s.usn}</code></td>
                    <td><strong>{s.name}</strong></td>
                    <td><span className="fp-badge fp-badge-ongoing">{s.attendance}%</span></td>
                    <td>{s.cgpa}</td>
                    <td>{s.pendingAssignments}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="fp-card">
          <h3>Section A — Pending Assignments &amp; Notices</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Type</th><th>Item</th><th>Details</th></tr></thead>
              <tbody>
                {sectionAssignments.map((a) => (
                  <tr key={a.id}>
                    <td><span className="fp-pill">Assignment</span></td>
                    <td><strong>{a.title}</strong></td>
                    <td>Due {a.due} · {a.submitted}/{a.total} submitted</td>
                  </tr>
                ))}
                {sectionAnnouncements.map((an) => (
                  <tr key={an.id}>
                    <td><span className="fp-pill">Notice</span></td>
                    <td><strong>{an.title}</strong></td>
                    <td>{an.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
