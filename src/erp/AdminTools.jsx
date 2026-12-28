import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useLive } from "../useLive";
import "./erp.css";

const TABS = {
  students: ["usn", "name", "email", "department", "semester", "section"],
  faculty: ["empId", "name", "email", "department", "designation"],
  "parent-links": [],
  events: ["type", "title", "date", "details"],
  results: ["usn", "semester", "code", "name", "internal", "external", "grade", "credits"],
  documents: [],
  books: ["usn", "title", "dueDate", "fine"],
  feedback: [],
  timetable: ["department", "semester", "section", "day", "period", "time", "subject", "subjectCode", "facultyId", "room"],
};
const RECORDS = ["results", "documents", "books", "feedback"];
const COLUMNS = {
  "parent-links": ["parentName", "parentEmail", "studentUsn", "status"],
  documents: ["usn", "type", "purpose", "date", "status"],
  books: ["usn", "title", "issueDate", "dueDate", "fine", "renewalStatus"],
  feedback: ["usn", "facultyName", "rating", "comments", "date"],
};
const LABELS = { usn: "USN", empId: "Employee ID", dueDate: "Due date", issueDate: "Issue date", facultyId: "Faculty ID", subjectCode: "Subject code", parentName: "Parent name", parentEmail: "Parent email", studentUsn: "Student USN", facultyName: "Faculty name", renewalStatus: "Renewal status", "parent-links": "Parent requests" };
const label = (k) => LABELS[k] || k.charAt(0).toUpperCase() + k.slice(1);
const CSS = `
.erp-manage-tabs { display: flex; flex-wrap: wrap; gap: 10px; }
.erp-manage { display: flex; flex-direction: column; gap: 18px; }
.erp-manage-form { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 14px; align-items: end; padding: 20px; }
.erp-manage-form label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: #0b104a; }
.erp-manage-form input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #d9dcef; border-radius: 10px; font: inherit; background: #fff; }
.erp-manage-form input:focus { outline: 2px solid #4f5bd5; border-color: transparent; }
.erp-manage .erp-table-wrap { overflow-x: auto; }
.erp-manage .erp-table { width: 100%; }
.erp-manage td .erp-btn { margin-right: 6px; }
`;
const call = (path, method, body) =>
  api(RECORDS.includes(path.split("/")[0]) || (path === "timetable" && method === "DELETE") ? `/records/${path}` : `/erp/admin/${path}`, { role: "admin", method, body });

export default function AdminTools() {
  const [tab, setTab] = useState("students");
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({});
  const [note, setNote] = useState("");

  const load = useCallback(() => call(tab).then(setRows).catch((e) => setNote(e.message)), [tab]);
  useEffect(() => {
    setRows([]);
    setForm({});
    setNote("");
    load();
  }, [load]);
  useLive(load);

  const run = async (path, method, body) => {
    try {
      const res = await call(path, method, body);
      setNote(res?.activationLink ? `Saved. Send this activation link: ${window.location.origin}${res.activationLink}` : "Saved.");
      load();
    } catch (e) {
      setNote(e.message);
    }
  };
  const fields = TABS[tab];
  const shown = COLUMNS[tab] || fields;

  return (
    <div className="erp-page erp erp-manage">
      <style>{CSS}</style>
      <header>
        <Link to="/erp-admin">← ERP home</Link>
        <h2>Manage college records</h2>
      </header>
      <nav className="erp-manage-tabs" aria-label="Record type">
        {Object.keys(TABS).map((t) => <button key={t} type="button" className={`erp-btn erp-btn-sm ${t === tab ? "erp-btn-primary" : "erp-btn-outline"}`} aria-pressed={t === tab} onClick={() => setTab(t)}>{label(t)}</button>)}
      </nav>
      {fields.length > 0 && (
        <form className="erp-card erp-manage-form" onSubmit={(e) => { e.preventDefault(); run(tab, tab === "timetable" ? "PUT" : "POST", form); }}>
          {fields.map((f) => (
            <label key={f}>{label(f)}<input value={form[f] || ""} onChange={(e) => setForm({ ...form, [f]: e.target.value })} /></label>
          ))}
          <button type="submit" className="erp-btn erp-btn-primary">Save</button>
        </form>
      )}
      {note && <p role="status" style={{ wordBreak: "break-all" }}>{note}</p>}
      <div className="erp-card erp-table-wrap">
        <table className="erp-table">
          <thead><tr>{shown.map((f) => <th key={f} align="left">{label(f)}</th>)}{["documents", "books", "timetable", "events", "parent-links"].includes(tab) && <th align="left">Actions</th>}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {shown.map((f) => <td key={f}>{r[f]}</td>)}
                {tab === "documents" && <td>{["Processing", "Ready", "Rejected"].map((status) => <button key={status} className="erp-btn erp-btn-sm erp-btn-soft" type="button" onClick={() => run(`documents/${r.id}`, "PATCH", { status })}>{status}</button>)}</td>}
                {tab === "books" && <td>{r.renewalStatus === "Renewal Requested" && <button className="erp-btn erp-btn-sm erp-btn-soft" type="button" onClick={() => run(`books/${r.id}`, "PATCH")}>Renew</button>}<button className="erp-btn erp-btn-sm erp-btn-soft" type="button" onClick={() => run(`books/${r.id}`, "DELETE")}>Returned</button></td>}
                {tab === "timetable" && <td><button className="erp-btn erp-btn-sm erp-btn-soft" type="button" onClick={() => run("timetable", "DELETE", r)}>Delete</button></td>}
                {tab === "events" && <td><button className="erp-btn erp-btn-sm erp-btn-soft" type="button" onClick={() => run(`events/${r.id}`, "DELETE")}>Delete</button></td>}
                {tab === "parent-links" && r.status === "Pending" && (
                  <td>{["Approved", "Rejected"].map((status) => <button key={status} className="erp-btn erp-btn-sm erp-btn-soft" type="button" onClick={() => run(`parent-links/${r.id}`, "PATCH", { status })}>{status === "Approved" ? "Approve" : "Reject"}</button>)}</td>
                )}
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={shown.length + 1}>No records to show.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}