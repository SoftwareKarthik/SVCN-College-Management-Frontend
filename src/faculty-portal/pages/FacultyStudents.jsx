import { useState } from "react";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyStudents() {
  const { students } = useFacultyPortal();
  const [search, setSearch] = useState("");
  const filtered = students.filter(
    (s) => !search.trim() || s.name.toLowerCase().includes(search.toLowerCase()) || s.usn.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div><h1>Student Management</h1><p>5th Sem · Section A student directory.</p></div>
      </div>
      <div className="fp-card">
        <input type="search" className="fp-search" placeholder="Search by USN or name..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="fp-table-wrap">
          <table className="fp-table">
            <thead><tr><th>USN</th><th>Name</th><th>Attendance</th><th>CGPA</th><th>Pending</th></tr></thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.usn}>
                  <td><code>{s.usn}</code></td>
                  <td><strong>{s.name}</strong></td>
                  <td>{s.attendance}%</td>
                  <td>{s.cgpa}</td>
                  <td>{s.pendingAssignments}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
