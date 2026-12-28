import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyGrievances() {
  const { grievances, updateGrievanceStatus } = useFacultyPortal();

  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Student Grievances</h1><p>Review and update assigned student concerns.</p></div></div>
      <section className="fp-card">
        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead><tr><th>Ticket ID</th><th>Student</th><th>Category</th><th>Summary</th><th>Status</th></tr></thead>
            <tbody>
              {grievances.map((g) => (
                <tr key={g.id}>
                  <td><code>{g.id}</code></td>
                  <td>{g.student}</td>
                  <td><strong>{g.category}</strong></td>
                  <td>{g.summary}</td>
                  <td>
                    <select value={g.status} onChange={(e) => updateGrievanceStatus(g.id, e.target.value)} className="fp-select-sm" aria-label={`Status for ${g.id}`}>
                      <option>In Progress</option>
                      <option>Resolved</option>
                      <option>Under Review</option>
                    </select>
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
