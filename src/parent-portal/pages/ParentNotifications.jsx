import { useParentPortal } from "../context/ParentPortalContext";

export default function ParentNotifications() {
  const { notifications, markNotificationRead } = useParentPortal();
  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header"><div><h1>Notifications &amp; Announcements</h1><p>Attendance, academic, fee, and college updates.</p></div></div>
      <div className="sp-notif-list">
        {notifications.map((n) => (
          <div key={n.id} className={`sp-notif-card ${n.read ? "is-read" : "is-unread"}`}>
            <div className="sp-notif-top"><span className="sp-pill">{n.category}</span><small>{n.time}</small></div>
            <h3>{n.title}</h3>
            <p>{n.message}</p>
            {!n.read && <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => markNotificationRead(n.id)}>Mark as Read</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
