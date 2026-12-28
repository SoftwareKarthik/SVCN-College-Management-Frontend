import { useState } from "react";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyLeave() {
  const { leaves, studentLeaves = [], addLeave, reviewStudentLeave } = useFacultyPortal();
  const [type, setType] = useState("Casual Leave");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleApply = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!from || !to || !reason.trim()) {
      setError("Please select dates and enter a reason.");
      return;
    }
    if (to < from) {
      setError("To date must be on or after From date.");
      return;
    }
    const created = await addLeave({ type, from, to, reason: reason.trim() });
    if (!created) return;
    setFrom("");
    setTo("");
    setReason("");
    setNotice("Leave request submitted to HOD.");
  };

  const handleStudentLeave = async (id, status) => {
    const remarks = window.prompt(`Optional remarks for ${status.toLowerCase()}:`);
    if (remarks === null) return;
    await reviewStudentLeave(id, status, remarks);
  };

  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Leave Management</h1><p>Apply for faculty leave and review student leave requests in your department.</p></div></div>
      <div className="fp-stack">
        <section className="fp-card">
          <h3>Apply for Leave</h3>
          <form onSubmit={handleApply} className="fp-form">
            <div className="fp-field"><label htmlFor="fl-t">Type</label><select id="fl-t" value={type} onChange={(e) => setType(e.target.value)}><option>Casual Leave</option><option>Academic / FDP Leave</option><option>Medical Leave</option></select></div>
            <div className="fp-field"><label htmlFor="fl-f">From</label><input id="fl-f" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
            <div className="fp-field"><label htmlFor="fl-to">To</label><input id="fl-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
            <div className="fp-field"><label htmlFor="fl-r">Reason</label><textarea id="fl-r" rows="2" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
            {error && <div className="fp-alert-error">{error}</div>}
            {notice && <div className="fp-alert-success">{notice}</div>}
            <button type="submit" className="fp-btn fp-btn-primary">Submit Leave</button>
          </form>
        </section>

        <section className="fp-card">
          <h3>My Leave History</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Request ID</th><th>Type</th><th>From</th><th>To</th><th>Reason</th><th>Remarks</th><th>Status</th></tr></thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td><code>{l.id}</code></td>
                    <td><strong>{l.type}</strong></td>
                    <td>{l.from}</td>
                    <td>{l.to}</td>
                    <td>{l.reason}</td>
                    <td>{l.remarks || "—"}</td>
                    <td><span className="fp-pill">{l.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="fp-card">
          <h3>Student Leave Requests ({studentLeaves.length})</h3>
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Student</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {studentLeaves.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: "center", padding: "1rem", color: "#64748b" }}>No student leave requests in your department.</td></tr>
                ) : studentLeaves.map((l) => (
                  <tr key={l.id}>
                    <td><strong>{l.studentName || l.owner || l.id}</strong></td>
                    <td>{l.type}</td>
                    <td>{l.from} to {l.to}</td>
                    <td>{l.reason}</td>
                    <td><span className="fp-pill">{l.status}</span></td>
                    <td>
                      {l.status === "Pending" ? (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button type="button" className="fp-btn fp-btn-primary fp-btn-sm" onClick={() => handleStudentLeave(l.id, "Approved")}>Approve</button>
                          <button type="button" className="fp-btn fp-btn-ghost fp-btn-sm" onClick={() => handleStudentLeave(l.id, "Rejected")}>Reject</button>
                        </div>
                      ) : (l.remarks || "—")}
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
