import { useState } from "react";
import { useFacultyPortal } from "../context/FacultyPortalContext";
import { DAYS, todayName } from "../../student-portal/data/days";

export default function FacultyTimetable() {
  const { timetable = [] } = useFacultyPortal();
  const [day, setDay] = useState(DAYS.includes(todayName()) ? todayName() : "Monday");
  const slots = timetable.filter((s) => s.day === day).sort((a, b) => a.period - b.period);

  return (
    <div className="fp-page">
      <div className="fp-page-head">
        <div><h1>My Timetable</h1><p>Weekly teaching &amp; lab schedule.</p></div>
      </div>
      <div className="fp-tabs">
        {DAYS.map((d) => (
          <button key={d} type="button" className={`fp-tab ${day === d ? "is-active" : ""}`} onClick={() => setDay(d)}>{d}</button>
        ))}
      </div>
      <section className="fp-card">
        <h3>{day} Schedule</h3>
        {slots.length === 0 ? (
          <p>No classes published for this day.</p>
        ) : (
          <div className="fp-table-wrap">
            <table className="fp-table">
              <thead><tr><th>Time</th><th>Subject</th><th>Class</th><th>Room</th></tr></thead>
              <tbody>
                {slots.map((s, i) => (
                  <tr key={i}>
                    <td>{s.time}</td>
                    <td><strong>{s.subject}</strong></td>
                    <td>Sem {s.semester} · {s.section}</td>
                    <td>{s.room}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
