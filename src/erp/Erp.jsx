import { useLive } from "../useLive";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, Outlet, useLocation, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBars,
  FaBell,
  FaBookOpen,
  FaBriefcase,
  FaBuildingColumns,
  FaCalendarCheck,
  FaChalkboardUser,
  FaChartBar,
  FaChevronDown,
  FaCircleCheck,
  FaClockRotateLeft,
  FaDownload,
  FaEye,
  FaFileInvoiceDollar,
  FaGears,
  FaGlobe,
  FaGraduationCap,
  FaHouseUser,
  FaMagnifyingGlass,
  FaPenToSquare,
  FaPlus,
  FaPrint,
  FaRightFromBracket,
  FaShieldHalved,
  FaTrashCan,
  FaUserGraduate,
  FaXmark,
} from "react-icons/fa6";
import { access, modules } from "./catalog";
import { studentName, facultyName } from "./demoData";
import { api, clearToken, hasToken, signIn, uploadFile } from "../api";
import "./erp.css";

const pages = modules.flatMap((module) => module.pages);
const pageSize = 8;

const GROUP_META = {
  Admissions: { icon: FaUserGraduate, tone: "indigo", desc: "Applications, student register & admission analytics" },
  Faculty: { icon: FaChalkboardUser, tone: "coral", desc: "Faculty directory, leave, attendance, workload & payroll" },
  Attendance: { icon: FaCalendarCheck, tone: "teal", desc: "Session registers, timetables & attendance reports" },
  Fees: { icon: FaFileInvoiceDollar, tone: "plum", desc: "Fee structures, invoices, receipts, scholarships & refunds" },
  Examinations: { icon: FaGraduationCap, tone: "indigo", desc: "Exam schedules, hall tickets, marks, results & revaluation" },
  Placement: { icon: FaBriefcase, tone: "coral", desc: "Recruiters, campus drives, job postings & offers" },
  Library: { icon: FaBookOpen, tone: "teal", desc: "Book catalogue, circulation, returns & fines" },
  Hostel: { icon: FaHouseUser, tone: "plum", desc: "Residences, rooms, allocations, mess, outpasses & billing" },
  Administration: { icon: FaGears, tone: "indigo", desc: "Departments, programs, batches, subjects, roles & audit log" },
  "Website Content": { icon: FaGlobe, tone: "coral", desc: "Events, campus notices, FAQs & website enquiries" },
};

const STATUS_TONE = {
  positive: new Set([
    "active", "approved", "enrolled", "paid", "published", "present", "completed",
    "offered", "available", "verified", "returned", "fine paid", "checked in",
    "served", "resolved", "complete", "final", "recorded", "registered", "open",
    "allocated", "documents verified", "processed",
  ]),
  warning: new Set([
    "submitted", "under review", "requested", "due", "draft", "scheduled",
    "shortlisted", "interview", "applied", "issued", "renewed", "pending verification",
    "expected", "planned", "assigned", "in progress", "new", "late", "excused", "on leave",
  ]),
  danger: new Set([
    "rejected", "inactive", "absent", "voided", "refunded", "cancelled", "closed",
    "withdrawn", "unavailable", "full", "maintenance", "checked out", "archived", "waived",
  ]),
};

function statusTone(value) {
  const key = String(value ?? "").trim().toLowerCase();
  if (STATUS_TONE.positive.has(key)) return "is-positive";
  if (STATUS_TONE.danger.has(key)) return "is-danger";
  if (STATUS_TONE.warning.has(key)) return "is-warning";
  return "is-neutral";
}

function available(role, page) {
  return access[role].read === "all" || access[role].read.includes(page.id);
}

function writable(role, page) {
  return page.id === page.source && (access[role].write === "all" || access[role].write?.includes(page.id));
}

// Loads the ERP rows this role is allowed to see.
function useErpData(role) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const [version, setVersion] = useState(0);
  useLive(() => setVersion((v) => v + 1));

  useEffect(() => {
    let active = true;
    api("/erp", { role })
      .then((result) => active && setData(result))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [role, version]);

  return [data, setData, error];
}

function downloadCsv(title, columns, rows) {
  const cell = (value) => {
    const text = String(value ?? "");
    const safe = /^\s*[=+\-@\t\r]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const csv = [columns, ...rows.map((row) => columns.map((key) => row[key]))]
    .map((row) => row.map(cell).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = title + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function groupForPage(pageId) {
  const found = modules.find((m) => m.pages.some((p) => p.id === pageId));
  return found ? found.group : "ERP";
}

function formatRoleLabel(role) {
  const map = {
    admin: "Administrator",
    recruiter: "Recruiter",
    student: "Student",
    parent: "Parent",
    faculty: "Faculty",
  };
  return map[role] || role;
}

function Launch({ role, onEnter }) {
  const roleLabel = formatRoleLabel(role);
  const accessibleGroups = modules.filter(({ pages: groupPages }) =>
    groupPages.some((page) => available(role, page))
  );
  const accessibleCount = accessibleGroups.reduce(
    (sum, g) => sum + g.pages.filter((p) => available(role, p)).length,
    0
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      await signIn(role, email, password);
      onEnter();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="erp-launch">
      <div className="erp-launch-shell">
        <section className="erp-launch-visual" aria-label="SVCN Campus">
          <img src="/img/svcn-campus-placeholder.svg" alt="SVCN Nellore Campus" className="erp-launch-bg" />
          <div className="erp-launch-overlay" />
          <div className="erp-launch-visual-content">
            <Link to="/" className="erp-launch-back">
              <FaArrowLeft aria-hidden="true" /> Back to SVCN Website
            </Link>
            <div className="erp-launch-brand-pill">
              <img src="/img/svcn-official-banner.png" alt="Sree Venkateswara College of Engineering" />
            </div>
            <h1>{access[role].title}</h1>
            <p className="erp-launch-tagline">
              Unified campus administration, academic operations, student records, examinations, fees, placements,
              and residential management in one SVCN workspace.
            </p>
            <div className="erp-launch-badges">
              <span><FaBuildingColumns aria-hidden="true" /> Autonomous · JNTUA</span>
              <span><FaShieldHalved aria-hidden="true" /> {roleLabel} Access</span>
              <span><FaChartBar aria-hidden="true" /> {accessibleCount} Modules</span>
            </div>
          </div>
        </section>

        <section className="erp-launch-pane">
          <div className="erp-launch-card">
            <span className="erp-pill">SVCN Campus ERP · {roleLabel}</span>
            <h2>Enter {access[role].title}</h2>
            <p className="erp-launch-desc">
              Sign in to open the workspace. Records are saved in the college database.
            </p>

            <div className="erp-launch-highlights">
              <div>
                <strong>{accessibleGroups.length}</strong>
                <span>Functional Domains</span>
              </div>
              <div>
                <strong>{accessibleCount}</strong>
                <span>ERP Registers</span>
              </div>
              <div>
                <strong>CSV &amp; Print</strong>
                <span>Reports Ready</span>
              </div>
            </div>

            <form className="erp-launch-actions" onSubmit={submit}>
              <label className="erp-field">
                <span className="erp-field-label">Email</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
              </label>
              <label className="erp-field">
                <span className="erp-field-label">Password</span>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              </label>
              {error && <p className="erp-form-error" role="alert">{error}</p>}
              <button type="submit" className="erp-btn erp-btn-primary erp-btn-block">
                Enter {roleLabel} Workspace <FaArrowRight aria-hidden="true" />
              </button>
              <Link className="erp-btn erp-btn-outline erp-btn-block" to="/">
                Return to Public Website
              </Link>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}

export function ErpStaffLayout({ role }) {
  const [entered, setEntered] = useState(() => hasToken(role));

  useEffect(() => {
    const onSignedOut = (event) => event.detail === role && setEntered(false);
    window.addEventListener("svcn-signed-out", onSignedOut);
    return () => window.removeEventListener("svcn-signed-out", onSignedOut);
  }, [role]);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const currentServiceId = useMemo(() => {
    const rootPrefix = access[role].root + "/";
    if (location.pathname.startsWith(rootPrefix)) {
      return location.pathname.slice(rootPrefix.length).split("/")[0];
    }
    return "";
  }, [location.pathname, role]);

  const activeGroup = currentServiceId ? groupForPage(currentServiceId) : "";
  const activePage = currentServiceId ? pages.find((p) => p.id === currentServiceId) : null;

  if (!entered) {
    return (
      <Launch
        role={role}
        onEnter={() => setEntered(true)}
      />
    );
  }

  const accessibleGroups = modules.filter(({ pages: groupPages }) =>
    groupPages.some((page) => available(role, page))
  );

  return (
    <div className="erp-shell">
      {open && <div className="erp-mobile-backdrop" onClick={() => setOpen(false)} />}

      <aside className={`erp-sidebar ${open ? "is-mobile-open" : ""}`} aria-label="ERP navigation">
        <div className="erp-sidebar-head">
          <Link to={access[role].root} className="erp-sidebar-brand" onClick={() => setOpen(false)}>
            <img className="erp-sidebar-logo" src="/img/svcn-official-banner.png" alt="SVCN" />
          </Link>
          <button
            type="button"
            className="erp-sidebar-close"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <FaXmark aria-hidden="true" />
          </button>
        </div>

        <div className="erp-sidebar-role">
          <span className="erp-role-avatar" aria-hidden="true">
            {role === "admin" ? <FaGears /> : <FaBriefcase />}
          </span>
          <div>
            <strong>{access[role].title}</strong>
            <span>{formatRoleLabel(role)} Workspace</span>
          </div>
        </div>

        <nav className="erp-sidebar-nav">
          <Link
            className={`erp-nav-link erp-nav-dashboard ${!currentServiceId ? "is-active" : ""}`}
            to={access[role].root}
            onClick={() => setOpen(false)}
          >
            <span className="erp-nav-ico"><FaChartBar aria-hidden="true" /></span>
            <span>ERP Dashboard</span>
          </Link>

          <div className="erp-nav-section-label">Modules</div>

          {accessibleGroups.map(({ group, pages: groupPages }) => {
            const meta = GROUP_META[group] || { icon: FaGears, tone: "indigo" };
            const GroupIcon = meta.icon;
            const visiblePages = groupPages.filter((page) => available(role, page));
            const isGroupActive = activeGroup === group;
            return (
              <details key={group} className={`erp-nav-group ${isGroupActive ? "is-group-active" : ""}`} open={isGroupActive || accessibleGroups.length <= 2}>
                <summary className="erp-nav-summary">
                  <span className="erp-nav-summary-left">
                    <span className={`erp-nav-ico tone-${meta.tone}`}><GroupIcon aria-hidden="true" /></span>
                    <span>{group}</span>
                  </span>
                  <span className="erp-nav-summary-right">
                    <span className="erp-nav-count">{visiblePages.length}</span>
                    <FaChevronDown className="erp-nav-chevron" aria-hidden="true" />
                  </span>
                </summary>
                <div className="erp-nav-sublist">
                  {visiblePages.map((page) => (
                    <Link
                      className={`erp-nav-sublink ${currentServiceId === page.id ? "is-active" : ""}`}
                      key={page.id}
                      to={access[role].root + "/" + page.id}
                      onClick={() => setOpen(false)}
                    >
                      {page.title}
                    </Link>
                  ))}
                </div>
              </details>
            );
          })}
        </nav>

        <div className="erp-sidebar-foot">
          <button
            type="button"
            className="erp-nav-logout"
            onClick={() => {
              clearToken(role);
              setEntered(false);
            }}
          >
            <FaRightFromBracket aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <div className="erp-main">
        <header className="erp-topbar">
          <div className="erp-topbar-left">
            <button
              type="button"
              className="erp-mobile-menu-btn"
              onClick={() => setOpen(!open)}
              aria-label="Toggle navigation"
            >
              <FaBars aria-hidden="true" />
            </button>
            <div className="erp-topbar-title">
              <strong>{activePage ? activePage.title : access[role].title}</strong>
              <span>
                {activePage ? `${activeGroup} · ${access[role].title}` : "Sree Venkateswara College of Engineering · Nellore"}
              </span>
            </div>
          </div>

          <div className="erp-topbar-actions">
            <span className="erp-topbar-badge">
              <i aria-hidden="true" /> {formatRoleLabel(role)}
            </span>
            <Link className="erp-btn erp-btn-outline erp-btn-sm" to="/">
              <FaGlobe aria-hidden="true" /> Public Website
            </Link>
          </div>
        </header>

        <main className="erp-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function ErpHome({ role }) {
  const [query, setQuery] = useState("");
  const [loaded, , loadError] = useErpData(role);
  const data = loaded ?? {};

  const accessibleGroups = useMemo(() => {
    return modules
      .map((m) => ({
        ...m,
        accessiblePages: m.pages.filter((page) => available(role, page)),
      }))
      .filter((m) => m.accessiblePages.length > 0);
  }, [role]);

  const totalServices = useMemo(
    () => accessibleGroups.reduce((sum, g) => sum + g.accessiblePages.length, 0),
    [accessibleGroups]
  );

  const visibleCountForPage = (page) => visibleRecords(role, page, data[page.source] ?? []).length;

  const kpiCards = useMemo(() => {
    if (role === "admin") {
      const students = (data["student-register"] ?? []).length;
      const faculty = (data["faculty-records"] ?? []).length;
      const paidInvoices = (data.invoices ?? []).filter((r) => r.Status === "Paid").length;
      const totalInvoices = (data.invoices ?? []).length;
      const openApps = (data.applications ?? []).length;
      return [
        { label: "Enrolled Students", value: students, sub: `${openApps} total admission records`, icon: FaUserGraduate, tone: "indigo", to: `${access[role].root}/student-register` },
        { label: "Faculty Members", value: faculty, sub: `${(data.departments ?? []).length} academic departments`, icon: FaChalkboardUser, tone: "coral", to: `${access[role].root}/faculty-records` },
        { label: "Fee Invoices Paid", value: `${paidInvoices}/${totalInvoices}`, sub: `${(data.payments ?? []).length} payment receipts logged`, icon: FaFileInvoiceDollar, tone: "teal", to: `${access[role].root}/invoices` },
        { label: "Active ERP Modules", value: totalServices, sub: `Across ${accessibleGroups.length} campus domains`, icon: FaGears, tone: "plum", to: `${access[role].root}/audit` },
      ];
    }
    if (role === "recruiter") {
      const openJobs = (data.jobs ?? []).filter((r) => r.Status === "Open").length;
      const drives = (data.drives ?? []).length;
      const apps = (data["job-applications"] ?? []).length;
      const interviews = (data["job-applications"] ?? []).filter((r) => ["Shortlisted", "Interview", "Offered"].includes(r.Status)).length;
      return [
        { label: "Open Job Postings", value: openJobs, sub: `${(data.jobs ?? []).length} total postings`, icon: FaBriefcase, tone: "indigo", to: `${access[role].root}/jobs` },
        { label: "Campus Drives", value: drives, sub: "Scheduled & completed", icon: FaCalendarCheck, tone: "coral", to: `${access[role].root}/drives` },
        { label: "Student Applications", value: apps, sub: "Placement pipeline", icon: FaUserGraduate, tone: "teal", to: `${access[role].root}/job-applications` },
        { label: "Shortlisted / Offered", value: interviews, sub: "Active candidates", icon: FaCircleCheck, tone: "plum", to: `${access[role].root}/placement-report` },
      ];
    }
    if (role === "faculty") {
      const classes = visibleRecords(role, pages.find((p) => p.id === "workload"), data.workload ?? []).length;
      const sessions = visibleRecords(role, pages.find((p) => p.id === "attendance-sessions"), data["attendance-sessions"] ?? []).length;
      const marks = visibleRecords(role, pages.find((p) => p.id === "marks"), data.marks ?? []).length;
      const leaves = visibleRecords(role, pages.find((p) => p.id === "faculty-leave"), data["faculty-leave"] ?? []).length;
      return [
        { label: "Assigned Subjects", value: classes, sub: "Current faculty workload", icon: FaChalkboardUser, tone: "indigo", to: `${access[role].root}/workload` },
        { label: "Attendance Sessions", value: sessions, sub: "Recorded class entries", icon: FaCalendarCheck, tone: "teal", to: `${access[role].root}/attendance-sessions` },
        { label: "Marks Entries", value: marks, sub: "Assessment records", icon: FaGraduationCap, tone: "coral", to: `${access[role].root}/marks` },
        { label: "Leave Requests", value: leaves, sub: "Academic & casual leave", icon: FaClockRotateLeft, tone: "plum", to: `${access[role].root}/faculty-leave` },
      ];
    }
    // student & parent
    const invCount = visibleRecords(role, pages.find((p) => p.id === "invoices"), data.invoices ?? []).length;
    const examCount = visibleRecords(role, pages.find((p) => p.id === "exam-schedule"), data["exam-schedule"] ?? []).length;
    const resCount = visibleRecords(role, pages.find((p) => p.id === "results"), data.marks ?? []).length;
    return [
      { label: "Available Services", value: totalServices, sub: `Across ${accessibleGroups.length} ERP domains`, icon: FaGears, tone: "indigo", to: `${access[role].root}/exam-schedule` },
      { label: "Exam Schedules", value: examCount, sub: "Hall tickets & timetables", icon: FaGraduationCap, tone: "coral", to: `${access[role].root}/exam-schedule` },
      { label: "Published Results", value: resCount, sub: "Verified assessment marks", icon: FaCircleCheck, tone: "teal", to: `${access[role].root}/results` },
      { label: "Fee Invoices", value: invCount, sub: "Billing & payment receipts", icon: FaFileInvoiceDollar, tone: "plum", to: `${access[role].root}/invoices` },
    ];
  }, [role, data, totalServices, accessibleGroups.length]);

  const chartBars = useMemo(() => {
    const items = accessibleGroups.map((g) => {
      const total = g.accessiblePages.reduce((sum, p) => {
        if (p.id !== p.source) return sum;
        return sum + visibleCountForPage(p);
      }, 0);
      return {
        group: g.group,
        count: total,
        firstPage: g.accessiblePages[0],
        tone: (GROUP_META[g.group] || { tone: "indigo" }).tone,
      };
    });
    const maxVal = Math.max(1, ...items.map((i) => i.count));
    return items.slice(0, 6).map((item) => ({
      ...item,
      pct: Math.max(8, Math.round((item.count / maxVal) * 100)),
    }));
  }, [accessibleGroups, data, role]);

  const recentActivity = (data.activity ?? []).slice(0, 4);
  const publishedNotices = (data.notifications ?? []).filter((n) => n.Status === "Published").slice(0, 3);

  const trimmed = query.trim().toLowerCase();
  const filteredGroups = accessibleGroups
    .map((g) => ({
      ...g,
      visible: g.accessiblePages.filter((page) =>
        (g.group + " " + page.title).toLowerCase().includes(trimmed)
      ),
    }))
    .filter((g) => g.visible.length > 0);

  return (
    <div className="erp-page erp">
      {role === "admin" && <p><Link to="/erp-admin/manage">Manage students, faculty, parent requests &amp; timetable →</Link><br /><Link to="/erp-admin/payment-verification">Payment verification &amp; UPI settings →</Link></p>}
      {/* Hero Banner */}
      <section className="erp-hero-banner">
        <div className="erp-hero-copy">
          <span className="erp-hero-eyebrow">
            <FaBuildingColumns aria-hidden="true" /> Sree Venkateswara College of Engineering · {formatRoleLabel(role)} ERP
          </span>
          <h1>{access[role].title}</h1>
          <p>
            Manage campus operations, records, and reports in one unified interface connected to the college database.
          </p>
        </div>
        <div className="erp-hero-search-wrap">
          <label className="erp-search-field">
            <span className="erp-sr-only">Find a service</span>
            <FaMagnifyingGlass className="erp-search-ico" aria-hidden="true" />
            <input
              type="search"
              placeholder="Find a service (e.g. Attendance, Fees, Exams, Hostel)..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="erp-search-clear"
                onClick={() => setQuery("")}
                aria-label="Clear search"
              >
                <FaXmark aria-hidden="true" />
              </button>
            )}
          </label>
        </div>
      </section>

      {/* Error banner */}
      {loadError && <p className="erp-form-error" role="alert">{loadError}</p>}

      {/* KPI Cards */}
      <section className="erp-kpi-grid" aria-label="ERP summary statistics">
        {kpiCards.map((card) => {
          const KpiIcon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="erp-kpi-card">
              <div className="erp-kpi-top">
                <span className={`erp-kpi-ico tone-${card.tone}`}>
                  <KpiIcon aria-hidden="true" />
                </span>
                <FaArrowRight className="erp-kpi-arrow" aria-hidden="true" />
              </div>
              <strong className="erp-kpi-value">{card.value}</strong>
              <span className="erp-kpi-label">{card.label}</span>
              <small className="erp-kpi-sub">{card.sub}</small>
            </Link>
          );
        })}
      </section>

      {/* Analytics + Recent Activity & Notifications */}
      {!trimmed && (
        <section className="erp-insights-grid" aria-label="ERP analytics and updates">
          <div className="erp-card erp-chart-card">
            <div className="erp-card-head">
              <div>
                <span className="erp-card-eyebrow">Live Overview</span>
                <h2>Records by Functional Domain</h2>
              </div>
              <span className="erp-badge-soft">{accessibleGroups.length} domains</span>
            </div>
            <div className="erp-bar-chart">
              {chartBars.map((bar) => (
                <Link
                  key={bar.group}
                  to={`${access[role].root}/${bar.firstPage.id}`}
                  className="erp-bar-row"
                >
                  <div className="erp-bar-meta">
                    <span>{bar.group}</span>
                    <strong>{bar.count}</strong>
                  </div>
                  <div className="erp-bar-track">
                    <span className={`erp-bar-fill erp-bar-${bar.tone}`} style={{ width: `${bar.pct}%` }} />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="erp-card erp-feed-card">
            <div className="erp-card-head">
              <div>
                <span className="erp-card-eyebrow">Campus Pulse</span>
                <h2>Notifications &amp; Recent Activity</h2>
              </div>
              <span className="erp-kpi-ico-sm tone-coral"><FaBell aria-hidden="true" /></span>
            </div>

            {publishedNotices.length > 0 && (
              <div className="erp-notice-stack">
                {publishedNotices.map((notice) => (
                  <div key={notice.id} className="erp-notice-item">
                    <div className="erp-notice-top">
                      <span className="erp-pill-xs">{notice.Audience || "All"}</span>
                      <time>{notice.Date}</time>
                    </div>
                    <strong>{notice.Title}</strong>
                    <p>{notice.Message}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="erp-activity-block">
              <h3><FaClockRotateLeft aria-hidden="true" /> Recent Activity</h3>
              <ul className="erp-activity-list">
                {recentActivity.map((item) => (
                  <li key={item.id}>
                    <span className="erp-activity-dot" aria-hidden="true" />
                    <div>
                      <strong>{item.Action}</strong>
                      <span>{item.Page} · {item.Time}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Module Directory Grid */}
      <section className="erp-directory-section" aria-label="ERP service directory">
        <div className="erp-section-head">
          <div>
            <span className="erp-card-eyebrow">Quick Access</span>
            <h2>All ERP Modules &amp; Registers</h2>
          </div>
          <span className="erp-muted">
            {trimmed ? `Filtering by "${query}"` : `${totalServices} services ready`}
          </span>
        </div>

        {filteredGroups.length > 0 ? (
          <div className="erp-grid">
            {filteredGroups.map(({ group, visible }) => {
              const meta = GROUP_META[group] || { icon: FaGears, tone: "indigo", desc: "" };
              const GroupIcon = meta.icon;
              return (
                <section className="erp-card erp-module-card" key={group}>
                  <div className="erp-module-head">
                    <span className={`erp-module-ico tone-${meta.tone}`}>
                      <GroupIcon aria-hidden="true" />
                    </span>
                    <div>
                      <h3>{group}</h3>
                      {meta.desc && <p>{meta.desc}</p>}
                    </div>
                  </div>
                  <ul className="erp-links">
                    {visible.map((page) => (
                      <li key={page.id}>
                        <Link to={access[role].root + "/" + page.id}>
                          <span>{page.title}</span>
                          <span className="erp-link-right">
                            {role === "admin" && (
                              <span className="erp-count-pill">{(data[page.source] ?? []).length}</span>
                            )}
                            <FaArrowRight className="erp-link-arrow" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="erp-empty-state erp-card">
            <FaMagnifyingGlass aria-hidden="true" />
            <h3>No ERP services match your search</h3>
            <p>Try searching for Admissions, Faculty, Attendance, Fees, Examinations, Placement, Library, or Hostel.</p>
            <button type="button" className="erp-btn erp-btn-outline erp-btn-sm" onClick={() => setQuery("")}>
              Reset search
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function Dialog({ title, subtitle, close, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      className="erp-dialog"
      ref={dialog}
      onCancel={close}
      onClick={(event) => {
        if (event.target === dialog.current) close();
      }}
      aria-labelledby="erp-dialog-title"
    >
      <div className="erp-dialog-inner">
        <div className="erp-dialog-head">
          <div>
            {subtitle && <span className="erp-card-eyebrow">{subtitle}</span>}
            <h2 id="erp-dialog-title">{title}</h2>
          </div>
          <button type="button" className="erp-icon-close" onClick={close} aria-label="Close dialog">
            <FaXmark aria-hidden="true" />
          </button>
        </div>
        <div className="erp-dialog-body">{children}</div>
      </div>
    </dialog>
  );
}

function Field({ field, value }) {
  const { label, type, required } = field;
  if (type.includes(",")) {
    return (
      <label className="erp-field">
        <span className="erp-field-label">
          {label} {required && <em aria-hidden="true">*</em>}
        </span>
        <select name={label} required={required} defaultValue={value ?? ""}>
          <option value="">Select {label.toLowerCase()}</option>
          {type.split(",").map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
    );
  }
  if (type === "check") {
    return (
      <label className="erp-field erp-field-full erp-checkbox-field">
        <input name={label} type="checkbox" required={required} defaultChecked={value === "Agreed"} />
        <span>I declare that the information provided is accurate.</span>
      </label>
    );
  }
  if (type === "long") {
    return (
      <label className="erp-field erp-field-full">
        <span className="erp-field-label">
          {label} {required && <em aria-hidden="true">*</em>}
        </span>
        <textarea name={label} required={required} defaultValue={value} rows="3" placeholder={`Enter ${label.toLowerCase()}...`} />
      </label>
    );
  }
  if (type === "file") {
    return (
      <label className="erp-field erp-field-full">
        <span className="erp-field-label">
          {label}
          {value ? ` (current: ${value})` : ""} {required && !value && <em aria-hidden="true">*</em>}
        </span>
        <input
          name={label}
          type="file"
          className="erp-file-input"
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          required={required && !value}
        />
      </label>
    );
  }
  const numeric = ["money", "score", "number"].includes(type);
  return (
    <label className="erp-field">
      <span className="erp-field-label">
        {label} {required && <em aria-hidden="true">*</em>}
      </span>
      <input
        name={label}
        type={numeric ? "number" : type}
        required={required}
        defaultValue={value}
        min={numeric ? 0 : undefined}
        max={type === "score" ? 5 : undefined}
        step={type === "money" ? "0.01" : undefined}
        maxLength={type === "text" ? 160 : undefined}
        placeholder={type === "text" || type === "email" || type === "tel" || type === "url" ? `Enter ${label.toLowerCase()}` : undefined}
      />
    </label>
  );
}

const printable = {
  "exam-schedule": "Hall Ticket",
  invoices: "Fee Invoice",
  payments: "Payment Receipt",
  payroll: "Payslip",
  results: "Marksheet",
  "hostel-fees": "Hostel Fee Statement",
};

function RecordForm({ page, row, role, edit, save }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const values = {};
    try {
      setBusy(true);
      for (const { label, type } of page.fields) {
        const input = form.get(label);
        if (type === "file") {
          if (input && typeof input === "object" && input.size > 0) {
            const uploaded = await uploadFile(role, input, { category: "document" });
            values[label] = `${uploaded.originalName} (${uploaded.fileId})`;
          } else {
            values[label] = row?.[label] || "";
          }
        } else if (type === "check") {
          values[label] = input ? "Agreed" : "";
        } else {
          values[label] = String(input ?? "").trim();
        }
      }
    } catch (err) {
      setError(err.message || "File upload failed.");
      setBusy(false);
      return;
    }
    const missing = page.fields.find(({ label, required }) => required && !values[label]);
    const pairs = [
      ["From date", "To date"],
      ["Start time", "End time"],
      ["Check in", "Check out"],
      ["Departure", "Expected return"],
      ["Issue date", "Due date"],
    ];
    const reversed = pairs.find(([start, end]) => values[start] && values[end] && values[end] < values[start]);
    if (missing) { setBusy(false); return setError(`Enter ${missing.label.toLowerCase()}.`); }
    if (reversed) { setBusy(false); return setError(`${reversed[1]} must follow ${reversed[0].toLowerCase()}.`); }
    if (
      values["Maximum marks"] !== undefined &&
      (+values["Maximum marks"] <= 0 || +values["Marks obtained"] > +values["Maximum marks"])
    ) {
      setBusy(false);
      return setError("Maximum marks must be positive and marks obtained cannot exceed it.");
    }
    if (page.states.length) values.Status = form.get("Status") || (edit ? row?.Status : "") || page.states[0];
    if (role === "student") {
      if ("Student" in values) values.Student = studentName;
      if (page.id === "applications") values["Full name"] = studentName;
    }
    if (role === "faculty" && "Faculty name" in values) values["Faculty name"] = facultyName;
    const errMsg = await save(values, edit ? row.id : null);
    setBusy(false);
    if (errMsg) setError(errMsg);
  }

  const ownerField =
    role === "student" ? ["Student", "Full name"] : role === "faculty" ? ["Faculty name"] : [];

  return (
    <form className="erp-form" onSubmit={submit}>
      <div className="erp-form-grid">
        {page.fields.map((field) =>
          ownerField.includes(field.label) ? (
            <div key={field.label} className="erp-field erp-field-readonly">
              <span className="erp-field-label">{field.label}</span>
              <div className="erp-readonly-value">{role === "student" ? studentName : facultyName}</div>
            </div>
          ) : (
            <Field key={field.label} field={field} value={row?.[field.label]} />
          )
        )}
        {page.states.length > 0 && (role === "admin" || role === "recruiter" || writable(role, page)) && (
          <label className="erp-field">
            <span className="erp-field-label">Status</span>
            <select name="Status" defaultValue={row?.Status ?? page.states[0]}>
              {page.states.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      {error && (
        <p className="erp-form-error" role="alert">
          {error}
        </p>
      )}
      <div className="erp-form-actions">
        <button className="erp-btn erp-btn-primary" type="submit" disabled={busy}>
          {busy ? "Saving..." : edit ? "Save changes" : page.addLabel}
        </button>
      </div>
    </form>
  );
}

function visibleRecords(role, page, rows) {
  if (role === "admin" || role === "recruiter") return rows;
  return rows.filter((row) => {
    if (page.id === "jobs") return row.Status === "Open";
    if (page.id === "results" && row.Status !== "Published") return false;
    if (page.id === "book-issues") return row.Borrower === studentName;
    if (page.id === "hostel-notices") return row.Status === "Published";
    if (page.id === "hostel-rules") return row.Status === "Active";
    if (page.id === "exam-schedule" && role !== "faculty") return row.Status !== "Draft";
    if ((role === "student" || role === "parent") && row.Student) return row.Student === studentName;
    if (role === "student" && page.id === "applications") return row["Full name"] === studentName;
    if (role === "faculty" && row["Faculty name"]) return row["Faculty name"] === facultyName;
    return true;
  });
}

function Register({ page, role }) {
  const [loaded, setData, loadError] = useErpData(role);
  const data = loaded ?? {};
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState({ key: "", descending: false });
  const [index, setIndex] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState("");

  const source = pages.find((item) => item.id === page.source) ?? page;
  const groupName = groupForPage(page.id);
  const meta = GROUP_META[groupName] || { icon: FaGears, tone: "indigo" };
  const GroupIcon = meta.icon;

  const canEdit = writable(role, page);
  const canAdd =
    (canEdit && !(role === "recruiter" && page.id === "job-applications")) ||
    access[role].create?.includes(page.id);

  const columns = [...source.fields.map((f) => f.label), ...(source.states.length ? ["Status"] : [])];
  const tableColumns =
    columns.length > 6
      ? [...columns.slice(0, 5), ...(source.states.length ? ["Status"] : [])]
      : columns;

  const rows = visibleRecords(role, page, data[page.source] ?? []);
  const filtered = rows.filter(
    (row) =>
      (!status || row.Status === status) &&
      columns.some((key) => String(row[key] ?? "").toLowerCase().includes(query.trim().toLowerCase()))
  );

  if (sort.key) {
    filtered.sort(
      (a, b) =>
        String(a[sort.key] ?? "").localeCompare(String(b[sort.key] ?? ""), undefined, { numeric: true }) *
        (sort.descending ? -1 : 1)
    );
  }

  const count = Math.max(1, Math.ceil(filtered.length / pageSize));
  const activeIndex = Math.min(index, count - 1);
  const visibleSlice = filtered.slice(activeIndex * pageSize, (activeIndex + 1) * pageSize);

  async function commit(action, path, method, values) {
    try {
      setData(await api(`/erp/${path}`, { role, method, body: values && { values } }));
      setDialog(null);
      setMessage(action + ".");
      return null;
    } catch (error) {
      return error.message;
    }
  }

  function save(values, id, target = page) {
    return id
      ? commit("Record updated", `${target.id}/${encodeURIComponent(id)}`, "PUT", values)
      : commit("Record added", target.id, "POST", values);
  }

  const isReport = page.source !== page.id;

  return (
    <div className="erp-page erp">
      {/* Breadcrumb */}
      <nav className="erp-breadcrumb" aria-label="Breadcrumb">
        <Link to={access[role].root} className="erp-back-link">
          <FaArrowLeft aria-hidden="true" /> {access[role].title}
        </Link>
        <span aria-hidden="true">/</span>
        <span>{groupName}</span>
        <span aria-hidden="true">/</span>
        <strong>{page.title}</strong>
      </nav>

      {/* Header Card */}
      <header className="erp-page-header erp-card">
        <div className="erp-page-header-left">
          <span className={`erp-module-ico tone-${meta.tone}`}>
            <GroupIcon aria-hidden="true" />
          </span>
          <div>
            <span className="erp-card-eyebrow">{groupName} {isReport ? "· Report" : "· Register"}</span>
            <h1>{page.title}</h1>
            <p className="erp-muted">
              {loadError || (loaded ? "Saved in database" : "Loading...")} · <strong>{rows.length}</strong> {rows.length === 1 ? "record" : "records"}
              {status ? ` · Filtered by "${status}"` : ""}
            </p>
          </div>
        </div>
        <div className="erp-page-header-actions">
          {canAdd && (
            <button
              type="button"
              className="erp-btn erp-btn-primary"
              onClick={() => setDialog({ kind: "add" })}
            >
              <FaPlus aria-hidden="true" /> {page.addLabel}
            </button>
          )}
        </div>
      </header>

      {/* Live status feedback toast */}
      {message && (
        <div className="erp-toast" role="status" aria-live="polite">
          <FaCircleCheck aria-hidden="true" />
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")} aria-label="Dismiss notification">
            <FaXmark aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Status Summary Cards (shown on all pages with statuses for instant visual triage) */}
      {source.states.length > 0 && (
        <section className="erp-summary-grid erp-summary" aria-label="Status summary">
          <button
            type="button"
            className={`erp-stat-card ${status === "" ? "is-selected" : ""}`}
            aria-pressed={status === ""}
            onClick={() => {
              setStatus("");
              setIndex(0);
            }}
          >
            <span className="erp-stat-dot is-neutral" />
            <strong>{rows.length}</strong>
            <span>All Records</span>
          </button>
          {source.states.map((value) => {
            const cnt = rows.filter((row) => row.Status === value).length;
            const pct = rows.length ? Math.round((cnt / rows.length) * 100) : 0;
            const tone = statusTone(value);
            return (
              <button
                key={value}
                type="button"
                className={`erp-stat-card ${status === value ? "is-selected" : ""}`}
                aria-pressed={status === value}
                onClick={() => {
                  setStatus(status === value ? "" : value);
                  setIndex(0);
                }}
              >
                <span className={`erp-stat-dot ${tone}`} />
                <strong>{cnt}</strong>
                <span>{value}</span>
                {isReport && <small className="erp-stat-pct">{pct}%</small>}
              </button>
            );
          })}
        </section>
      )}

      {/* Report visual distribution bar */}
      {isReport && source.states.length > 0 && rows.length > 0 && (
        <section className="erp-card erp-report-strip" aria-label="Status distribution">
          <div className="erp-report-strip-head">
            <strong>Status Breakdown</strong>
            <span>{rows.length} total records analysed</span>
          </div>
          <div className="erp-segmented-bar">
            {source.states.map((value) => {
              const cnt = rows.filter((row) => row.Status === value).length;
              if (!cnt) return null;
              const pct = (cnt / rows.length) * 100;
              return (
                <span
                  key={value}
                  className={`erp-segment ${statusTone(value)}`}
                  style={{ width: `${pct}%` }}
                  title={`${value}: ${cnt} (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* Main Data Table Card */}
      <section className="erp-card erp-table-card">
        <div className="erp-toolbar">
          <label className="erp-field erp-toolbar-search">
            <span className="erp-field-label">Search</span>
            <div className="erp-input-icon-wrap">
              <FaMagnifyingGlass className="erp-input-ico" aria-hidden="true" />
              <input
                type="search"
                placeholder={`Search ${page.title.toLowerCase()}...`}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setIndex(0);
                }}
              />
            </div>
          </label>

          {source.states.length > 0 && (
            <label className="erp-field erp-toolbar-select">
              <span className="erp-field-label">Status</span>
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setIndex(0);
                }}
              >
                <option value="">All statuses</option>
                {source.states.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </label>
          )}

          <div className="erp-toolbar-actions">
            {(query || status) && (
              <button
                type="button"
                className="erp-btn erp-btn-ghost"
                onClick={() => {
                  setQuery("");
                  setStatus("");
                  setIndex(0);
                }}
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              className="erp-btn erp-btn-outline"
              disabled={!filtered.length}
              onClick={() => downloadCsv(page.id, columns, filtered)}
            >
              <FaDownload aria-hidden="true" /> Export CSV
            </button>
          </div>
        </div>

        <div className="erp-table-wrap">
          <table className="erp-table">
            <thead>
              <tr>
                {tableColumns.map((key) => (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={
                      sort.key === key ? (sort.descending ? "descending" : "ascending") : undefined
                    }
                  >
                    <button
                      type="button"
                      className={`erp-sort ${sort.key === key ? "is-sorted" : ""}`}
                      onClick={() => {
                        setSort({ key, descending: sort.key === key && !sort.descending });
                        setIndex(0);
                      }}
                    >
                      <span>{key}</span>
                      <span className="erp-sort-mark" aria-hidden="true">
                        {sort.key === key ? (sort.descending ? "↓" : "↑") : "↕"}
                      </span>
                    </button>
                  </th>
                ))}
                <th scope="col" className="erp-col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleSlice.map((row) => (
                <tr key={row.id}>
                  {tableColumns.map((key) => (
                    <td key={key}>
                      {key === "Status" && row[key] ? (
                        <span className={`erp-status-badge ${statusTone(row[key])}`}>
                          <i aria-hidden="true" />
                          {row[key]}
                        </span>
                      ) : (
                        row[key] || "—"
                      )}
                    </td>
                  ))}
                  <td className="erp-col-actions">
                    <div className="erp-row-actions">
                      <button
                        type="button"
                        className="erp-btn erp-btn-soft erp-btn-sm"
                        onClick={() => setDialog({ kind: "view", row })}
                      >
                        <FaEye aria-hidden="true" /> View
                      </button>
                      {canEdit && (
                        <button
                          type="button"
                          className="erp-btn erp-btn-ghost erp-btn-sm"
                          onClick={() => setDialog({ kind: "edit", row })}
                        >
                          <FaPenToSquare aria-hidden="true" /> Edit
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={tableColumns.length + 1} className="erp-table-empty">
                    No records found matching the current criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="erp-table-footer">
          <span className="erp-muted">
            {filtered.length
              ? `Showing ${activeIndex * pageSize + 1}–${Math.min((activeIndex + 1) * pageSize, filtered.length)} of ${filtered.length} records`
              : "0 records"}
          </span>
          {count > 1 && (
            <div className="erp-pager">
              <button
                type="button"
                className="erp-btn erp-btn-ghost erp-btn-sm"
                disabled={!activeIndex}
                onClick={() => setIndex(activeIndex - 1)}
              >
                Previous
              </button>
              <span className="erp-pager-page">
                Page {activeIndex + 1} of {count}
              </span>
              <button
                type="button"
                className="erp-btn erp-btn-ghost erp-btn-sm"
                disabled={activeIndex + 1 === count}
                onClick={() => setIndex(activeIndex + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Modals: View / Add / Edit / Apply / Delete */}
      {dialog && (
        <Dialog
          subtitle={groupName + " · " + page.title}
          title={
            dialog.kind === "view"
              ? printable[page.id] || "Record details"
              : dialog.kind === "edit"
              ? "Edit record"
              : dialog.kind === "apply"
              ? "Apply for this job"
              : dialog.kind === "delete"
              ? "Delete record"
              : page.addLabel
          }
          close={() => setDialog(null)}
        >
          {dialog.kind === "view" ? (
            <>
              <div className="erp-document">
                {printable[page.id] && (
                  <header className="erp-doc-letterhead">
                    <img src="/img/svcn-official-banner.png" alt="Sree Venkateswara College of Engineering" />
                    <div>
                      <h3>{printable[page.id]}</h3>
                      <p>Sree Venkateswara College of Engineering, Nellore · Official Sample Document</p>
                      {page.id === "exam-schedule" && role === "student" && (
                        <p className="erp-doc-candidate">Candidate: <strong>{studentName}</strong></p>
                      )}
                    </div>
                  </header>
                )}
                <dl className="erp-record">
                  {columns.map((key) => (
                    <div key={key} className="erp-record-item">
                      <dt>{key}</dt>
                      <dd>
                        {key === "Status" && dialog.row[key] ? (
                          <span className={`erp-status-badge ${statusTone(dialog.row[key])}`}>
                            <i aria-hidden="true" />
                            {dialog.row[key]}
                          </span>
                        ) : (
                          dialog.row[key] || "—"
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="erp-dialog-actions">
                <button
                  type="button"
                  className="erp-btn erp-btn-outline erp-btn-sm"
                  onClick={() => downloadCsv(page.id + "-record", columns, [dialog.row])}
                >
                  <FaDownload aria-hidden="true" /> Download record
                </button>
                {printable[page.id] && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-primary erp-btn-sm"
                    onClick={() => window.print()}
                  >
                    <FaPrint aria-hidden="true" /> Print {printable[page.id]}
                  </button>
                )}
                {page.id === "jobs" && role === "student" && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-primary erp-btn-sm"
                    onClick={() => setDialog({ kind: "apply", row: dialog.row })}
                  >
                    Apply for this job
                  </button>
                )}
                {role === "admin" && canEdit && (
                  <button
                    type="button"
                    className="erp-btn erp-btn-danger erp-btn-sm"
                    onClick={() => setDialog({ ...dialog, kind: "delete" })}
                  >
                    <FaTrashCan aria-hidden="true" /> Delete record
                  </button>
                )}
              </div>
            </>
          ) : dialog.kind === "apply" ? (
            <RecordForm
              page={pages.find((item) => item.id === "job-applications")}
              row={dialog.row}
              role={role}
              save={(values) => save(values, null, pages.find((item) => item.id === "job-applications"))}
            />
          ) : dialog.kind === "delete" ? (
            <div className="erp-delete-confirm">
              <p>Are you sure you want to delete this record?</p>
              <div className="erp-dialog-actions">
                <button
                  type="button"
                  className="erp-btn erp-btn-ghost"
                  onClick={() => setDialog(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="erp-btn erp-btn-danger"
                  onClick={async () => {
                    const err = await commit("Record deleted", `${page.id}/${encodeURIComponent(dialog.row.id)}`, "DELETE");
                    if (err) {
                      setDialog(null);
                      setMessage(err);
                    }
                  }}
                >
                  <FaTrashCan aria-hidden="true" /> Confirm deletion
                </button>
              </div>
            </div>
          ) : (
            <RecordForm page={page} row={dialog.row} role={role} edit={dialog.kind === "edit"} save={save} />
          )}
        </Dialog>
      )}
    </div>
  );
}

export function ErpPage({ role }) {
  const { service } = useParams();
  const page = pages.find((item) => item.id === service && available(role, item));
  return page ? (
    <Register key={role + "/" + page.id} page={page} role={role} />
  ) : (
    <Navigate to={access[role].root} replace />
  );
}
