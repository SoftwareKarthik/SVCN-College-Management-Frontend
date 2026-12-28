import { todayName } from "../../student-portal/data/days";
import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon";
import CountUp from "../components/CountUp";
import { useFacultyPortal } from "../context/FacultyPortalContext";
import { useClasses } from "../useClasses";

export default function FacultyDashboard() {
  const { assignments, announcements, faculty, timetable, students } = useFacultyPortal();
  const classes = useClasses();
  const { attendanceSessions = {} } = useFacultyPortal();
  const byMonth = {};
  for (const x of Object.values(attendanceSessions)) {
    if (x.submissionStatus !== "Final") continue;
    const marks = Object.values(x.records || {});
    const m = (byMonth[x.date.slice(0, 7)] ??= { total: 0, present: 0 });
    m.total += marks.length;
    m.present += marks.filter((v) => v !== "Absent").length;
  }
  const ATTENDANCE_MONTHLY = Object.entries(byMonth).sort().slice(-6).map(([month, m]) => ({ month, present: m.total ? Math.round((m.present / m.total) * 100) : 0 }));
  const todayClasses = (timetable || []).filter((s) => s.day === todayName()).sort((a, b) => a.period - b.period);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const summaryCards = [
    { label: "Total Students", value: students.length, to: "/faculty-portal/students", icon: "students" },
    { label: "Assigned Subjects", value: classes.length, to: "/faculty-portal/classes", icon: "book" },
    { label: "Today's Classes", value: todayClasses.length, to: "/faculty-portal/timetable", icon: "calendar" },
    { label: "Pending Assignments", value: assignments.length, to: "/faculty-portal/assignments", icon: "briefcase" },
  ];

  return (
    <div className="fp-page">
      <section className="fp-hero">
        <div>
          <span className="fp-hero-eyebrow">Faculty Workspace · ODD Term 2026–27</span>
          <h2>{greeting}, {faculty.name}</h2>
          <p>
            You have {todayClasses.length} classes scheduled today and {assignments.length} assignments awaiting review.
          </p>
        </div>
        <div className="fp-hero-actions">
          <Link to="/faculty-portal/attendance" className="fp-btn fp-btn-gold fp-btn-sm">
            <Icon name="ok" /> Mark Attendance
          </Link>
          <Link to="/faculty-portal/timetable" className="fp-btn fp-btn-ghost fp-btn-sm">
            <Icon name="calendar" /> My Timetable
          </Link>
        </div>
      </section>

      {/* 4 Summary Cards */}
      <section className="fp-stats-grid">
        {summaryCards.map((c) => (
          <Link key={c.label} to={c.to} className="fp-stat-card">
            <span className="fp-stat-icon"><Icon name={c.icon} /></span>
            <div className="fp-stat-body">
              <span>{c.label}</span>
              <strong><CountUp value={c.value} /></strong>
            </div>
            <span className="fp-stat-arrow"><Icon name="next" /></span>
          </Link>
        ))}
      </section>

      {/* Charts Row: Academic Performance + Attendance Overview */}
      <div className="fp-charts-grid">
        

        <section className="fp-card">
          <div className="fp-card-head">
            <h3>Attendance Overview</h3>
            <span className="fp-pill">All terms</span>
          </div>
          <div className="fp-bar-chart">
            {ATTENDANCE_MONTHLY.map((m) => (
              <div key={m.month} className="fp-bar-col">
                <div className="fp-bar-track">
                  <div className="fp-bar-fill" style={{ height: `${m.present}%` }} title={`${m.present}%`} />
                </div>
                <span>{m.month}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Bottom Row: Today's Timetable Summary + Recent Announcements */}
      <div className="fp-stack">
        <section className="fp-card">
          <div className="fp-card-head">
            <h3>Today&apos;s Timetable</h3>
            <Link to="/faculty-portal/timetable" className="fp-link-sm">Full Schedule</Link>
          </div>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Time</th><th>Subject</th><th>Room</th></tr></thead>
              <tbody>
                {todayClasses.map((s, idx) => (
                  <tr key={idx}>
                    <td>{s.time}</td>
                    <td><strong>{s.subject}</strong><div className="fp-cell-note">Sem {s.semester} · {s.section}</div></td>
                    <td>{s.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="fp-card">
          <div className="fp-card-head">
            <h3>Recent Announcements</h3>
            <Link to="/faculty-portal/announcements" className="fp-link-sm">View All</Link>
          </div>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Date</th><th>Notice</th><th>Audience</th></tr></thead>
              <tbody>
                {announcements.slice(0, 3).map((a) => (
                  <tr key={a.id}>
                    <td>{a.date}</td>
                    <td><strong>{a.title}</strong></td>
                    <td>{a.target}</td>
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
