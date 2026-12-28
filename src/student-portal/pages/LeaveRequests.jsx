import { useState } from "react";
import { uploadFile } from "../../api";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function LeaveRequests() {
  const { leaves, addLeave } = useStudentPortal();
  const [type, setType] = useState("Medical Leave");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [file, setFile] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);
    if (!from || !to || !reason.trim()) {
      setError("Please select dates and enter a reason.");
      return;
    }
    if (to < from) {
      setError("To date must be on or after From date.");
      return;
    }
    setBusy(true);
    try {
      let attachment = {};
      if (file) {
        const up = await uploadFile("student", file, { category: "leave" });
        attachment = { attachmentFileId: up.fileId, attachmentName: up.originalName || file.name };
      }
      const created = await addLeave({ type, from, to, reason: reason.trim(), ...attachment });
      if (!created) return;
      setFrom("");
      setTo("");
      setReason("");
      setFile(null);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Leave Requests</h1>
          <p>Apply for medical or on-duty leave and track approval status.</p>
        </div>
      </div>

        <section className="sp-card">
          <h2>Apply for Leave</h2>
          <form onSubmit={handleSubmit} className="sp-form">
            <div className="sp-field">
              <label htmlFor="lv-type">Leave Type</label>
              <select id="lv-type" value={type} onChange={(e) => setType(e.target.value)}>
                <option>Medical Leave</option>
                <option>On-Duty (OD)</option>
                <option>Personal / Family Leave</option>
              </select>
            </div>
            <div className="sp-two-col">
              <div className="sp-field">
                <label htmlFor="lv-from">From Date</label>
                <input id="lv-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="sp-field">
                <label htmlFor="lv-to">To Date</label>
                <input id="lv-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            </div>
            <div className="sp-field">
              <label htmlFor="lv-reason">Reason</label>
              <textarea id="lv-reason" rows="3" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Provide reason for leave..." />
            </div>
            <div className="sp-field">
              <label htmlFor="lv-file">Supporting Document (optional)</label>
              <input id="lv-file" type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </div>
            {error && <div className="sp-alert sp-alert-error">{error}</div>}
            {saved && <div className="sp-alert sp-alert-success">Leave request submitted successfully and sent for approval.</div>}
            <button type="submit" className="sp-btn sp-btn-primary" disabled={busy}>
              {busy ? "Submitting..." : "Submit Leave Request"}
            </button>
          </form>
        </section>

      <section className="sp-card">
        <h2>Previous Leave Requests</h2>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr><th>Request ID</th><th>Type</th><th>From</th><th>To</th><th>Reason</th><th>Remarks</th><th>Status</th></tr>
            </thead>
            <tbody>
              {leaves.map((l) => (
                <tr key={l.id}>
                  <td><code>{l.id}</code></td>
                  <td><strong>{l.type}</strong></td>
                  <td>{l.from}</td>
                  <td>{l.to}</td>
                  <td>{l.reason}</td>
                  <td>{l.remarks || "—"}</td>
                  <td><span className="sp-status-pill">{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
