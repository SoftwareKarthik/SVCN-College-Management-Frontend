import { useEvents } from "../../components/common/useEvents";

export default function FacultyExams() {
  const exams = useEvents("Exam");
  return (
    <div className="fp-page">
      <div className="fp-page-head"><div><h1>Examinations</h1><p>Published examination schedule.</p></div></div>
      <section className="fp-card">
        {exams.length === 0 ? <p>No exams published yet.</p> : (
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Exam</th><th>Date</th><th>Details</th></tr></thead>
              <tbody>{exams.map((e) => <tr key={e.id}><td><strong>{e.title}</strong></td><td>{e.date}</td><td>{e.details}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
