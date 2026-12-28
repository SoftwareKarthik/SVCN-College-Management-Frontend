import { useState } from "react";
import { downloadFile, uploadFile } from "../../api";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyMaterials() {
  const { materials = [], addMaterial } = useFacultyPortal();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [semester, setSemester] = useState("6");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleUpload = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!title.trim() || !subject.trim() || !file) {
      setError("Please enter title, subject, and select a file.");
      return;
    }
    setBusy(true);
    try {
      const up = await uploadFile("faculty", file, { category: "material", semester });
      const created = await addMaterial({
        title: title.trim(),
        subject: subject.trim(),
        semester,
        description: description.trim(),
        fileId: up.fileId,
        fileName: up.originalName || file.name,
      });
      if (!created) return;
      setTitle("");
      setSubject("");
      setDescription("");
      setFile(null);
      setNotice("Study material uploaded and published to students.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Study Materials</h1><p>Upload notes, lab manuals, and lecture slides to the database.</p></div></div>
      <div className="fp-stack">
        <section className="fp-card">
          <h3>Upload Study Material</h3>
          <form onSubmit={handleUpload} className="fp-form">
            <div className="fp-field"><label htmlFor="fm-title">Title</label><input id="fm-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Module 3 Notes" /></div>
            <div className="fp-field"><label htmlFor="fm-subject">Subject</label><input id="fm-subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. 21CS61" /></div>
            <div className="fp-field">
              <label htmlFor="fm-sem">Semester</label>
              <select id="fm-sem" value={semester} onChange={(e) => setSemester(e.target.value)}>
                {["1", "2", "3", "4", "5", "6", "7", "8", "ALL"].map((s) => <option key={s} value={s}>{s === "ALL" ? "All Semesters" : `Semester ${s}`}</option>)}
              </select>
            </div>
            <div className="fp-field"><label htmlFor="fm-desc">Description (optional)</label><textarea id="fm-desc" rows="2" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
            <div className="fp-field"><label htmlFor="fm-file">File (max 5 MB)</label><input id="fm-file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} /></div>
            {error && <div className="fp-alert-error">{error}</div>}
            {notice && <div className="fp-alert-success">{notice}</div>}
            <button type="submit" className="fp-btn fp-btn-primary" disabled={busy}>{busy ? "Uploading..." : "Upload Material"}</button>
          </form>
        </section>

        <section className="fp-card">
          <h3>Uploaded Materials ({materials.length})</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Title</th><th>Subject</th><th>Semester</th><th>File</th><th>Uploaded</th></tr></thead>
              <tbody>
                {materials.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: "center", padding: "1rem", color: "#64748b" }}>No materials uploaded yet.</td></tr>
                ) : materials.map((m) => (
                  <tr key={m.id}>
                    <td><strong>{m.title}</strong></td>
                    <td>{m.subject}</td>
                    <td>{m.semester}</td>
                    <td>
                      {m.fileId ? (
                        <button type="button" className="fp-link-btn" onClick={() => downloadFile("faculty", m.fileId, m.fileName || m.title)}>
                          {m.fileName || "Download"}
                        </button>
                      ) : (m.fileName || "—")}
                    </td>
                    <td>{m.uploadedAt || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
