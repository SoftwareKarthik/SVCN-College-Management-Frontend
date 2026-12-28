import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { useParentPortal } from "../context/ParentPortalContext";

export default function ParentDashboard() {
  const { student, attendance, results, feeSummary, notifications } = useParentPortal();
  const conducted = attendance.reduce((s, a) => s + a.conducted, 0);
  const attended = attendance.reduce((s, a) => s + a.attended, 0);
  const overallPct = conducted ? Math.round((attended / conducted) * 100) : 0;
  const currentSgpa = results.semesters[0]?.sgpa || 0;

  const quickCards = [
    { label: "Attendance", desc: `${overallPct}% Overall`, to: "/parent-portal/attendance", icon: "ok" },
    { label: "Academic Results", desc: `CGPA ${results.cgpa}`, to: "/parent-portal/results", icon: "trophy" },
    { label: "Fee Management", desc: `₹${feeSummary.pendingAmount.toLocaleString("en-IN")} Pending`, to: "/parent-portal/fees", icon: "briefcase" },
    { label: "Contact HOD", desc: student.hod.split("(")[0].trim(), to: "/parent-portal/contact-hod", icon: "phone" },
    { label: "Academic Calendar", desc: "Holidays & Exams", to: "/parent-portal/calendar", icon: "calendar" },
    { label: "Student Progress", desc: "Consolidated Report", to: "/parent-portal/progress", icon: "chartLine" },
  ];

  return (
    <div className="sp-page sp-fade-in">
      <section className="sp-profile-banner">
        <div className="sp-profile-banner-left">
          <img src={student.photo} alt={student.name} className="sp-avatar-lg" />
          <div>
            <span className="sp-pill sp-pill-light">Parent View · {student.status}</span>
            <h1>{student.name} ({student.usn})</h1>
            <p className="sp-profile-meta">
              {student.department} · {student.semester} · {student.section} · AY {student.academicYear}
            </p>
            <p className="sp-profile-sub">Guardian: {student.guardianName} ({student.guardianRelation}) · Today&apos;s Status: Present</p>
          </div>
        </div>
        <Link to="/parent-portal/contact-hod" className="sp-btn sp-btn-light">Contact HOD</Link>
      </section>

      <section className="sp-stats-grid sp-stats-4col">
        <div className="sp-stat-card"><strong>{overallPct}%</strong><span>Overall Attendance</span></div>
        <div className="sp-stat-card"><strong>{currentSgpa}</strong><span>Current Sem SGPA</span></div>
        <div className="sp-stat-card"><strong>{results.cgpa}</strong><span>Overall CGPA (Backlogs: {results.backlogs})</span></div>
        <div className="sp-stat-card"><strong>₹{feeSummary.pendingAmount.toLocaleString("en-IN")}</strong><span>Pending Fee Amount</span></div>
      </section>

      <section className="sp-card">
        <h2>Quick Access</h2>
        <div className="sp-cards-grid">
          {quickCards.map((q) => (
            <Link key={q.label} to={q.to} className="sp-compact-row sp-compact-link">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span className="sp-stat-icon"><Icon name={q.icon} /></span>
                <div><strong>{q.label}</strong><small>{q.desc}</small></div>
              </div>
              <Icon name="next" />
            </Link>
          ))}
        </div>
      </section>

      <section className="sp-card">
        <div className="sp-card-head">
          <div><h2>Recent Notifications &amp; Updates</h2></div>
          <Link to="/parent-portal/notifications" className="sp-btn sp-btn-ghost sp-btn-sm">View All</Link>
        </div>
        <div className="sp-compact-list">
          {notifications.slice(0, 3).map((n) => (
            <div key={n.id} className="sp-compact-row">
              <div><strong>{n.title}</strong><small>{n.category} · {n.time}</small></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
