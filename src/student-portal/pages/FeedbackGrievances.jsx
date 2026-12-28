import { useState } from "react";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function FeedbackGrievances() {
  const { grievances, addGrievance, feedbacks, addFeedback } = useStudentPortal();
  const [tab, setTab] = useState("feedback");

  // Feedback state
  const [facultyName, setFacultyName] = useState("");
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState("");
  const [anonFeedback, setAnonFeedback] = useState(true);
  const [fbSaved, setFbSaved] = useState(false);

  // Grievance state
  const [gCategory, setGCategory] = useState("Laboratory Issues");
  const [gSubject, setGSubject] = useState("");
  const [gAnon, setGAnon] = useState(false);
  const [gSaved, setGSaved] = useState("");

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!comments.trim()) return;
    if (!(await addFeedback({ facultyName, rating, comments, anonymous: anonFeedback }))) return;
    setComments("");
    setFbSaved(true);
  };

  const handleGrievanceSubmit = async (e) => {
    e.preventDefault();
    if (!gSubject.trim()) return;
    const item = await addGrievance({ category: gCategory, subject: gSubject, anonymous: gAnon });
    if (!item) return;
    setGSubject("");
    setGSaved(`Grievance ${item.id} submitted.`);
  };

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Faculty Feedback &amp; Student Grievances</h1>
          <p>Confidential feedback and grievance tracking.</p>
        </div>
        <div className="sp-tabs">
          <button type="button" className={`sp-tab ${tab === "feedback" ? "is-active" : ""}`} onClick={() => setTab("feedback")}>
            Faculty Feedback
          </button>
          <button type="button" className={`sp-tab ${tab === "grievance" ? "is-active" : ""}`} onClick={() => setTab("grievance")}>
            Grievances &amp; Tracking
          </button>
        </div>
      </div>

      {tab === "feedback" ? (
        <section className="sp-card">
          <h2>Submit Faculty Feedback</h2>
          <form onSubmit={handleFeedbackSubmit} className="sp-form">
            <div className="sp-field">
              <label htmlFor="fb-faculty">Faculty &amp; Subject</label>
              <input id="fb-faculty" value={facultyName} onChange={(event) => setFacultyName(event.target.value)} placeholder="Enter faculty name" required />
            </div>
            <div className="sp-field">
              <label htmlFor="fb-rating">Overall Rating (1–5)</label>
              <input id="fb-rating" type="number" min="1" max="5" value={rating} onChange={(e) => setRating(Number(e.target.value))} />
            </div>
            <div className="sp-field">
              <label htmlFor="fb-comments">Comments (Teaching quality, explanation, doubt clarification)</label>
              <textarea id="fb-comments" rows="3" value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Share constructive feedback..." />
            </div>
            <label className="sp-checkbox">
              <input type="checkbox" checked={anonFeedback} onChange={(e) => setAnonFeedback(e.target.checked)} />
              <span>Submit anonymously</span>
            </label>
            {fbSaved && <div className="sp-alert sp-alert-success">Feedback submitted ({feedbacks.length} so far).</div>}
            <button type="submit" className="sp-btn sp-btn-primary">Submit Feedback</button>
          </form>
        </section>
      ) : (
        <div className="sp-stack">
          <section className="sp-card">
            <h2>Submit a Grievance</h2>
            <form onSubmit={handleGrievanceSubmit} className="sp-form">
              <div className="sp-field">
                <label htmlFor="grv-cat">Concern Category</label>
                <select id="grv-cat" value={gCategory} onChange={(e) => setGCategory(e.target.value)}>
                  <option>Academic Workload</option>
                  <option>Faculty-Related Concerns</option>
                  <option>Poor Classroom Facilities</option>
                  <option>Laboratory Issues</option>
                  <option>Timetable Problems</option>
                  <option>Academic Support</option>
                  <option>Other College-Related Concerns</option>
                </select>
              </div>
              <div className="sp-field">
                <label htmlFor="grv-sub">Description</label>
                <textarea id="grv-sub" rows="3" value={gSubject} onChange={(e) => setGSubject(e.target.value)} placeholder="Describe your concern..." />
              </div>
              <label className="sp-checkbox">
                <input type="checkbox" checked={gAnon} onChange={(e) => setGAnon(e.target.checked)} />
                <span>Keep my identity confidential</span>
              </label>
              {gSaved && <div className="sp-alert sp-alert-success">{gSaved}</div>}
              <button type="submit" className="sp-btn sp-btn-primary">Submit Grievance</button>
            </form>
          </section>

          <section className="sp-card">
            <h2>Grievance Tracking</h2>
            <div className="sp-table-wrap">
              <table className="sp-table">
                <thead>
                  <tr><th>Ticket ID</th><th>Category</th><th>Description</th><th>Date</th><th>Update</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {grievances.map((g) => (
                    <tr key={g.id}><td><code>{g.id}</code></td><td><strong>{g.category}</strong></td><td>{g.subject}</td><td>{g.date}</td><td>{g.update}</td><td><span className="sp-status-pill">{g.status}</span></td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
