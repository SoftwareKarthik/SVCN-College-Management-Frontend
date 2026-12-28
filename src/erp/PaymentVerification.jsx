import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useLive } from "../useLive";
import { readImage } from "../readImage";

const call = (path, method, body) => api(`/upi/admin/${path}`, { role: "admin", method, body });

export default function PaymentVerification() {
  const [rows, setRows] = useState([]);
  const [settings, setSettings] = useState({ upiId: "", payeeName: "", examFee: 0, qr: "" });
  const [open, setOpen] = useState(null);
  const [checked, setChecked] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(() => call("submissions").then(setRows).catch((e) => setNote(e.message)), []);
  useEffect(() => { load(); call("settings").then(setSettings).catch((e) => setNote(e.message)); }, [load]);
  useLive(load);

  const set = (key) => (e) => setSettings({ ...settings, [key]: e.target.value });
  const save = (e) => {
    e.preventDefault();
    call("settings", "PUT", settings).then(() => setNote("Payment settings saved.")).catch((err) => setNote(err.message));
  };
  const view = (row) => {
    setChecked(false);
    setRemarks("");
    setNote("");
    call(`submissions/${row.id}/proof`).then(({ proof }) => setOpen({ ...row, proof })).catch((e) => setNote(e.message));
  };
  const review = (status) =>
    call(`submissions/${open.id}`, "PATCH", { status, bankVerified: checked, remarks })
      .then(() => { setOpen(null); setNote(`Payment ${status.toLowerCase()}.`); load(); })
      .catch((e) => setNote(e.message));

  return (
    <div style={{ padding: 16 }}>
      <Link to="/erp-admin">← ERP home</Link>
      <h2>Payment Verification</h2>
      {note && <p role="status">{note}</p>}
      <details className="sp-card">
        <summary>College UPI settings</summary>
        <form onSubmit={save} className="sp-form" style={{ maxWidth: 420 }}>
          <label className="sp-field">UPI ID<input value={settings.upiId} onChange={set("upiId")} /></label>
          <label className="sp-field">Payee name<input value={settings.payeeName} onChange={set("payeeName")} /></label>
          <label className="sp-field">Exam fee (₹)<input type="number" min="0" value={settings.examFee} onChange={set("examFee")} /></label>
          <label className="sp-field">Official QR code (PNG/JPG)
            <input type="file" accept="image/png,image/jpeg" onChange={(e) => readImage(e.target.files[0]).then((qr) => qr && setSettings((s) => ({ ...s, qr }))).catch((err) => setNote(err.message))} />
          </label>
          {settings.qr && <img src={settings.qr} alt="Current QR code" style={{ width: 180 }} />}
          <button type="submit" className="sp-btn sp-btn-primary">Save settings</button>
        </form>
      </details>
      {open && (
        <section className="sp-card">
          <h3>{open.name} ({open.owner}) · ₹{open.amount.toLocaleString("en-IN")}</h3>
          <p>{open.kind} fee · {open.department} sem {open.semester} {open.section} · UTR <code>{open.utr}</code> · sent by {open.submittedBy}</p>
          <img src={open.proof} alt="Payment proof" style={{ maxWidth: "100%", maxHeight: 420 }} />
          {open.status === "PENDING_VERIFICATION" && (
            <>
              <p><label><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> I checked the college bank statement: this UTR and amount are credited.</label></p>
              <input placeholder="Remarks (required to reject)" value={remarks} onChange={(e) => setRemarks(e.target.value)} />{" "}
              <button type="button" className="sp-btn sp-btn-primary" disabled={!checked} onClick={() => review("APPROVED")}>Approve</button>{" "}
              <button type="button" className="sp-btn" onClick={() => review("REJECTED")}>Reject</button>
            </>
          )}
          <button type="button" className="sp-btn sp-btn-ghost" onClick={() => setOpen(null)}>Close</button>
        </section>
      )}
      <div style={{ overflowX: "auto" }}>
        <table className="sp-table">
          <thead><tr><th>USN</th><th>Student</th><th>Type</th><th>Amount</th><th>UTR</th><th>Status</th><th>Proof</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.owner}</td><td>{r.name}</td><td>{r.kind}</td><td>₹{r.amount}</td><td>{r.utr}</td><td>{r.status}</td>
                <td><button type="button" className="sp-btn sp-btn-sm" onClick={() => view(r)}>Review</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p>No payments submitted yet.</p>}
      </div>
    </div>
  );
}
