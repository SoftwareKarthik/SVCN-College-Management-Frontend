import { useParentPortal } from "../context/ParentPortalContext";

export default function ParentProgressReport() {
  const { student, attendance, results, feeSummary } = useParentPortal();
  const conducted = attendance.reduce((s, a) => s + a.conducted, 0);
  const attended = attendance.reduce((s, a) => s + a.attended, 0);
  const overallPct = conducted ? Math.round((attended / conducted) * 100) : 0;

  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header">
        <div><h1>Consolidated Student Progress Report</h1><p>{student.name} ({student.usn}) · {student.department}</p></div>
        <button type="button" className="sp-btn sp-btn-primary" onClick={() => window.print()}>Print Report</button>
      </div>
      <div className="sp-stats-grid">
        <div className="sp-stat-card"><strong>{overallPct}%</strong><span>Overall Attendance</span></div>
        <div className="sp-stat-card"><strong>{results.cgpa}</strong><span>Overall CGPA</span></div>
        <div className="sp-stat-card"><strong>{results.backlogs}</strong><span>Active Backlogs</span></div>
        <div className="sp-stat-card"><strong>₹{feeSummary.pendingAmount.toLocaleString("en-IN")}</strong><span>Pending Fee</span></div>
      </div>
    </div>
  );
}
