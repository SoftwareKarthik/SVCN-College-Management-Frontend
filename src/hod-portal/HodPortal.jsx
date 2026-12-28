import { useLive } from "../useLive";
import ChangePassword from "../components/common/ChangePassword";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/common/Icon";
import { api, clearToken, hasToken, signIn } from "../api";
import "./hodPortal.css";

const NAV_ITEMS = [
  { key: "overview", label: "Dashboard", icon: "chartBar" },
  { key: "student-leaves", label: "Student Leaves", icon: "clock", badgeKey: "pendingStudentLeaves" },
  { key: "faculty-leaves", label: "Faculty Leaves", icon: "faculty", badgeKey: "pendingFacultyLeaves" },
  { key: "enquiries", label: "Parent Enquiries", icon: "phone", badgeKey: "openEnquiries" },
  { key: "announcements", label: "Announcements", icon: "news" },
  { key: "assignments", label: "Assignments", icon: "briefcase" },
  { key: "people", label: "Students & Faculty", icon: "users" },
];

function statusTone(status) {
  const s = String(status || "").toLowerCase();
  if (s === "approved" || s === "resolved" || s === "active") return "good";
  if (s === "rejected" || s === "inactive") return "bad";
  return "warn";
}

function HodAnnouncementTicker({ announcements = [], onOpen }) {
  const items = announcements.slice(0, 7);
  if (!items.length) return null;

  return (
    <section className="sp-ticker" aria-label="Department Announcements">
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
                  <button
                    type="button"
                    className="hod-ticker-link"
                    tabIndex={duplicate ? -1 : undefined}
                    onClick={onOpen}
                  >
                    {item.title}
                  </button>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HodPortal() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => hasToken("hod"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [loading, setLoading] = useState(false);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tab, setTab] = useState("overview");
  const [leaveFilter, setLeaveFilter] = useState("All");
  const [peopleSearch, setPeopleSearch] = useState("");

  const [data, setData] = useState(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Announcement form
  const [annTitle, setAnnTitle] = useState("");
  const [annText, setAnnText] = useState("");
  const [annTarget, setAnnTarget] = useState("All Students & Parents");
  const [annBusy, setAnnBusy] = useState(false);

  // Enquiry reply state
  const [replyMap, setReplyMap] = useState({});
  const [statusMap, setStatusMap] = useState({});

  const login = () => setIsAuthenticated(true);
  const logout = () => {
    clearToken("hod");
    setData(null);
    setNotice("");
    setError("");
    setTab("overview");
    setIsAuthenticated(false);
  };

  useEffect(() => {
    const onSignedOut = (event) => {
      if (event.detail === "hod") {
        setData(null);
        setIsAuthenticated(false);
      }
    };
    window.addEventListener("svcn-signed-out", onSignedOut);
    return () => window.removeEventListener("svcn-signed-out", onSignedOut);
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError("");
    try {
      const res = await api("/hod/dashboard", { role: "hod" });
      setData(res);
    } catch (e) {
      setError(e.message || "Failed to load HOD dashboard.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useLive(loadDashboard, isAuthenticated);

  const selectTab = (key) => {
    setTab(key);
    setLeaveFilter("All");
    setMobileOpen(false);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (!email.trim() || !password) {
      setAuthError("Please enter your HOD email and password.");
      return;
    }
    setAuthBusy(true);
    try {
      await signIn("hod", email.trim().toLowerCase(), password);
      login();
    } catch (err) {
      setAuthError(err.message || "Login failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLeaveAction = async (type, id, status) => {
    const remarks = window.prompt(`Optional remarks for ${status.toLowerCase()}:`);
    if (remarks === null) return;
    setError("");
    setNotice("");
    try {
      await api(`/hod/${type}/${id}`, {
        method: "PATCH",
        role: "hod",
        body: { status, remarks },
      });
      setNotice(`Leave request ${status.toLowerCase()}.`);
      loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEnquiryReply = async (id) => {
    const reply = (replyMap[id] || "").trim();
    setError("");
    setNotice("");
    if (!reply) return setError("Please enter a reply.");
    const status = statusMap[id] || "In Progress";
    try {
      await api(`/hod/enquiries/${id}`, {
        method: "PATCH",
        role: "hod",
        body: { reply, status },
      });
      setReplyMap((p) => ({ ...p, [id]: "" }));
      setNotice("Enquiry response sent to parent.");
      loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!annTitle.trim() || !annText.trim()) {
      setError("Please enter both announcement title and message.");
      return;
    }
    setAnnBusy(true);
    try {
      await api("/hod/announcements", {
        method: "POST",
        role: "hod",
        body: { title: annTitle.trim(), text: annText.trim(), target: annTarget.trim() || "All Students & Parents" },
      });
      setAnnTitle("");
      setAnnText("");
      setNotice("Department announcement published and notifications sent.");
      loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setAnnBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    setError("");
    setNotice("");
    try {
      await api(`/hod/announcements/${id}`, { method: "DELETE", role: "hod" });
      setNotice("Announcement deleted.");
      loadDashboard();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="fp-auth-shell">
        <div className="fp-auth-visual">
          <img src="/img/svcn-campus-placeholder.svg" alt="SVCN Campus" className="fp-auth-bg" />
          <div className="fp-auth-overlay" />
          <span className="fp-auth-orb fp-auth-orb-1" aria-hidden="true" />
          <span className="fp-auth-orb fp-auth-orb-2" aria-hidden="true" />
          <div className="fp-auth-visual-inner">
            <Link to="/" className="fp-auth-back">
              <Icon name="prev" /> Back to SVCN Website
            </Link>
            <img src="/img/svcn-official-banner.png" alt="SVCN Logo" className="fp-auth-logo" />
            <h1>SVCN HOD Portal</h1>
            <p>
              Dedicated department leadership workspace for leave approvals, parent enquiries, announcements, and academic monitoring.
            </p>
            <div className="fp-auth-badges">
              <span>NAAC A+</span>
              <span>JNTUA Autonomous</span>
              <span>Nellore</span>
            </div>
          </div>
        </div>

        <div className="fp-auth-pane">
          <div className="fp-auth-card">
            <span className="fp-pill">HOD Portal · Department Head</span>
            <h2>HOD Sign In</h2>
            <p className="fp-muted">Sign in with your assigned department HOD credentials.</p>

            <form onSubmit={handleLogin} className="fp-form" noValidate>
              <div className="fp-field">
                <label htmlFor="hod-email">College Email</label>
                <input
                  id="hod-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hod.cse@svcn.ac.in"
                  autoComplete="email"
                />
              </div>

              <div className="fp-field">
                <label htmlFor="hod-password">Password</label>
                <div className="fp-pw-wrap">
                  <input
                    id="hod-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                  <button type="button" className="fp-eye-btn" onClick={() => setShowPassword((v) => !v)}>
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="fp-form-row">
                <span className="fp-muted" style={{ fontSize: "0.84rem" }}>Authorized HOD Access</span>
                <Link to="/student-portal/forgot-password?role=hod" className="fp-link-btn">
                  Forgot Password?
                </Link>
              </div>

              {authError && <div className="fp-alert-error" role="alert">{authError}</div>}

              <button type="submit" className="fp-btn fp-btn-primary fp-btn-full" disabled={authBusy}>
                {authBusy ? "Signing In..." : "Login to HOD Portal"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const dept = data?.department || "Department";
  const stats = data?.stats || {};
  const studentLeaves = data?.studentLeaves || [];
  const facultyLeaves = data?.facultyLeaves || [];
  const enquiries = data?.enquiries || [];
  const announcements = data?.announcements || [];
  const assignments = data?.assignments || [];
  const students = data?.students || [];
  const faculty = data?.faculty || [];

  const totalAlerts = (stats.pendingStudentLeaves || 0) + (stats.pendingFacultyLeaves || 0) + (stats.openEnquiries || 0);
  const filteredStudentLeaves = studentLeaves.filter((l) => leaveFilter === "All" || l.status === leaveFilter);
  const filteredFacultyLeaves = facultyLeaves.filter((l) => leaveFilter === "All" || l.status === leaveFilter);
  const searchTerm = peopleSearch.trim().toLowerCase();
  const filteredStudents = students.filter(
    (s) => !searchTerm || `${s.usn} ${s.name} ${s.email}`.toLowerCase().includes(searchTerm)
  );
  const filteredFaculty = faculty.filter(
    (f) => !searchTerm || `${f.empId} ${f.name} ${f.email} ${f.designation || ""}`.toLowerCase().includes(searchTerm)
  );

  const statCards = [
    { label: "Total Students", value: stats.totalStudents ?? 0, icon: "students", accent: "primary", target: "people" },
    { label: "Total Faculty", value: stats.totalFaculty ?? 0, icon: "faculty", accent: "navy", target: "people" },
    { label: "Dept Attendance", value: `${stats.avgAttendance ?? 0}%`, icon: "ok", accent: "primary", target: "overview", progress: stats.avgAttendance ?? 0 },
    { label: "Pending Student Leaves", value: stats.pendingStudentLeaves ?? 0, icon: "clock", accent: "coral", target: "student-leaves" },
    { label: "Pending Faculty Leaves", value: stats.pendingFacultyLeaves ?? 0, icon: "calendar", accent: "navy", target: "faculty-leaves" },
    { label: "Open Parent Enquiries", value: stats.openEnquiries ?? 0, icon: "phone", accent: "coral", target: "enquiries" },
    { label: "Announcements", value: stats.totalAnnouncements ?? announcements.length, icon: "news", accent: "primary", target: "announcements" },
    { label: "Dept Assignments", value: stats.totalAssignments ?? assignments.length, icon: "briefcase", accent: "navy", target: "assignments" },
  ];

  const pendingPreview = [
    ...studentLeaves.filter((l) => l.status === "Pending").slice(0, 3).map((l) => ({
      id: l.id,
      kind: "Student Leave",
      title: l.studentName || l.owner,
      meta: `${l.type} · ${l.from} to ${l.to}`,
      target: "student-leaves",
    })),
    ...facultyLeaves.filter((l) => l.status === "Pending").slice(0, 3).map((l) => ({
      id: l.id,
      kind: "Faculty Leave",
      title: l.facultyName || l.owner,
      meta: `${l.type} · ${l.from} to ${l.to}`,
      target: "faculty-leaves",
    })),
  ];

  return (
    <div className={`sp-shell ${collapsed ? "is-collapsed" : ""}`}>
      {mobileOpen && <div className="sp-mobile-backdrop" onClick={() => setMobileOpen(false)} />}

      <aside className={`sp-sidebar ${mobileOpen ? "is-mobile-open" : ""}`} aria-label="HOD Portal Navigation">
        <div className="sp-sidebar-head">
          <button
            type="button"
            className="sp-sidebar-brand hod-brand-btn"
            onClick={() => selectTab("overview")}
          >
            <img
              src={collapsed && !mobileOpen ? "/img/svcn-official-emblem.png" : "/img/svcn-official-banner.png"}
              alt="SVCN"
              className="sp-sidebar-logo"
            />
          </button>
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
            <span className="hod-avatar" aria-hidden="true">
              <Icon name="userTie" />
            </span>
            <div>
              <strong>Head of Department</strong>
              <span>{dept} Department</span>
            </div>
          </div>
        )}

        <nav className="sp-sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const badge = item.badgeKey ? (stats[item.badgeKey] || 0) : 0;
            return (
              <button
                key={item.key}
                type="button"
                className={`sp-nav-item hod-nav-btn ${tab === item.key ? "is-active" : ""}`}
                onClick={() => selectTab(item.key)}
                title={collapsed ? item.label : undefined}
              >
                <span className="sp-nav-icon"><Icon name={item.icon} /></span>
                {!collapsed && <span className="sp-nav-label">{item.label}</span>}
                {badge > 0 && <span className="sp-nav-badge">{badge}</span>}
              </button>
            );
          })}
          <button type="button" className="sp-nav-item sp-nav-logout hod-nav-btn" onClick={logout}>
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
              <span className="sp-topbar-college">Sree Venkateswara College of Engineering · HOD Portal</span>
              <strong className="sp-topbar-term">{dept} Department · Autonomous</strong>
            </div>
          </div>

          <div className="sp-topbar-actions">
            <button
              type="button"
              className="sp-topbar-bell hod-bell-btn"
              aria-label="Pending alerts"
              onClick={() => selectTab(stats.openEnquiries ? "enquiries" : "student-leaves")}
            >
              <Icon name="news" />
              {totalAlerts > 0 && <span>{totalAlerts}</span>}
            </button>
            <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={loadDashboard} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <Link to="/" className="sp-btn sp-btn-ghost sp-btn-sm">
              Public Website
            </Link>
          </div>
        </header>

        <HodAnnouncementTicker announcements={announcements} onOpen={() => selectTab("announcements")} />

        <main className="sp-content">
          <div className="sp-page sp-fade-in">
            {notice && <div className="sp-alert sp-alert-success" role="status">{notice}</div>}
            {error && <div className="sp-alert sp-alert-error" role="alert">{error}</div>}
            {data && tab === "overview" && (
              <details className="sp-card">
                <summary>Account: change password</summary>
                <ChangePassword role="hod" />
              </details>
            )}
            {loading && !data && (
              <div className="sp-card"><p>Loading department records...</p></div>
            )}

            {data && tab === "overview" && (
              <>
                <section className="sp-profile-banner">
                  <div className="sp-profile-banner-left">
                    <span className="hod-avatar hod-avatar-lg" aria-hidden="true">
                      <Icon name="departments" />
                    </span>
                    <div className="sp-profile-text">
                      <span className="sp-pill sp-pill-light">Head of Department · {dept}</span>
                      <h1>{dept} Department Overview</h1>
                      <dl className="sp-banner-details">
                        <div><dt>Students</dt><dd>{stats.totalStudents ?? 0} Active</dd></div>
                        <div><dt>Faculty</dt><dd>{stats.totalFaculty ?? 0} Active</dd></div>
                        <div><dt>Attendance</dt><dd>{stats.avgAttendance ?? 0}% Overall</dd></div>
                        <div><dt>Open Enquiries</dt><dd>{stats.openEnquiries ?? 0}</dd></div>
                        <div><dt>Pending Leaves</dt><dd>{(stats.pendingStudentLeaves || 0) + (stats.pendingFacultyLeaves || 0)}</dd></div>
                      </dl>
                    </div>
                  </div>
                  <button type="button" className="sp-btn sp-btn-light" onClick={() => selectTab("announcements")}>
                    Post Announcement
                  </button>
                </section>

                <section className="sp-stats-grid sp-stats-4col">
                  {statCards.map((c) => (
                    <button
                      key={c.label}
                      type="button"
                      className={`sp-stat-card sp-accent-${c.accent} hod-stat-btn`}
                      onClick={() => selectTab(c.target)}
                    >
                      <div className="sp-stat-top">
                        <span className="sp-stat-icon"><Icon name={c.icon} /></span>
                        <div className="sp-stat-body">
                          <strong>{c.value}</strong>
                          <span>{c.label}</span>
                        </div>
                      </div>
                      {typeof c.progress === "number" && (
                        <div className="sp-stat-progress">
                          <span style={{ width: `${c.progress}%` }} />
                        </div>
                      )}
                    </button>
                  ))}
                </section>

                <div className="sp-dashboard-grid">
                  <section className="sp-card">
                    <div className="sp-card-head">
                      <div>
                        <h2>Pending Leave Approvals</h2>
                        <p>Student and faculty requests awaiting your review.</p>
                      </div>
                      <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => selectTab("student-leaves")}>
                        View All
                      </button>
                    </div>
                    {pendingPreview.length === 0 ? (
                      <p className="hod-empty">No pending leave requests right now.</p>
                    ) : (
                      <div className="sp-compact-list">
                        {pendingPreview.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            className="sp-compact-row sp-compact-link hod-compact-btn"
                            onClick={() => selectTab(item.target)}
                          >
                            <div>
                              <strong>{item.title}</strong>
                              <small>{item.kind} · {item.meta}</small>
                            </div>
                            <span className="sp-status-pill hod-status-warn">Pending</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </section>

                  <div className="sp-dashboard-side">
                    <section className="sp-card">
                      <div className="sp-card-head">
                        <div>
                          <h2>Recent Parent Enquiries</h2>
                          <p>{stats.openEnquiries || 0} open enquiries</p>
                        </div>
                        <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => selectTab("enquiries")}>
                          Respond
                        </button>
                      </div>
                      {enquiries.length === 0 ? (
                        <p className="hod-empty">No parent enquiries yet.</p>
                      ) : (
                        <div className="sp-compact-list">
                          {enquiries.slice(0, 3).map((enq) => (
                            <button
                              key={enq.id}
                              type="button"
                              className="sp-compact-row sp-compact-link hod-compact-btn"
                              onClick={() => selectTab("enquiries")}
                            >
                              <div>
                                <strong>{enq.subject}</strong>
                                <small>{enq.studentName || enq.studentUsn || enq.owner} · {enq.date}</small>
                              </div>
                              <span className={`sp-status-pill hod-status-${statusTone(enq.status)}`}>{enq.status}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </section>

                    <section className="sp-card">
                      <div className="sp-card-head">
                        <div>
                          <h2>Recent Announcements</h2>
                          <p>{announcements.length} published notices</p>
                        </div>
                        <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => selectTab("announcements")}>
                          Manage
                        </button>
                      </div>
                      {announcements.length === 0 ? (
                        <p className="hod-empty">No announcements published yet.</p>
                      ) : (
                        <div className="sp-compact-list">
                          {announcements.slice(0, 3).map((a) => (
                            <div key={a.id} className="sp-compact-row">
                              <div>
                                <strong>{a.title}</strong>
                                <small>{a.target} · {a.date}</small>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                </div>
              </>
            )}

            {data && tab === "student-leaves" && (
              <>
                <div className="sp-page-header">
                  <div>
                    <h1>Student Leave Requests</h1>
                    <p>Review and approve or reject leave applications from {dept} students.</p>
                  </div>
                  <div className="sp-tabs">
                    {["All", "Pending", "Approved", "Rejected"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`sp-tab ${leaveFilter === st ? "is-active" : ""}`}
                        onClick={() => setLeaveFilter(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <section className="sp-card">
                  {filteredStudentLeaves.length === 0 ? (
                    <p className="hod-empty">No student leave requests match this filter.</p>
                  ) : (
                    <div className="sp-table-wrap">
                      <table className="sp-table">
                        <thead>
                          <tr><th>Student</th><th>Type</th><th>Dates</th><th>Reason</th><th>Remarks</th><th>Status</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                          {filteredStudentLeaves.map((l) => (
                            <tr key={l.id}>
                              <td><strong>{l.studentName || l.owner}</strong><div className="sp-review">{l.owner}</div></td>
                              <td>{l.type}</td>
                              <td>{l.from} to {l.to}</td>
                              <td>{l.reason}</td>
                              <td>{l.remarks || "—"}</td>
                              <td><span className={`sp-status-pill hod-status-${statusTone(l.status)}`}>{l.status}</span></td>
                              <td>
                                {l.status === "Pending" ? (
                                  <div className="hod-row-actions">
                                    <button type="button" className="sp-btn sp-btn-primary sp-btn-sm" onClick={() => handleLeaveAction("student-leaves", l.id, "Approved")}>Approve</button>
                                    <button type="button" className="sp-btn hod-btn-danger sp-btn-sm" onClick={() => handleLeaveAction("student-leaves", l.id, "Rejected")}>Reject</button>
                                  </div>
                                ) : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}

            {data && tab === "faculty-leaves" && (
              <>
                <div className="sp-page-header">
                  <div>
                    <h1>Faculty Leave Requests</h1>
                    <p>Approve or reject leave applications submitted by {dept} faculty.</p>
                  </div>
                  <div className="sp-tabs">
                    {["All", "Pending", "Approved", "Rejected"].map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={`sp-tab ${leaveFilter === st ? "is-active" : ""}`}
                        onClick={() => setLeaveFilter(st)}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <section className="sp-card">
                  {filteredFacultyLeaves.length === 0 ? (
                    <p className="hod-empty">No faculty leave requests match this filter.</p>
                  ) : (
                    <div className="sp-table-wrap">
                      <table className="sp-table">
                        <thead>
                          <tr><th>Faculty</th><th>Type</th><th>Dates</th><th>Reason</th><th>Remarks</th><th>Status</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                          {filteredFacultyLeaves.map((l) => (
                            <tr key={l.id}>
                              <td><strong>{l.facultyName || l.owner}</strong><div className="sp-review">{l.owner}</div></td>
                              <td>{l.type}</td>
                              <td>{l.from} to {l.to}</td>
                              <td>{l.reason}</td>
                              <td>{l.remarks || "—"}</td>
                              <td><span className={`sp-status-pill hod-status-${statusTone(l.status)}`}>{l.status}</span></td>
                              <td>
                                {l.status === "Pending" ? (
                                  <div className="hod-row-actions">
                                    <button type="button" className="sp-btn sp-btn-primary sp-btn-sm" onClick={() => handleLeaveAction("faculty-leaves", l.id, "Approved")}>Approve</button>
                                    <button type="button" className="sp-btn hod-btn-danger sp-btn-sm" onClick={() => handleLeaveAction("faculty-leaves", l.id, "Rejected")}>Reject</button>
                                  </div>
                                ) : "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}

            {data && tab === "enquiries" && (
              <>
                <div className="sp-page-header">
                  <div>
                    <h1>Parent Enquiries</h1>
                    <p>View student/parent details, reply to enquiries, and update resolution status.</p>
                  </div>
                  <span className="sp-pill">{stats.openEnquiries || 0} Open</span>
                </div>

                <div className="sp-notif-list">
                  {enquiries.length === 0 ? (
                    <div className="sp-card"><p className="hod-empty">No parent enquiries for {dept}.</p></div>
                  ) : enquiries.map((enq) => (
                    <section key={enq.id} className="sp-card">
                      <div className="sp-notif-top">
                        <span className="sp-pill">{enq.category}</span>
                        <span className={`sp-status-pill hod-status-${statusTone(enq.status)}`}>{enq.status}</span>
                      </div>
                      <h3>{enq.subject}</h3>
                      <p className="sp-meta-line">
                        Student: <strong>{enq.studentName || enq.studentUsn || enq.owner}</strong> ({enq.studentUsn || enq.owner})
                        {enq.parentName ? ` · Parent: ${enq.parentName}` : ""}
                        {enq.parentEmail ? ` (${enq.parentEmail})` : ""} · {enq.date}
                      </p>
                      <p>{enq.message}</p>

                      {Array.isArray(enq.messages) && enq.messages.length > 0 && (
                        <div className="hod-thread">
                          {enq.messages.map((msg, i) => (
                            <div key={i} className={`hod-msg hod-msg-${msg.senderRole === "hod" ? "hod" : "parent"}`}>
                              <strong>{msg.senderRole === "hod" ? "HOD" : (msg.senderName || "Parent")}</strong>
                              <span>{msg.text}</span>
                              {msg.timestamp && <small>{msg.timestamp}</small>}
                            </div>
                          ))}
                        </div>
                      )}

                      {!enq.messages?.length && enq.hodReply && (
                        <div className="hod-msg hod-msg-hod">
                          <strong>Last HOD Reply</strong>
                          <span>{enq.hodReply}</span>
                        </div>
                      )}

                      <div className="hod-reply-bar">
                        <div className="sp-field" style={{ flex: 1, minWidth: 220 }}>
                          <label htmlFor={`reply-${enq.id}`}>Response to Parent</label>
                          <input
                            id={`reply-${enq.id}`}
                            placeholder="Write your response..."
                            value={replyMap[enq.id] || ""}
                            onChange={(e) => setReplyMap((p) => ({ ...p, [enq.id]: e.target.value }))}
                          />
                        </div>
                        <div className="sp-field" style={{ minWidth: 160 }}>
                          <label htmlFor={`status-${enq.id}`}>Status</label>
                          <select
                            id={`status-${enq.id}`}
                            value={statusMap[enq.id] || enq.status || "In Progress"}
                            onChange={(e) => setStatusMap((p) => ({ ...p, [enq.id]: e.target.value }))}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </div>
                        <button type="button" className="sp-btn sp-btn-primary" onClick={() => handleEnquiryReply(enq.id)}>
                          Send Reply
                        </button>
                      </div>
                    </section>
                  ))}
                </div>
              </>
            )}

            {data && tab === "announcements" && (
              <>
                <div className="sp-page-header">
                  <div>
                    <h1>Department Announcements</h1>
                    <p>Publish notices to {dept} students and parents with automatic in-app notifications.</p>
                  </div>
                </div>

                <section className="sp-card">
                  <h2>Publish Announcement</h2>
                  <form onSubmit={handleCreateAnnouncement} className="sp-form">
                    <div className="sp-two-col">
                      <div className="sp-field">
                        <label htmlFor="hod-ann-title">Title</label>
                        <input
                          id="hod-ann-title"
                          required
                          placeholder="Announcement title"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                        />
                      </div>
                      <div className="sp-field">
                        <label htmlFor="hod-ann-target">Target Audience</label>
                        <input
                          id="hod-ann-target"
                          placeholder="e.g. All Students & Parents"
                          value={annTarget}
                          onChange={(e) => setAnnTarget(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="sp-field">
                      <label htmlFor="hod-ann-text">Message</label>
                      <textarea
                        id="hod-ann-text"
                        required
                        rows={3}
                        placeholder="Write announcement details..."
                        value={annText}
                        onChange={(e) => setAnnText(e.target.value)}
                      />
                    </div>
                    <div>
                      <button type="submit" className="sp-btn sp-btn-primary" disabled={annBusy}>
                        {annBusy ? "Publishing..." : "Publish Announcement"}
                      </button>
                    </div>
                  </form>
                </section>

                <div className="sp-notif-list">
                  {announcements.length === 0 ? (
                    <div className="sp-card"><p className="hod-empty">No announcements published yet.</p></div>
                  ) : announcements.map((a) => (
                    <section key={a.id} className="sp-notif-card">
                      <div className="sp-notif-top">
                        <span className="sp-pill">{a.target}</span>
                        <small>{a.date}{a.authorName ? ` · ${a.authorName}` : ""}</small>
                      </div>
                      <h3>{a.title}</h3>
                      <p>{a.text}</p>
                      <div className="sp-notif-actions">
                        <button type="button" className="sp-btn hod-btn-danger sp-btn-sm" onClick={() => handleDeleteAnnouncement(a.id)}>
                          Delete
                        </button>
                      </div>
                    </section>
                  ))}
                </div>
              </>
            )}

            {data && tab === "assignments" && (
              <>
                <div className="sp-page-header">
                  <div>
                    <h1>Department Assignments</h1>
                    <p>Monitor assignments published by {dept} faculty members.</p>
                  </div>
                  <span className="sp-pill">{assignments.length} Active</span>
                </div>

                <section className="sp-card">
                  {assignments.length === 0 ? (
                    <p className="hod-empty">No department assignments found.</p>
                  ) : (
                    <div className="sp-table-wrap">
                      <table className="sp-table">
                        <thead>
                          <tr><th>Title</th><th>Subject</th><th>Class</th><th>Due Date</th><th>Submissions</th></tr>
                        </thead>
                        <tbody>
                          {assignments.map((a) => (
                            <tr key={a.id}>
                              <td><strong>{a.title}</strong></td>
                              <td>{a.subject}</td>
                              <td>{a.semester ? `Sem ${a.semester}` : "—"}{a.section ? ` · Sec ${a.section}` : ""}</td>
                              <td>{a.due}</td>
                              <td><span className="sp-pill">{a.submitted ?? 0}/{a.total ?? 0}</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}

            {data && tab === "people" && (
              <>
                <div className="sp-page-header">
                  <div>
                    <h1>Students &amp; Faculty</h1>
                    <p>Directory of active records in {dept} Department.</p>
                  </div>
                </div>

                <div className="sp-filter-bar">
                  <input
                    type="search"
                    placeholder="Search by USN, Employee ID, name, or email..."
                    value={peopleSearch}
                    onChange={(e) => setPeopleSearch(e.target.value)}
                  />
                </div>

                <section className="sp-card">
                  <h2>Department Students ({filteredStudents.length})</h2>
                  <div className="sp-table-wrap">
                    <table className="sp-table">
                      <thead><tr><th>USN</th><th>Name</th><th>Sem / Sec</th><th>Email</th><th>Status</th></tr></thead>
                      <tbody>
                        {filteredStudents.length === 0 ? (
                          <tr><td colSpan={5} className="hod-empty-cell">No matching students found.</td></tr>
                        ) : filteredStudents.map((s) => (
                          <tr key={s.usn}>
                            <td><code>{s.usn}</code></td>
                            <td><strong>{s.name}</strong></td>
                            <td>{s.semester} / {s.section}</td>
                            <td>{s.email}</td>
                            <td>
                              <span className={`sp-status-pill hod-status-${s.isActive !== false ? "good" : "bad"}`}>
                                {s.isActive !== false ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="sp-card">
                  <h2>Department Faculty ({filteredFaculty.length})</h2>
                  <div className="sp-table-wrap">
                    <table className="sp-table">
                      <thead><tr><th>Emp ID</th><th>Name</th><th>Designation</th><th>Email</th><th>Status</th></tr></thead>
                      <tbody>
                        {filteredFaculty.length === 0 ? (
                          <tr><td colSpan={5} className="hod-empty-cell">No matching faculty found.</td></tr>
                        ) : filteredFaculty.map((f) => (
                          <tr key={f.empId}>
                            <td><code>{f.empId}</code></td>
                            <td><strong>{f.name}</strong></td>
                            <td>{f.designation || "Faculty"}</td>
                            <td>{f.email}</td>
                            <td>
                              <span className={`sp-status-pill hod-status-${f.isActive !== false ? "good" : "bad"}`}>
                                {f.isActive !== false ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
