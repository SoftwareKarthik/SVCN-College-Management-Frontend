import { useClasses } from "../useClasses";

export default function FacultyClasses() {
  const classes = useClasses();
  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div><h1>My Classes</h1><p>Assigned subjects, sections, and classrooms for ODD 2026–27.</p></div>
      </div>
      <section className="fp-card">
        <h3>ODD 2026–27 Assignments</h3>
        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead><tr><th>Code</th><th>Subject</th><th>Semester</th><th>Section</th><th>Students</th><th>Room</th><th>Schedule</th></tr></thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.key}>
                  <td><code>{c.code}</code></td>
                  <td><strong>{c.subject}</strong></td>
                  <td>{c.sem}</td>
                  <td>{c.section}</td>
                  <td>{c.students}</td>
                  <td>{c.room}</td>
                  <td>{c.schedule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
