import { useState } from "react";
import { useStudentPortal } from "../context/StudentPortalContext";
import { DAYS, todayName } from "../data/days";

export default function Timetable() {
  const { timetable } = useStudentPortal();
  const today = todayName();
  const [selectedDay, setSelectedDay] = useState(DAYS.includes(today) ? today : "Monday");
  const slots = timetable.find((d) => d.day === selectedDay)?.slots || [];

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>Timetable &amp; Academic Schedule</h1>
          <p>Weekly class schedule for your department, semester and section.</p>
        </div>
        <span className="sp-pill">Today: {today}</span>
      </div>

      <div className="sp-tabs">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            className={`sp-tab ${selectedDay === day ? "is-active" : ""} ${day === today ? "is-today" : ""}`}
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </button>
        ))}
      </div>

      <section className="sp-card">
        <h2>{selectedDay} Schedule</h2>
        {slots.length === 0 ? (
          <p>No timetable has been published for this day.</p>
        ) : (
          <div className="sp-table-wrap" key={selectedDay}>
            <table className="sp-table sp-timetable">
              <thead>
                <tr><th>Time</th><th>Subject</th><th>Faculty</th><th>Room</th></tr>
              </thead>
              <tbody>
                {slots.map((slot, idx) => (
                  <tr key={idx}>
                    <td>{slot.time}</td>
                    <td><strong>{slot.subject}</strong></td>
                    <td>{slot.facultyName || "—"}</td>
                    <td>{slot.room || "—"}</td>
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
