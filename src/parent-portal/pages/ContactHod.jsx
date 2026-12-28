import { useState } from "react";
import { useParentPortal } from "../context/ParentPortalContext";

export default function ContactHod() {
  const { student, enquiries, submitHodEnquiry } = useParentPortal();
  const [category, setCategory] = useState("Attendance Issues");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const item = await submitHodEnquiry({ category, subject, message });
    if (!item) return;
    setSubject("");
    setMessage("");
    setSaved(`Enquiry ${item.id} submitted.`);
  };

  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header">
        <div>
          <h1>Contact HOD — Parent Communication</h1>
          <p>{student.hod} · {student.hodEmail}</p>
        </div>
      </div>

      <div className="sp-two-col">
        <section className="sp-card">
          <h2>Submit Enquiry</h2>
          <form onSubmit={handleSubmit} className="sp-form">
            <div className="sp-field">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option>Attendance Issues</option>
                <option>Academic Performance</option>
                <option>Examination &amp; Results</option>
                <option>Student Behaviour</option>
                <option>Health or Emergency Information</option>
                <option>Fee-related Enquiry</option>
                <option>General Enquiry</option>
              </select>
            </div>
            <div className="sp-field"><label>Subject</label><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enquiry subject" /></div>
            <div className="sp-field"><label>Message</label><textarea rows="3" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write your message to the HOD..." /></div>
            {saved && <div className="sp-alert sp-alert-success">{saved}</div>}
            <button type="submit" className="sp-btn sp-btn-primary">Submit Enquiry</button>
          </form>
        </section>

        <section className="sp-card">
          <h2>Enquiry Tracking</h2>
          <div className="sp-notif-list">
            {enquiries.map((enq) => (
              <div key={enq.id} className="sp-notif-card">
                <div className="sp-notif-top"><code>{enq.id}</code><span className="sp-pill">{enq.status}</span></div>
                <strong>{enq.subject}</strong>
                <p>{enq.message}</p>
                <small>HOD Response: {enq.hodReply}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
