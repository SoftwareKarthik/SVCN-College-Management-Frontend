import { todayName } from "../../student-portal/data/days";
import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { useFacultyPortal } from "../context/FacultyPortalContext";
import { useEvents } from "../../components/common/useEvents";

import PortalLoading from "../../components/common/PortalLoading";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/faculty-portal/dashboard", icon: "chartBar" },
  { label: "ERP Services", to: "/faculty-portal/erp", icon: "briefcase" },
  { label: "My Timetable", to: "/faculty-portal/timetable", icon: "calendar" },
  { label: "Academic Calendar", to: "/faculty-portal/calendar", icon: "calendar" },
  { label: "My Classes", to: "/faculty-portal/classes", icon: "book" },
  { label: "Class Teacher Dashboard", to: "/faculty-portal/class-teacher", icon: "students", classTeacherOnly: true },
  { label: "Students", to: "/faculty-portal/students", icon: "users" },
  { label: "Attendance", to: "/faculty-portal/attendance", icon: "ok" },
  { label: "Attendance Tracking", to: "/faculty-portal/attendance-tracking", icon: "chartLine" },
  { label: "Assignments", to: "/faculty-portal/assignments", icon: "briefcase" },
  { label: "Study Materials", to: "/faculty-portal/materials", icon: "library" },
  { label: "Examinations", to: "/faculty-portal/exams", icon: "trophy" },
  { label: "Student Progress", to: "/faculty-portal/progress", icon: "chartLine" },
  { label: "Announcements", to: "/faculty-portal/announcements", icon: "news" },
  { label: "Grievances", to: "/faculty-portal/grievances", icon: "shield" },
  { label: "Leave Management", to: "/faculty-portal/leave", icon: "clock" },
  { label: "Profile & Settings", to: "/faculty-portal/profile", icon: "gear" },
];

function FacultyTicker({ announcements }) {
  const items = announcements.slice(0, 7);
  return (
    <section className="sp-ticker" aria-label="Faculty Announcements">
      <span className="announcement-ticker__label sp-ticker-label">
        <Icon name="news" />
        Announcements
      </span>
      <div className="announcement-ticker__viewport">
        <div className="announcement-ticker__track">
          {[false, true].map((duplicate, gIdx) => (
            <div key={gIdx} className="announcement-ticker__group" aria-hidden={duplicate || undefined}>
              {items.map((item) => (
                <span className="announcement-ticker__item" key={`${item.id}-${gIdx}`}>
                  <span className="announcement-ticker__dot" aria-hidden="true" />
                  <Link to="/faculty-portal/announcements" tabIndex={duplicate ? -1 : undefined}>
                    {item.title}
                  </Link>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const CALENDAR_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function FacultyPortalLayout() {
  const { isAuthenticated, faculty, announcements, logout, ready, loadError, refresh, timetable } = useFacultyPortal();
  const exams = useEvents("Exam");
  const todayClasses = (timetable || []).filter((s) => s.day === todayName()).sort((a, b) => a.period - b.period);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/faculty-portal/login" replace />;
  }

  if (!ready) return <PortalLoading error={loadError} onRetry={refresh} onExit={logout} />;

  return (
    <div className="fp-shell">
      {mobileOpen && <div className="fp-backdrop" onClick={() => setMobileOpen(false)} />}

      {/* Left Sidebar */}
      <aside className={`fp-sidebar ${mobileOpen ? "is-open" : ""}`} aria-label="Faculty Portal Navigation">
        <Link to="/faculty-portal/dashboard" className="fp-brand">
          <img src="/img/svcn-official-banner.png" alt="SVCN" />
          <span>Faculty Portal</span>
        </Link>

        <div className="fp-profile-chip">
          <img src={faculty.photo} alt={faculty.name} />
          <div>
            <strong>{faculty.name}</strong>
            <span>{faculty.designation} · CSE</span>
          </div>
        </div>

        <nav className="fp-nav">
          {NAV_ITEMS.filter((i) => !i.classTeacherOnly || faculty.isClassTeacher).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `fp-nav-link ${isActive ? "is-active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            className="fp-nav-link fp-logout"
            onClick={() => {
              logout();
              navigate("/faculty-portal/login");
            }}
          >
            <Icon name="close" />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      {/* Central Workspace */}
      <div className="fp-center">
        <header className="fp-topbar">
          <div className="fp-topbar-left">
            <button type="button" className="fp-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Icon name="menu" />
            </button>
            <div>
              <strong>Welcome, {faculty.name}</strong>
              <span>Thursday, 17 December 2026 · {faculty.department}</span>
            </div>
          </div>
          <div className="fp-topbar-right">
            <Link to="/faculty-portal/announcements" className="fp-icon-btn" aria-label="Announcements">
              <Icon name="news" />
            </Link>
            <Link to="/" className="fp-btn fp-btn-ghost fp-btn-sm">
              Public Website
            </Link>
          </div>
        </header>

        <FacultyTicker announcements={announcements} />

        <main className="fp-main">
          <div className="fp-route" key={location.pathname}>
            <Outlet />
          </div>
        </main>
      </div>

      {/* Right Sidebar (Calendar, Today's Schedule, Upcoming Events, Recent Activities) */}
      <aside className="fp-right-sidebar" aria-label="Schedule and Calendar">
        <section className="fp-widget">
          <div className="fp-widget-head">
            <h3>December 2026</h3>
            <span className="fp-pill">ODD Term</span>
          </div>
          <div className="fp-cal-grid">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <span key={i} className="fp-cal-dow">{d}</span>
            ))}
            {CALENDAR_DAYS.map((day) => (
              <span key={day} className={`fp-cal-day ${day === 17 ? "is-today" : ""}`}>
                {day}
              </span>
            ))}
          </div>
        </section>

        <section className="fp-widget">
          <div className="fp-widget-head">
            <h3>Today&apos;s Schedule</h3>
            <Link to="/faculty-portal/timetable" className="fp-link-sm">View All</Link>
          </div>
          <div className="fp-schedule-list">
            {todayClasses.map((s, idx) => (
              <div key={idx} className="fp-schedule-item">
                <span className="fp-sch-time">{s.time}</span>
                <div>
                  <strong>{s.subject}</strong>
                  <small>Sem {s.semester} · {s.section} · {s.room}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="fp-widget">
          <div className="fp-widget-head">
            <h3>Upcoming Events</h3>
          </div>
          <div className="fp-schedule-list">
            {exams.map((ex) => (
              <div key={ex.id} className="fp-schedule-item">
                <span className="fp-sch-time">{ex.date}</span>
                <div>
                  <strong>{ex.title}</strong>
                  <small>{ex.details}</small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
