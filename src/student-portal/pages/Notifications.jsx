import { useState } from "react";
import { Link } from "react-router-dom";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function Notifications() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useStudentPortal();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const categories = ["All", ...new Set(notifications.map((n) => n.category))];

  const filtered = notifications.filter((n) => {
    const matchesCat = category === "All" || n.category === category;
    const matchesQuery =
      !search.trim() ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.message.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesQuery;
  });

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Notifications &amp; Announcements</h1>
          <p>{unreadCount} unread notifications · Sample SVCN campus &amp; academic updates.</p>
        </div>
        <button type="button" className="sp-btn sp-btn-primary" onClick={markAllNotificationsRead}>
          Mark All as Read
        </button>
      </div>

      <div className="sp-filter-bar">
        <input
          type="search"
          placeholder="Search notifications..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="sp-notif-list">
        {filtered.map((n) => (
          <div key={n.id} className={`sp-notif-card ${n.read ? "is-read" : "is-unread"}`}>
            <div className="sp-notif-top">
              <span className="sp-pill">{n.category}</span>
              <small>{n.time}</small>
            </div>
            <h3>{n.title}</h3>
            <p>{n.message}</p>
            <div className="sp-notif-actions">
              {n.link && (
                <Link to={n.link} className="sp-link" onClick={() => markNotificationRead(n.id)}>
                  Open Section
                </Link>
              )}
              {!n.read && (
                <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => markNotificationRead(n.id)}>
                  Mark as Read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
