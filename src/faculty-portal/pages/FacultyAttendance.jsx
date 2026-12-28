import { useEffect, useRef, useState } from "react";
import { useFacultyPortal } from "../context/FacultyPortalContext";
import { useClasses } from "../useClasses";

const STATUS_OPTIONS = ["Present", "Absent", "On Duty", "Approved Leave"];
const PERIODS = [
  "Period 1 (08:30 AM)",
  "Period 2 (09:30 AM)",
  "Period 3 (10:50 AM)",
  "Period 4 (11:50 AM)",
  "Period 5 (01:40 PM)",
  "Period 6 (02:40 PM)",
];

function getSessionKey(dept, sem, section, subject, date, period) {
  return `${dept}|${sem}|${section}|${subject}|${date}|${period}`;
}

export default function FacultyAttendance() {
  const { faculty, students, attendanceSessions: savedSessions, saveAttendance } = useFacultyPortal();

  const [department, setDepartment] = useState(faculty.department);
  const [semester, setSemester] = useState("5th Semester");
  const [section, setSection] = useState("Section A");
  const classes = useClasses();
  const [picked, setSubject] = useState("");
  const subject = picked || classes[0]?.code || "";
  const [date, setDate] = useState("2026-12-17");
  const [period, setPeriod] = useState(PERIODS[0]);
  const [classStatus, setClassStatus] = useState("Conducted");
  const [correctionReason, setCorrectionReason] = useState("");

  const currentKey = getSessionKey(department, semester, section, subject, date, period);
  const existingSession = savedSessions[currentKey] || null;

  const [records, setRecords] = useState(() =>
    Object.fromEntries(students.map((s) => [s.usn, "Present"]))
  );
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const formRef = useRef(null);
  const openRequest = useRef(null); // session key waiting to be opened for editing

  useEffect(() => {
    if (existingSession) {
      setRecords(existingSession.records || {});
      setClassStatus(existingSession.classStatus || "Conducted");
      setIsEditing(existingSession.submissionStatus === "Draft" || openRequest.current === currentKey);
      openRequest.current = null;
    } else {
      setRecords(Object.fromEntries(students.map((s) => [s.usn, "Present"])));
      setClassStatus("Conducted");
      setIsEditing(true);
    }
  }, [currentKey, existingSession, students]);

  // Clear messages only when another period is opened, not after saving.
  useEffect(() => {
    setCorrectionReason("");
    setMessage("");
    setError("");
  }, [currentKey]);

  const openSession = (item) => {
    // Already on screen: the effect will not run again, so switch to edit mode here.
    if (item.key === currentKey) setIsEditing(true);
    else openRequest.current = item.key;
    setDepartment(item.department);
    setSemester(item.semester);
    setSection(item.section);
    setSubject(item.subject);
    setDate(item.date);
    setPeriod(item.period);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submit = (submissionStatus) =>
    saveAttendance({
      department, semester, section, subject, date, period,
      classStatus, submissionStatus, records, correctionReason,
    });

  const handleSave = async (submissionStatus) => {
    setError("");
    if (classStatus === "Conducted" && students.some((s) => !records[s.usn])) {
      setError("Please mark an attendance status for every student.");
      return;
    }
    if (!(await submit(submissionStatus))) return;
    setIsEditing(submissionStatus === "Draft");
    setMessage(`${submissionStatus} saved for ${subject} · ${period} (${classStatus}).`);
  };

  const handleSaveEdit = async () => {
    setError("");
    if (!correctionReason.trim()) {
      setError("A correction reason is required when editing previously saved attendance.");
      return;
    }
    if (!(await submit("Final"))) return;
    setIsEditing(false);
    setCorrectionReason("");
    setMessage("Attendance updated and recorded in the audit history.");
  };

  const counts = STATUS_OPTIONS.reduce((acc, st) => {
    acc[st] = classStatus === "Conducted" ? students.filter((s) => records[s.usn] === st).length : 0;
    return acc;
  }, {});

  const historyList = Object.values(savedSessions).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div>
          <h1>Period-Wise Attendance Management</h1>
          <p>Draft, Final Submit, Cancelled/No Class, Audit Trail &amp; Parent Portal Sync.</p>
        </div>
        {isEditing && classStatus === "Conducted" && (
          <button
            type="button"
            className="fp-btn fp-btn-ghost"
            onClick={() => setRecords(Object.fromEntries(students.map((s) => [s.usn, "Present"])))}
          >
            Mark All Present
          </button>
        )}
      </div>

      <div className="fp-stats-grid">
        <div className="fp-stat-card"><div><span>Total Students</span><strong>{students.length}</strong></div></div>
        <div className="fp-stat-card"><div><span>Present</span><strong>{counts.Present}</strong></div></div>
        <div className="fp-stat-card"><div><span>Absent</span><strong>{counts.Absent}</strong></div></div>
        <div className="fp-stat-card"><div><span>Class Status</span><strong>{classStatus}</strong></div></div>
      </div>

      <section className="fp-card" ref={formRef} style={{ scrollMarginTop: 100 }}>
        <div className="fp-tabs fp-filter-bar">
          <select className="fp-select-sm" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option>{faculty.department}</option>
          </select>
          <select className="fp-select-sm" value={semester} onChange={(e) => setSemester(e.target.value)}>
            <option>5th Semester</option>
            <option>7th Semester</option>
          </select>
          <select className="fp-select-sm" value={section} onChange={(e) => setSection(e.target.value)}>
            <option>Section A</option>
            <option>Section B</option>
          </select>
          <select className="fp-select-sm" value={subject} onChange={(e) => setSubject(e.target.value)}>
            {classes.map((c) => (
              <option key={c.key} value={c.code}>{c.code} · {c.subject}</option>
            ))}
          </select>
          <input type="date" className="fp-select-sm" value={date} onChange={(e) => setDate(e.target.value)} />
          <select className="fp-select-sm" value={period} onChange={(e) => setPeriod(e.target.value)}>
            {PERIODS.map((p) => <option key={p}>{p}</option>)}
          </select>
          <select
            className="fp-select-sm"
            disabled={!isEditing}
            value={classStatus}
            onChange={(e) => setClassStatus(e.target.value)}
          >
            <option value="Conducted">Conducted</option>
            <option value="Cancelled">Cancelled</option>
            <option value="No Class">No Class</option>
          </select>
        </div>

        {existingSession && (
          <p className="fp-muted">
            Status: <strong>{existingSession.submissionStatus}</strong> · Marked by <strong>{existingSession.markedBy}</strong> · Last Modified: <strong>{existingSession.lastModified}</strong>
          </p>
        )}

        {error && <div className="fp-alert-error">{error}</div>}
        {message && <div className="fp-alert-success">{message}</div>}

        {classStatus === "Conducted" ? (
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>USN</th><th>Student Name</th><th>Status</th></tr></thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.usn}>
                    <td><code>{s.usn}</code></td>
                    <td><strong>{s.name}</strong></td>
                    <td>
                      <div className="fp-tabs">
                        {STATUS_OPTIONS.map((st) => (
                          <button
                            key={st}
                            type="button"
                            disabled={!isEditing}
                            className={`fp-tab ${records[s.usn] === st ? "is-active" : ""}`}
                            onClick={() => setRecords((prev) => ({ ...prev, [s.usn]: st }))}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="fp-alert-success">
            This period is marked as <strong>{classStatus}</strong>. It will not affect student attendance percentage calculations.
          </div>
        )}

        {existingSession?.submissionStatus === "Final" && isEditing && (
          <div className="fp-field">
            <label htmlFor="fp-corr-reason">Correction Reason (Required)</label>
            <input
              id="fp-corr-reason"
              value={correctionReason}
              onChange={(e) => setCorrectionReason(e.target.value)}
              placeholder="Explain why this saved attendance record is being modified..."
            />
          </div>
        )}

        <div className="fp-actions-row">
          {(!existingSession || existingSession.submissionStatus === "Draft") && (
            <>
              <button type="button" className="fp-btn fp-btn-ghost" onClick={() => handleSave("Draft")}>
                Save as Draft
              </button>
              <button type="button" className="fp-btn fp-btn-primary" onClick={() => handleSave("Final")}>
                Final Submit
              </button>
            </>
          )}
          {existingSession?.submissionStatus === "Final" && !isEditing && (
            <button type="button" className="fp-btn fp-btn-primary" onClick={() => setIsEditing(true)}>
              Edit Attendance
            </button>
          )}
          {existingSession?.submissionStatus === "Final" && isEditing && (
            <>
              <button type="button" className="fp-btn fp-btn-primary" onClick={handleSaveEdit}>
                Save Changes
              </button>
              <button type="button" className="fp-btn fp-btn-ghost" onClick={() => { setIsEditing(false); setCorrectionReason(""); }}>
                Cancel
              </button>
            </>
          )}
        </div>
      </section>

      {existingSession?.editHistory?.length > 0 && (
        <section className="fp-card">
          <h3>Audit History</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Time</th><th>Action</th><th>Student</th><th>Change</th><th>By</th><th>Reason</th></tr></thead>
              <tbody>
                {existingSession.editHistory.map((h, i) => (
                  <tr key={i}>
                    <td>{h.timestamp}</td>
                    <td><strong>{h.action}</strong></td>
                    <td>{h.name ? `${h.name} (${h.usn})` : "All students"}</td>
                    <td>{h.previousStatus} → {h.updatedStatus}</td>
                    <td>{h.facultyName}</td>
                    <td>{h.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="fp-card">
        <h3>Saved Period Sessions ({historyList.length})</h3>
        {historyList.length === 0 ? (
          <p className="fp-muted">No sessions saved yet.</p>
        ) : (
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Subject</th><th>Date</th><th>Period</th><th>Submission</th><th>Class</th><th>Last Modified</th><th>Action</th></tr></thead>
              <tbody>
                {historyList.map((item) => (
                  <tr key={item.key}>
                    <td><strong>{item.subject}</strong></td>
                    <td>{item.date}</td>
                    <td>{item.period}</td>
                    <td>{item.submissionStatus}</td>
                    <td>{item.classStatus}</td>
                    <td>{item.lastModified}</td>
                    <td>
                      <button
                        type="button"
                        className="fp-btn fp-btn-ghost fp-btn-sm"
                        onClick={() => openSession(item)}
                      >
                        Open / Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
