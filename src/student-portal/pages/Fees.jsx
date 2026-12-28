import { useStudentPortal } from "../context/StudentPortalContext";
import PaymentGateway from "../components/PaymentGateway";
import { downloadReceipt } from "../data/receiptPdf";

const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

export default function Fees() {
  const { student, fees } = useStudentPortal();

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Fee Details</h1>
          <p>Pay your semester fee and download receipts.</p>
        </div>
        <span className="sp-pill">{fees.pendingAmount > 0 ? `Next Due: ${fees.dueDate}` : "No dues"}</span>
      </div>

      <div className="sp-stats-grid">
        <div className="sp-stat-card"><strong>{rupees(fees.totalFee)}</strong><span>Total Annual Fee</span></div>
        <div className="sp-stat-card"><strong>{rupees(fees.paidAmount)}</strong><span>Paid Amount</span></div>
        <div className="sp-stat-card"><strong>{rupees(fees.pendingAmount)}</strong><span>Pending Amount</span></div>
      </div>

      <section className="sp-card">
        <h2>Pay Semester Fee</h2>
        {fees.pendingAmount > 0 ? (
          <div className="sp-pay-row">
            <p>{student.semester} fee payable: <strong>{rupees(fees.pendingAmount)}</strong></p>
          </div>
        ) : (
          <div className="sp-alert sp-alert-success" role="status">
            <span>Your semester fee is fully paid.</span>
          </div>
        )}
      </section>

      <section className="sp-card">
        <h2>Payment History</h2>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr><th>Receipt No</th><th>Date</th><th>Description</th><th>Mode</th><th>Amount</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              {fees.history.map((h) => (
                <tr key={h.receiptNo}>
                  <td><code>{h.receiptNo}</code></td>
                  <td>{h.date}</td>
                  <td>{h.description}</td>
                  <td>{h.mode}</td>
                  <td><strong>{rupees(h.amount)}</strong></td>
                  <td>
                    <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => downloadReceipt(h, student)}>
                      Download PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {fees.pendingAmount > 0 && (
        <PaymentGateway role="student" kind="semester" title="Pay by UPI" pending={fees.pendingAmount} />
      )}
    </div>
  );
}
