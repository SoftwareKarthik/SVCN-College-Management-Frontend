import { useState } from "react";
import { useParentPortal } from "../context/ParentPortalContext";

export default function ParentResults() {
  const { results } = useParentPortal();
  const [selectedSem, setSelectedSem] = useState("");
  const currentSem = results.semesters.find((s) => s.semester === selectedSem) || results.semesters[0];

  if (!currentSem) {
    return <div className="sp-page"><div className="sp-card"><p>No results have been published yet.</p></div></div>;
  }

  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header">
        <div>
          <h1>Academic Results &amp; Examinations</h1>
          <p>Semester-wise marksheets, SGPA/CGPA progression, and exam schedule </p>
        </div>
        <span className="sp-pill">CGPA: {results.cgpa} · Backlogs: {results.backlogs}</span>
      </div>

      <section className="sp-card">
        <h2>SGPA Comparison</h2>
        <div className="sp-monthly-grid">
          {results.semesters.map((s) => (
            <div key={s.semester} className="sp-month-card">
              <span>{s.semester}</span>
              <strong>SGPA: {s.sgpa}</strong>
              <div className="sp-progress-bar">
                <span style={{ width: `${(s.sgpa / 10) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="sp-card">
        <div className="sp-card-head">
          <div><h2>{currentSem.semester} Marksheet</h2><p>Published: {currentSem.publishedDate}</p></div>
          <div className="sp-tabs">
            {results.semesters.map((s) => (
              <button key={s.semester} type="button" className={`sp-tab ${selectedSem === s.semester ? "is-active" : ""}`} onClick={() => setSelectedSem(s.semester)}>
                {s.semester}
              </button>
            ))}
          </div>
        </div>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead><tr><th>Code</th><th>Subject</th><th>CIE</th><th>SEE</th><th>Total</th><th>Grade</th><th>Credits</th></tr></thead>
            <tbody>
              {currentSem.subjects.map((sub) => (
                <tr key={sub.code}>
                  <td><code>{sub.code}</code></td>
                  <td><strong>{sub.name}</strong></td>
                  <td>{sub.cie}</td>
                  <td>{sub.see}</td>
                  <td><strong>{sub.total}</strong></td>
                  <td>{sub.grade}</td>
                  <td>{sub.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
