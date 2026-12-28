import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyProgress() {
  const { students } = useFacultyPortal();
  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Student Progress Reports</h1><p>Academic &amp; attendance progress for 5th Sem · Section A.</p></div></div>
      <section className="fp-card">
        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead><tr><th>USN</th><th>Name</th><th>CGPA</th><th>Attendance</th><th>Status</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.usn}>
                  <td><code>{s.usn}</code></td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.cgpa}</td>
                  <td>{s.attendance}%</td>
                  <td><span className={`fp-badge ${s.attention ? "fp-badge-ongoing" : "fp-badge-completed"}`}>{s.attention ? "Needs Attention" : "On Track"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
