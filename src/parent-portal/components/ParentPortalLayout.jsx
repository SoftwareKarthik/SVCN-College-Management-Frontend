import { useState } from "react";
import { Link, NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { useParentPortal } from "../context/ParentPortalContext";

import PortalLoading from "../../components/common/PortalLoading";

const PARENT_NAV = [
  { label: "Dashboard", to: "/parent-portal/dashboard", icon: "chartBar" },
  { label: "ERP Services", to: "/parent-portal/erp", icon: "briefcase" },
  { label: "Day-Wise Attendance", to: "/parent-portal/attendance", icon: "ok" },
  { label: "Academic Results", to: "/parent-portal/results", icon: "trophy" },
  { label: "Fee Management", to: "/parent-portal/fees", icon: "briefcase" },
  { label: "Contact HOD", to: "/parent-portal/contact-hod", icon: "phone" },
  { label: "Notifications", to: "/parent-portal/notifications", icon: "news" },
  { label: "Academic Calendar", to: "/parent-portal/calendar", icon: "calendar" },
  { label: "Progress Report", to: "/parent-portal/progress", icon: "chartLine" },
  { label: "Parent Profile", to: "/parent-portal/profile", icon: "userTie" },
];

function ParentAnnouncementTicker({ notifications = [] }) {
  const items = notifications.slice(0, 7).map((n) => ({
    id: n.id,
    label: `${n.category}: ${n.title}`,
  }));
  if (!items.length) return null;

  return (
    <section className="sp-ticker" aria-label="SVCN College Announcements">
      <span className="announcement-ticker__label sp-ticker-label">
        <Icon name="news" />
        Announcements
      </span>
      <div className="announcement-ticker__viewport">
        <div className="announcement-ticker__track">
          {[false, true].map((duplicate, gIdx) => (
            <div key={gIdx} className="announcement-ticker__group" aria-hidden={duplicate || undefined}>
              {items.map((item, idx) => (
                <span className="announcement-ticker__item" key={`${item.id}-${idx}`}>
                  <span className="announcement-ticker__dot" aria-hidden="true" />
                  <Link to="/parent-portal/notifications" tabIndex={duplicate ? -1 : undefined}>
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

export default function ParentPortalLayout() {
  const { isAuthenticated, student, notifications, logout, ready, loadError, refresh } = useParentPortal();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/parent-portal/login" replace />;
  }

  if (!ready) return <PortalLoading error={loadError} onRetry={refresh} onExit={logout} />;

  const handleLogout = () => {
    logout();
    navigate("/parent-portal/login");
  };

  return (
    <div className={`sp-shell ${collapsed ? "is-collapsed" : ""}`}>
      {mobileOpen && <div className="sp-mobile-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`sp-sidebar ${mobileOpen ? "is-mobile-open" : ""}`} aria-label="Parent Portal Navigation">
        <div className="sp-sidebar-head">
          <Link to="/parent-portal/dashboard" className="sp-sidebar-brand">
            <img
              src={collapsed && !mobileOpen ? "/img/svcn-official-emblem.png" : "/img/svcn-official-banner.png"}
              alt="SVCN"
              className="sp-sidebar-logo"
            />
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
              <strong>{student.guardianName}</strong>
              <span>Parent of {student.name} · {student.usn}</span>
            </div>
          </div>
        )}

        <nav className="sp-sidebar-nav">
          {PARENT_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sp-nav-item ${isActive ? "is-active" : ""}`}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
            >
              <span className="sp-nav-icon"><Icon name={item.icon} /></span>
              {!collapsed && <span className="sp-nav-label">{item.label}</span>}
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
            <button type="button" className="sp-mobile-menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
              <Icon name="menu" />
            </button>
            <div>
              <span className="sp-topbar-college">Sree Venkateswara College of Engineering · Parent Portal</span>
              <strong className="sp-topbar-term">Monitoring: {student.name} ({student.usn}) · {student.semester}</strong>
            </div>
          </div>

          <div className="sp-topbar-actions">
            <Link to="/parent-portal/notifications" className="sp-topbar-bell" aria-label="Notifications">
              <Icon name="news" />
            </Link>
            <Link to="/" className="sp-btn sp-btn-ghost sp-btn-sm">Public Website</Link>
          </div>
        </header>

        <ParentAnnouncementTicker notifications={notifications} />

        <main className="sp-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
