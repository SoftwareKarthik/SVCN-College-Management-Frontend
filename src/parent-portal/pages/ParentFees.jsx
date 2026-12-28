import PaymentGateway from "../../student-portal/components/PaymentGateway";
import { downloadReceipt } from "../../student-portal/data/receiptPdf";
import { useParentPortal } from "../context/ParentPortalContext";

export default function ParentFees() {
  const { feeSummary, student } = useParentPortal();

  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header">
        <div>
          <h1>Parent Fee Management</h1>
          <p>Centralized fee statement, payment history, fines, and online payment.</p>
        </div>
        <span className="sp-pill">Due Date: {feeSummary.dueDate}</span>
      </div>

      <div className="sp-stats-grid sp-stats-4col">
        <div className="sp-stat-card"><strong>₹{feeSummary.totalFee.toLocaleString("en-IN")}</strong><span>Total Academic Fee</span></div>
        <div className="sp-stat-card"><strong>₹{feeSummary.paidAmount.toLocaleString("en-IN")}</strong><span>Total Paid</span></div>
        <div className="sp-stat-card"><strong>₹{feeSummary.pendingAmount.toLocaleString("en-IN")}</strong><span>Pending Balance</span></div>
        <div className="sp-stat-card"><strong>₹{feeSummary.fines}</strong><span>Outstanding Fines</span></div>
      </div>

      {feeSummary.pendingAmount > 0 && (
        <PaymentGateway role="parent" kind="semester" title="Pay by UPI" pending={feeSummary.pendingAmount} />
      )}

      <section className="sp-card">
        <h2>Transaction History</h2>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead><tr><th>Receipt No</th><th>Date</th><th>Description</th><th>Mode</th><th>Amount</th><th>Receipt</th></tr></thead>
            <tbody>
              {feeSummary.history.map((h) => (
                <tr key={h.receiptNo}>
                  <td><code>{h.receiptNo}</code></td>
                  <td>{h.date}</td>
                  <td>{h.description}</td>
                  <td>{h.mode}</td>
                  <td><strong>₹{h.amount.toLocaleString("en-IN")}</strong></td>
                  <td>{!h.mode?.includes("Demo") && <button type="button" className="sp-btn sp-btn-ghost sp-btn-sm" onClick={() => downloadReceipt(h, student)}>Download PDF</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
