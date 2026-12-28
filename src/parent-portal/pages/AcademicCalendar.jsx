import LiveCalendar from "../../components/common/LiveCalendar";
import { useEvents } from "../../components/common/useEvents";

export default function AcademicCalendar() {
  const events = useEvents().map((e) => ({ ...e, category: e.type }));
  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header"><div><h1>Academic Calendar</h1><p>Holidays, examinations, placements and academic milestones.</p></div></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20, alignItems: "start" }}>
        <LiveCalendar events={events} />
        <section className="sp-card">
          {events.length === 0 && <p>No events published yet.</p>}
          <div className="sp-compact-list">
            {events.map((ev) => (
              <div key={ev.id} className="sp-compact-row">
                <div><strong>{ev.title}</strong><small>{ev.category}</small></div>
                <span className="sp-pill">{ev.date}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
