import { Link, useParams } from "react-router-dom";
import { useTracked } from "../useTracked";

export default function StudentAttendanceDetail() {
  const { usn } = useParams();
  const student = useTracked().find((s) => s.usn === usn);
  if (!student) return <div className="fp-page"><p>Student not found.</p></div>;

  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div>
          <Link to="/faculty-portal/attendance-tracking" className="fp-link-sm">
            ← Back to Attendance Tracking
          </Link>
          <h1>{student.name} ({student.usn})</h1>
          <p>{student.department} · {student.semester} · {student.section}</p>
        </div>
        <span className={`fp-badge ${student.overallPct < 75 ? "fp-badge-ongoing" : "fp-badge-completed"}`}>
          Overall: {student.overallPct}%
        </span>
      </div>

      {student.overallPct < 75 && (
        <div className="fp-alert-error">
          Attendance Alert: Below 75% threshold ({student.consecutiveAbsences} consecutive absences).
        </div>
      )}

      <section className="fp-card">
        <h3>Subject-Wise Attendance Summary</h3>
        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead><tr><th>Code</th><th>Subject</th><th>Conducted</th><th>Attended</th><th>Missed</th><th>Percentage</th></tr></thead>
            <tbody>
              {student.subjects.map((sub) => {
                const pct = Math.round((sub.attended / sub.conducted) * 100);
                return (
                  <tr key={sub.code}>
                    <td><code>{sub.code}</code></td>
                    <td><strong>{sub.name}</strong></td>
                    <td>{sub.conducted}</td>
                    <td>{sub.attended}</td>
                    <td>{sub.conducted - sub.attended}</td>
                    <td><strong>{pct}%</strong></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="fp-card">
        <h3>Day-Wise Attendance History</h3>
        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead><tr><th>Date</th><th>Subject</th><th>Session</th><th>Status</th></tr></thead>
            <tbody>
              {student.dailyRecords.map((rec, i) => (
                <tr key={i}>
                  <td>{rec.date}</td>
                  <td>{rec.subject} ({rec.code})</td>
                  <td>{rec.session}</td>
                  <td>
                    <span className={`fp-badge ${rec.status === "Present" ? "fp-badge-completed" : rec.status === "Absent" ? "fp-badge-ongoing" : "fp-badge-upcoming"}`}>
                      {rec.status}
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
