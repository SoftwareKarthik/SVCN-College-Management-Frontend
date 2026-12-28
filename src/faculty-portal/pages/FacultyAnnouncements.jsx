import { useState } from "react";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyAnnouncements() {
  const { announcements, addAnnouncement, deleteAnnouncement } = useFacultyPortal();
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("6th Sem · Section A");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handlePost = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!title.trim() || !text.trim()) {
      setError("Please enter both title and message.");
      return;
    }
    const created = await addAnnouncement({ title: title.trim(), target: target.trim() || "Department", text: text.trim() });
    if (!created) return;
    setTitle("");
    setText("");
    setNotice("Announcement published and sent to students and parents.");
  };

  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Announcements</h1><p>Post class or department notices synced to students, parents, and HOD.</p></div></div>
      <div className="fp-stack">
        <section className="fp-card">
          <h3>Post Announcement</h3>
          <form onSubmit={handlePost} className="fp-form">
            <div className="fp-field"><label htmlFor="an-t">Title</label><input id="an-t" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
            <div className="fp-field"><label htmlFor="an-tg">Target Audience</label><input id="an-tg" value={target} onChange={(e) => setTarget(e.target.value)} /></div>
            <div className="fp-field"><label htmlFor="an-tx">Message</label><textarea id="an-tx" rows="3" value={text} onChange={(e) => setText(e.target.value)} /></div>
            {error && <div className="fp-alert-error">{error}</div>}
            {notice && <div className="fp-alert-success">{notice}</div>}
            <button type="submit" className="fp-btn fp-btn-primary">Publish Notice</button>
          </form>
        </section>
        <section className="fp-card">
          <h3>Published Notices</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Date</th><th>Title</th><th>Audience</th><th>Message</th><th>Action</th></tr></thead>
              <tbody>
                {announcements.map((a) => (
                  <tr key={a.id}>
                    <td>{a.date}</td>
                    <td><strong>{a.title}</strong></td>
                    <td>{a.target}</td>
                    <td>{a.text}</td>
                    <td>
                      <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => deleteAnnouncement(a.id)}>
                        Delete
                      </button>
                    </td>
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
