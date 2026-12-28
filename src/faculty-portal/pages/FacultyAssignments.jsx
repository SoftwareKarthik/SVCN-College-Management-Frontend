import { useEffect, useState } from "react";
import { api, downloadFile, uploadFile } from "../../api";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyAssignments() {
  const { assignments, addAssignment } = useFacultyPortal();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("21CS61");
  const [semester, setSemester] = useState("6");
  const [section, setSection] = useState("A");
  const [due, setDue] = useState("2026-12-28");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState("");
  const [subs, setSubs] = useState([]);

  // Reloads when the assignment list refreshes, so new submissions appear live.
  useEffect(() => {
    if (!openId) return undefined;
    let active = true;
    api(`/faculty/assignments/${openId}/submissions`, { role: "faculty" })
      .then((rows) => active && setSubs(rows))
      .catch((err) => active && setError(err.message));
    return () => { active = false; };
  }, [openId, assignments]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!title.trim() || !subject.trim() || !due.trim()) {
      setError("Please enter title, subject, and due date.");
      return;
    }
    setBusy(true);
    try {
      let refFile = "";
      let refFileId = "";
      if (file) {
        const up = await uploadFile("faculty", file, { category: "assignment", semester, section });
        refFile = up.originalName || file.name;
        refFileId = up.fileId;
      }
      const created = await addAssignment({
        title: title.trim(),
        subject: subject.trim(),
        semester,
        section,
        due: due.trim(),
        description: description.trim(),
        ...(refFile ? { refFile, refFileId } : {}),
      });
      if (!created) return;
      setTitle("");
      setDescription("");
      setFile(null);
      setNotice("Assignment published and delivered to matching students.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Assignments</h1><p>Create and track student assignment submissions.</p></div></div>
      <div className="fp-stack">
        <section className="fp-card">
          <h3>Create Assignment</h3>
          <form onSubmit={handleAdd} className="fp-form">
            <div className="fp-field"><label htmlFor="fa-title">Title</label><input id="fa-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Assignment title" /></div>
            <div className="fp-field"><label htmlFor="fa-sub">Subject</label><input id="fa-sub" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
            <div className="fp-field">
              <label htmlFor="fa-sem">Semester</label>
              <select id="fa-sem" value={semester} onChange={(e) => setSemester(e.target.value)}>
                {["1", "2", "3", "4", "5", "6", "7", "8", "ALL"].map((s) => <option key={s} value={s}>{s === "ALL" ? "All" : `Semester ${s}`}</option>)}
              </select>
            </div>
            <div className="fp-field">
              <label htmlFor="fa-sec">Section</label>
              <select id="fa-sec" value={section} onChange={(e) => setSection(e.target.value)}>
                {["A", "B", "C", "ALL"].map((s) => <option key={s} value={s}>{s === "ALL" ? "All" : `Section ${s}`}</option>)}
              </select>
            </div>
            <div className="fp-field"><label htmlFor="fa-due">Due Date</label><input id="fa-due" type="date" value={due} onChange={(e) => setDue(e.target.value)} /></div>
            <div className="fp-field"><label htmlFor="fa-desc">Description</label><textarea id="fa-desc" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Instructions..." /></div>
            <div className="fp-field"><label htmlFor="fa-file">Attachment (optional, max 5 MB)</label><input id="fa-file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
            {error && <div className="fp-alert-error">{error}</div>}
            {notice && <div className="fp-alert-success">{notice}</div>}
            <button type="submit" className="fp-btn fp-btn-primary" disabled={busy}>{busy ? "Publishing..." : "Publish Assignment"}</button>
          </form>
        </section>
        <section className="fp-card">
          <h3>Active Assignments</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Title</th><th>Subject</th><th>Due Date</th><th>Submitted</th></tr></thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.title}</strong></td>
                    <td>{a.subject}</td>
                    <td>{a.due}</td>
                    <td>
                      <span className="fp-pill">{a.submitted}/{a.total}</span>{" "}
                      <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => { setSubs([]); setOpenId(a.id); }}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {openId && (
            <>
              <h3>Submissions</h3>
              <ul>
                {subs.map((s) => (
                  <li key={s.id}>
                    {s.usn} · {s.status}{" "}
                    {s.submittedFileId && (
                      <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => downloadFile("faculty", s.submittedFileId, s.submittedFile).catch((err) => setError(err.message))}>
                        Download {s.submittedFile}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
