import { Link } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { useCountUp } from "../../components/common/hooks";
import { useStudentPortal } from "../context/StudentPortalContext";
import { todayName } from "../data/days";
import { getStatusInfo } from "../data/attendanceStatus";

function AnimatedStat({ value, suffix = "" }) {
  const count = useCountUp(value, true, 850, 0);
  return <>{count}{suffix}</>;
}

export default function Dashboard() {
  const { student, unreadCount, assignments, notifications, attendance, timetable, results } = useStudentPortal();

  const totalConducted = attendance.totalClasses;
  const totalAttended = attendance.attendedClasses;
  const totalMissed = totalConducted - totalAttended;
  const overallPct = attendance.overallPercentage;
  const pendingAssignments = assignments.filter((a) => a.status === "Pending");
  const recentNotifications = notifications.slice(0, 3);
  const today = todayName();
  const todaySchedule = timetable.find((d) => d.day === today)?.slots || [];
  const cgpa = results[0]?.cgpa;

  const cards = [
    { label: `Attendance · ${getStatusInfo(overallPct).label}`, value: overallPct, suffix: "%", icon: "ok", to: "/student-portal/attendance", accent: "primary", progress: overallPct },
    { label: "Classes Conducted", value: totalConducted, icon: "calendar", to: "/student-portal/attendance", accent: "navy" },
    { label: "Classes Attended", value: totalAttended, icon: "students", to: "/student-portal/attendance", accent: "primary" },
    { label: "Classes Missed", value: totalMissed, icon: "clock", to: "/student-portal/attendance", accent: "coral" },
    { label: "Pending Assignments", value: pendingAssignments.length, icon: "briefcase", to: "/student-portal/assignments", accent: "coral" },
    { label: "Current CGPA", value: Math.round(cgpa || 0), suffix: cgpa ? ` (${cgpa})` : "", icon: "trophy", to: "/student-portal/results", accent: "primary" },
    { label: "Unread Notifications", value: unreadCount, icon: "news", to: "/student-portal/notifications", accent: "coral" },
  ];

  return (
    <div className="sp-page sp-fade-in">
      {/* Student Profile Summary Banner */}
      <section className="sp-profile-banner">
        <div className="sp-profile-banner-left">
          <img src={student.photo} alt={student.name} className="sp-avatar-lg" />
          <div className="sp-profile-text">
            <span className="sp-pill sp-pill-light">Student Profile · {student.status}</span>
            <h1>Welcome back, {student.name}</h1>
            <dl className="sp-banner-details">
              {[
                ["USN", student.usn],
                ["Department", `${student.department} (${student.branch})`],
                ["Semester", student.semester],
                ["Section", student.section],
                ["Email", student.email],
                ["Mentor", student.mentor],
                ["Academic Year", student.academicYear],
              ].map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
        <Link to="/student-portal/profile" className="sp-btn sp-btn-light">
          View Full Profile
        </Link>
      </section>

      {/* 8-Card Balanced Overview Grid */}
      <section className="sp-stats-grid sp-stats-4col">
        {cards.map((c) => (
          <Link key={c.label} to={c.to} className={`sp-stat-card sp-accent-${c.accent}`}>
            <div className="sp-stat-top">
              <span className="sp-stat-icon"><Icon name={c.icon} /></span>
              <div className="sp-stat-body">
                <strong><AnimatedStat value={c.value} suffix={c.suffix || ""} /></strong>
                <span>{c.label}</span>
              </div>
            </div>
            {typeof c.progress === "number" && (
              <div className="sp-stat-progress">
                <span style={{ width: `${c.progress}%` }} />
              </div>
            )}
          </Link>
        ))}
      </section>

      {/* Balanced 2-Column Dashboard Workspace */}
      <div className="sp-dashboard-grid">
        {/* Today's Timetable */}
        <section className="sp-card">
          <div className="sp-card-head">
            <div>
              <h2>Today&apos;s Timetable ({today})</h2>
              <p>{todaySchedule.length ? "Your classes for today." : "No classes published for today."}</p>
            </div>
            <Link to="/student-portal/timetable" className="sp-btn sp-btn-ghost sp-btn-sm">
              Weekly View
            </Link>
          </div>

          <div className="sp-timetable-list">
            {todaySchedule.map((slot, idx) => (
              <div
                key={idx}
                className="sp-slot"
              >
                <span className="sp-slot-time">{slot.time}</span>
                <div className="sp-slot-info">
                  <strong>{slot.subject}</strong>
                  <small>{slot.facultyName ? `${slot.facultyName} · ` : ""}{slot.room}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Upcoming Exams + Recent Notifications */}
        <div className="sp-dashboard-side">
          <section className="sp-card">
            <div className="sp-card-head">
              <div>
                <h2>Recent Notifications</h2>
                <p>{unreadCount} unread updates</p>
              </div>
              <Link to="/student-portal/notifications" className="sp-btn sp-btn-ghost sp-btn-sm">
                View All
              </Link>
            </div>
            <div className="sp-compact-list">
              {recentNotifications.map((n) => (
                <Link key={n.id} to={n.link || "/student-portal/notifications"} className="sp-compact-row sp-compact-link">
                  <div>
                    <strong>{n.title}</strong>
                    <small>{n.category} · {n.time}</small>
                  </div>
                  {!n.read && <span className="sp-dot-unread" aria-label="Unread" />}
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
