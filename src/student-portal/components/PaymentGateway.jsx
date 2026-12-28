import { useCallback, useEffect, useState } from "react";
import { api } from "../../api";
import { useLive } from "../../useLive";
import { readImage } from "../../readImage";

const rupees = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

// UPI payment: college QR, then UTR and screenshot for Admin verification.
export default function PaymentGateway({ role, kind, title, pending, onClose }) {
  const [info, setInfo] = useState(null);
  const [amount, setAmount] = useState(pending || "");
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api("/upi/info", { role }).then(setInfo).catch((e) => setError(e.message)), [role]);
  useEffect(() => { load(); }, [load]);
  useLive(load);

  const mine = info?.submissions.filter((s) => s.kind === kind) || [];
  const waiting = mine.some((s) => s.status === "PENDING_VERIFICATION");
  const payable = kind === "exam" ? info?.examFee : Number(amount);
  const configured = info && (info.qr || info.upiId) && (kind !== "exam" || info.examFee);

  const submit = async (e) => {
    e.preventDefault();
    const formElement = e.currentTarget;
    setBusy(true);
    setError("");
    try {
      await api("/upi/submissions", { role, method: "POST", body: { kind, amount: payable, utr, proof } });
      setUtr("");
      setProof("");
      formElement.reset();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="sp-card">
      <div className="sp-card-head">
        <h2>{title}</h2>
        {onClose && <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={onClose}>Close</button>}
      </div>
      {info && !configured && <p>Online payment details are not published yet. Please contact the college accounts office.</p>}
      {configured && waiting && <p role="status">Your payment is waiting for Admin verification.</p>}
      {configured && !waiting && (
        <form onSubmit={submit} className="sp-form" style={{ maxWidth: 420 }}>
          {kind === "semester" && (
            <label className="sp-field">Amount (₹)
              <input type="number" required min="1" max={pending} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
          )}
          <p>Pay <strong>{rupees(payable || 0)}</strong> to {info.payeeName || "the college"}{info.upiId && <> (<code>{info.upiId}</code>)</>} using Google Pay, PhonePe or any UPI app.</p>
          {info.qr && <img src={info.qr} alt="College UPI QR code" style={{ width: 240, maxWidth: "100%" }} />}
          {info.upiId && payable > 0 && (
            <p><a href={`upi://pay?pa=${encodeURIComponent(info.upiId)}&pn=${encodeURIComponent(info.payeeName)}&am=${payable}&cu=INR`}>Open UPI app (on mobile)</a></p>
          )}
          <label className="sp-field">UTR / Transaction ID
            <input required value={utr} onChange={(e) => setUtr(e.target.value)} maxLength={35} />
          </label>
          <label className="sp-field">Payment screenshot (PNG/JPG, max 2 MB)
            <input type="file" required accept="image/png,image/jpeg" onChange={(e) => readImage(e.target.files[0]).then(setProof).catch((err) => setError(err.message))} />
          </label>
          <button type="submit" className="sp-btn sp-btn-primary" disabled={busy || !proof}>{busy ? "Submitting..." : "Submit for verification"}</button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {mine.map((s) => (
        <p key={s.id}>{rupees(s.amount)} · UTR {s.utr} · <span className="sp-status-pill">{s.status.replace("_", " ")}</span>{s.remarks && ` · ${s.remarks}`}</p>
      ))}
    </section>
  );
}
