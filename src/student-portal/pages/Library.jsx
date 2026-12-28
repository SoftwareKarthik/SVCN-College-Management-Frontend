import { useStudentPortal } from "../context/StudentPortalContext";

export default function Library() {
  const { books, renewBook } = useStudentPortal();

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Library Management</h1>
          <p>Borrowed books, due dates, renewals, and library fines.</p>
        </div>
      </div>

      <section className="sp-card">
        <h2>Borrowed Books</h2>
        <div className="sp-table-wrap">
          <table className="sp-table">
            <thead>
              <tr><th>Book ID</th><th>Title</th><th>Issue Date</th><th>Due Date</th><th>Fine</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {books.map((b) => (
                <tr key={b.id}>
                  <td><code>{b.id}</code></td>
                  <td><strong>{b.title}</strong></td>
                  <td>{b.issueDate}</td>
                  <td>{b.dueDate}</td>
                  <td>{b.fine > 0 ? `₹${b.fine}` : "₹0"}</td>
                  <td><span className="sp-pill">{b.renewalStatus}</span></td>
                  <td>
                    <button
                      type="button"
                      className="sp-btn sp-btn-primary sp-btn-sm"
                      disabled={b.renewalStatus === "Renewal Requested"}
                      onClick={() => renewBook(b.id)}
                    >
                      {b.renewalStatus === "Renewal Requested" ? "Requested" : "Renew"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
