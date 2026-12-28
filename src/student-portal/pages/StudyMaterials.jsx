import { useState } from "react";
import { downloadFile } from "../../api";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function StudyMaterials() {
  const { materials = [] } = useStudentPortal();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");

  const categories = ["All", "Notes", "PPT", "Lab Manual", "Reference", "Question Papers"];

  const filtered = materials.filter((m) => {
    const matchCat = category === "All" || (m.category || "Notes") === category;
    const matchSearch =
      !search.trim() ||
      (m.title || "").toLowerCase().includes(search.toLowerCase()) ||
      (m.subject || "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleDownload = async (m) => {
    setError("");
    try {
      await downloadFile("student", m.fileId, m.fileName || m.title);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Study Materials</h1>
          <p>Subject-wise notes, PPTs, lab manuals, reference materials, and question papers.</p>
        </div>
      </div>

      <div className="sp-filter-bar">
        <input
          type="search"
          placeholder="Search by subject or title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {error && <div className="sp-alert sp-alert-error">{error}</div>}

      <div className="sp-cards-grid">
        {filtered.length === 0 ? (
          <div className="sp-card"><p>No study materials uploaded for your department and semester yet.</p></div>
        ) : filtered.map((m) => (
          <div key={m.id} className="sp-card">
            <div className="sp-notif-top">
              <span className="sp-pill">{m.category || "Material"}</span>
              <small>{m.uploadedAt || ""}</small>
            </div>
            <h3>{m.title}</h3>
            <p>{m.subject}{m.facultyName ? ` · ${m.facultyName}` : ""}</p>
            {m.description && <p className="sp-meta-line">{m.description}</p>}
            {m.fileId ? (
              <button type="button" className="sp-btn sp-btn-primary sp-btn-sm" onClick={() => handleDownload(m)}>
                Download {m.fileName || "File"}
              </button>
            ) : (
              <small className="sp-meta-line">No file attached.</small>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
