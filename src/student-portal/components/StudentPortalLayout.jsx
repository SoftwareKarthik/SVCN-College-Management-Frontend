import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { useStudentPortal } from "../context/StudentPortalContext";

import PortalLoading from "../../components/common/PortalLoading";

const SIDEBAR_ITEMS = [
  { label: "Dashboard", to: "/student-portal/dashboard", icon: "chartBar" },
  { label: "ERP Services", to: "/student-portal/erp", icon: "briefcase" },
  { label: "My Profile", to: "/student-portal/profile", icon: "userTie" },
  { label: "Timetable", to: "/student-portal/timetable", icon: "calendar" },
  { label: "Academic Calendar", to: "/student-portal/calendar", icon: "calendar" },
  { label: "Attendance", to: "/student-portal/attendance", icon: "ok" },
  { label: "Assignments", to: "/student-portal/assignments", icon: "book" },
  { label: "Study Materials", to: "/student-portal/study-materials", icon: "library" },
  { label: "Results & Examinations", to: "/student-portal/results", icon: "trophy" },
  { label: "Notifications", to: "/student-portal/notifications", icon: "news", badge: true },
  { label: "Feedback & Grievances", to: "/student-portal/feedback", icon: "shield" },
  { label: "Leave Requests", to: "/student-portal/leave", icon: "clock" },
  { label: "Fee Details", to: "/student-portal/fees", icon: "briefcase" },
  { label: "Library", to: "/student-portal/library", icon: "book" },
  { label: "Placements & Internships", to: "/student-portal/placements", icon: "chartLine" },
  { label: "Document Requests", to: "/student-portal/documents", icon: "library" },
  { label: "Settings", to: "/student-portal/settings", icon: "gear" },
];

function PortalAnnouncementTicker({ notifications }) {
  const tickerItems = notifications.slice(0, 7).map((n) => ({
    id: n.id,
    label: `${n.category}: ${n.title}`,
    to: n.link || "/student-portal/notifications",
  }));

  return (
    <section className="sp-ticker" aria-label="SVCN College Announcements">
      <span className="announcement-ticker__label sp-ticker-label">
        <Icon name="news" />
        Announcements
      </span>
      <div className="announcement-ticker__viewport">
        <div className="announcement-ticker__track">
          {[false, true].map((duplicate, gIdx) => (
            <div
              key={gIdx}
              className="announcement-ticker__group"
              aria-hidden={duplicate || undefined}
            >
              {tickerItems.map((item, idx) => (
                <span className="announcement-ticker__item" key={`${item.id}-${idx}`}>
                  <span className="announcement-ticker__dot" aria-hidden="true" />
                  <Link to={item.to} tabIndex={duplicate ? -1 : undefined}>
                    {item.label}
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

export default function StudentPortalLayout() {
  const { isAuthenticated, student, unreadCount, notifications, logout, ready, loadError, refresh } = useStudentPortal();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/student-portal/login" replace />;
  }

  if (!ready) return <PortalLoading error={loadError} onRetry={refresh} onExit={logout} />;

  const handleLogout = () => {
    logout();
    navigate("/student-portal/login");
  };

  return (
    <div className={`sp-shell ${collapsed ? "is-collapsed" : ""}`}>
      {mobileOpen && <div className="sp-mobile-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`sp-sidebar ${mobileOpen ? "is-mobile-open" : ""}`} aria-label="Student Portal Navigation">
        <div className="sp-sidebar-head">
          <Link to="/student-portal/dashboard" className="sp-sidebar-brand">
            <img src={collapsed && !mobileOpen ? "/img/svcn-official-emblem.png" : "/img/svcn-official-banner.png"} alt="SVCN" className="sp-sidebar-logo" />
          </Link>
          <button
            type="button"
            className="sp-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <Icon name={collapsed ? "next" : "prev"} />
          </button>
        </div>

        {!collapsed && (
          <div className="sp-sidebar-profile">
            <img src={student.photo} alt={student.name} />
            <div>
              <strong>{student.name}</strong>
              <span>{student.usn} · {student.semester}</span>
            </div>
          </div>
        )}

        <nav className="sp-sidebar-nav">
          {SIDEBAR_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sp-nav-item ${isActive ? "is-active" : ""}`}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
            >
              <span className="sp-nav-icon"><Icon name={item.icon} /></span>
              {!collapsed && <span className="sp-nav-label">{item.label}</span>}
              {item.badge && unreadCount > 0 && (
                <span className="sp-nav-badge">{unreadCount}</span>
              )}
            </NavLink>
          ))}
          <button type="button" className="sp-nav-item sp-nav-logout" onClick={handleLogout}>
            <span className="sp-nav-icon"><Icon name="close" /></span>
            {!collapsed && <span className="sp-nav-label">Logout</span>}
          </button>
        </nav>
      </aside>

      <div className="sp-main">
        <header className="sp-topbar">
          <div className="sp-topbar-left">
            <button
              type="button"
              className="sp-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" />
            </button>
            <div>
              <span className="sp-topbar-college">Sree Venkateswara College of Engineering · Nellore</span>
              <strong className="sp-topbar-term">{student.academicYear} · {student.branch}</strong>
            </div>
          </div>

          <div className="sp-topbar-actions">
            <Link to="/student-portal/notifications" className="sp-topbar-bell" aria-label="Notifications">
              <Icon name="news" />
              {unreadCount > 0 && <span>{unreadCount}</span>}
            </Link>
            <Link to="/" className="sp-btn sp-btn-ghost sp-btn-sm">
              Public Website
            </Link>
          </div>
        </header>

        <PortalAnnouncementTicker notifications={notifications} />

        <main className="sp-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
