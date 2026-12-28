import { useStudentPortal } from "../context/StudentPortalContext";
import { useState } from "react";
import { toResults } from "../data/results";
import PaymentGateway from "../components/PaymentGateway";
import { downloadReceipt } from "../data/receiptPdf";

export default function Results() {
  const { student: payer, examReceipt, results } = useStudentPortal();
  const EXAM_RESULTS = toResults(results);
  const [selectedSem, setSelectedSem] = useState("");
  const currentSem = EXAM_RESULTS.semesters.find((s) => s.semester === selectedSem) || EXAM_RESULTS.semesters[0];

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Results &amp; Examinations</h1>
          <p>Autonomous semester marksheets, CIE/SEE breakdown, CGPA, and exam schedule </p>
        </div>
        <span className="sp-pill">CGPA: {EXAM_RESULTS.cgpa} · Backlogs: {EXAM_RESULTS.backlogs}</span>
      </div>

      {!currentSem && <div className="sp-card"><p>No results have been published for you yet.</p></div>}

      {/* Hall Ticket & Upcoming Exams */}
      <section className="sp-card">
        <h2>Semester Exam Fee</h2>
        <div className="sp-pay-row">
          {examReceipt ? (
            <>
              <p><span className="sp-status-pill sp-status-good">Paid</span> ₹{examReceipt.amount.toLocaleString("en-IN")} on {examReceipt.date} · Receipt {examReceipt.receiptNo}</p>
              <button type="button" className="sp-btn sp-btn-primary" onClick={() => downloadReceipt(examReceipt, payer)}>Download Receipt</button>
            </>
          ) : (
            <>
              <p>Pay the exam fee by UPI below.</p>
            </>
          )}
        </div>
      </section>

      {!examReceipt && <PaymentGateway role="student" kind="exam" title="Exam Fee by UPI" />}

      {/* Marksheet View */}
      {currentSem && <section className="sp-card">
        <div className="sp-card-head">
          <div>
            <h2>Semester Marksheet — {currentSem.semester}</h2>
            <p>Published: {currentSem.publishedDate} · SGPA: <strong>{currentSem.sgpa}</strong> · Credits: {currentSem.credits}</p>
          </div>
          <div className="sp-tabs">
            {EXAM_RESULTS.semesters.map((s) => (
              <button
                key={s.semester}
                type="button"
                className={`sp-tab ${selectedSem === s.semester ? "is-active" : ""}`}
                onClick={() => setSelectedSem(s.semester)}
              >
                {s.semester}
              </button>
            ))}
          </div>
        </div>

        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Subject</th>
                <th>CIE (50)</th>
                <th>SEE (50)</th>
                <th>Total (100)</th>
                <th>Grade</th>
                <th>Credits</th>
              </tr>
            </thead>
            <tbody>
              {currentSem.subjects.map((sub) => (
                <tr key={sub.code}>
                  <td><code>{sub.code}</code></td>
                  <td><strong>{sub.name}</strong></td>
                  <td>{sub.cie}</td>
                  <td>{sub.see}</td>
                  <td><strong>{sub.total}</strong></td>
                  <td><span className="sp-grade-badge">{sub.grade}</span></td>
                  <td>{sub.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>}
    </div>
  );
}
