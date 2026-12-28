import { useState } from "react";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function DocumentRequests() {
  const { docRequests, addDocRequest } = useStudentPortal();
  const [type, setType] = useState("Bonafide Certificate");
  const [purpose, setPurpose] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!purpose.trim()) return;
    setSaved(false);
    const created = await addDocRequest({ type, purpose: purpose.trim() });
    if (!created) return;
    setPurpose("");
    setSaved(true);
  };

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Document Requests</h1>
          <p>Request Bonafide Certificates, Student ID Cards, Transcripts, and Study Certificates.</p>
        </div>
      </div>

        <section className="sp-card">
          <h2>New Document Request</h2>
          <form onSubmit={handleSubmit} className="sp-form">
            <div className="sp-field">
              <label htmlFor="doc-type">Document Type</label>
              <select id="doc-type" value={type} onChange={(e) => setType(e.target.value)}>
                <option>Bonafide Certificate</option>
                <option>Student ID Card</option>
                <option>Academic Transcripts</option>
                <option>Study Certificate</option>
              </select>
            </div>
            <div className="sp-field">
              <label htmlFor="doc-purpose">Purpose</label>
              <input
                id="doc-purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., Passport, Internship, Education Loan"
              />
            </div>
            {saved && <div className="sp-alert sp-alert-success">Document request submitted successfully.</div>}
            <button type="submit" className="sp-btn sp-btn-primary">Submit Request</button>
          </form>
        </section>

      <section className="sp-card">
        <h2>Request History</h2>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr><th>Request ID</th><th>Document</th><th>Purpose</th><th>Requested On</th><th>Status</th></tr>
            </thead>
            <tbody>
              {docRequests.map((d) => (
                <tr key={d.id}><td><code>{d.id}</code></td><td><strong>{d.type}</strong></td><td>{d.purpose}</td><td>{d.date}</td><td><span className="sp-status-pill">{d.status}</span></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
