import { useState } from "react";
import { downloadFile, uploadFile } from "../../api";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function Assignments() {
  const { assignments, submitAssignment } = useStudentPortal();
  const [filter, setFilter] = useState("All");
  const [selectedFiles, setSelectedFiles] = useState({});
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const filtered = assignments.filter((a) => filter === "All" || a.status === filter);

  const handleFileChange = (id, file) => {
    if (!file) return;
    setSelectedFiles((prev) => ({ ...prev, [id]: file }));
  };

  const handleSubmit = async (id) => {
    const file = selectedFiles[id];
    if (!file) return;
    setError("");
    setBusyId(id);
    try {
      const uploaded = await uploadFile("student", file, { category: "submission" });
      await submitAssignment(id, uploaded.originalName || file.name, uploaded.fileId);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  };

  const handleDownload = async (fileId, name) => {
    setError("");
    try {
      await downloadFile("student", fileId, name || "file");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Assignments &amp; Submissions</h1>
          <p>View deadlines, download reference files, and upload your submissions.</p>
        </div>
        <div className="sp-tabs">
          {["All", "Pending", "Submitted", "Late"].map((st) => (
            <button
              key={st}
              type="button"
              className={`sp-tab ${filter === st ? "is-active" : ""}`}
              onClick={() => setFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="sp-alert sp-alert-error">{error}</div>}

      <div className="sp-cards-grid">
        {filtered.length === 0 && (
          <div className="sp-card"><p>No assignments found for this filter.</p></div>
        )}
        {filtered.map((a) => (
          <div key={a.id} className="sp-card">
            <div className="sp-notif-top">
              <span className="sp-pill">{a.subject}</span>
              <span className={`sp-badge sp-badge-${(a.status || "pending").toLowerCase()}`}>{a.status}</span>
            </div>
            <h3>{a.title}</h3>
            <p>{a.description}</p>
            <p className="sp-meta-line">Faculty: {a.faculty} · Deadline: <strong>{a.deadline}</strong></p>
            {a.refFile && (
              <p className="sp-meta-line">
                Reference:{" "}
                {a.refFileId ? (
                  <button
                    type="button"
                    className="sp-link"
                    style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
                    onClick={() => handleDownload(a.refFileId, a.refFile)}
                  >
                    {a.refFile} (Download)
                  </button>
                ) : (
                  <code>{a.refFile}</code>
                )}
              </p>
            )}

            {a.status !== "Submitted" ? (
              <div className="sp-upload-row">
                <input
                  type="file"
                  aria-label={`Select file for ${a.title}`}
                  onChange={(e) => handleFileChange(a.id, e.target.files?.[0])}
                />
                <button
                  type="button"
                  className="sp-btn sp-btn-primary sp-btn-sm"
                  disabled={!selectedFiles[a.id] || busyId === a.id}
                  onClick={() => handleSubmit(a.id)}
                >
                  {busyId === a.id ? "Uploading..." : "Upload & Submit"}
                </button>
              </div>
            ) : (
              <div className="sp-alert sp-alert-success">
                Submitted: {a.submittedFile || "Assignment_Submission.pdf"}
                {a.submittedFileId && (
                  <>
                    {" "}·{" "}
                    <button
                      type="button"
                      className="sp-link"
                      style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
                      onClick={() => handleDownload(a.submittedFileId, a.submittedFile)}
                    >
                      Download
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
