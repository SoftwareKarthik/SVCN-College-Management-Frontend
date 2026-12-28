import { useMemo, useState } from "react";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getTermLabel(monthIndex) {
  return monthIndex >= 7 ? "ODD Term" : "EVEN Term";
}

export default function LiveCalendar({ events = [] }) {
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const monthLabel = viewDate.toLocaleString("en-IN", { month: "long", year: "numeric" });
  const termLabel = getTermLabel(month);

  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDayOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const eventsByDay = useMemo(() => {
    const map = new Map();
    for (const ev of events) {
      const parsed = new Date(ev.date);
      if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() === year && parsed.getMonth() === month) {
        const day = parsed.getDate();
        if (!map.has(day)) map.set(day, []);
        map.get(day).push(ev);
      }
    }
    return map;
  }, [events, year, month]);

  const selectedEvents = selectedDay ? eventsByDay.get(selectedDay) || [] : [];

  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 16,
        padding: 20,
        border: "1px solid #e2e8f0",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
        maxWidth: 360,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => { setViewDate(new Date(year, month - 1, 1)); setSelectedDay(null); }}
            style={{ border: "1px solid #e2e8f0", background: "#f8fafc", borderRadius: 8, width: 28, height: 28, cursor: "pointer" }}
          >
            ‹
          </button>
          <strong style={{ fontSize: "1.05rem", color: "#0f172a" }}>{monthLabel}</strong>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => { setViewDate(new Date(year, month + 1, 1)); setSelectedDay(null); }}
            style={{ border: "1px solid #e2e8f0", background: "#f8fafc", borderRadius: 8, width: 28, height: 28, cursor: "pointer" }}
          >
            ›
          </button>
        </div>
        <span
          style={{
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "#4f46e5",
            border: "1px solid #c7d2fe",
            background: "#eef2ff",
            padding: "4px 10px",
            borderRadius: 8,
          }}
        >
          {termLabel}
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, textAlign: "center", marginBottom: 8 }}>
        {WEEKDAYS.map((w, idx) => (
          <span key={idx} style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b" }}>
            {w}
          </span>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6, textAlign: "center" }}>
        {cells.map((day, idx) => {
          if (!day) return <span key={`empty-${idx}`} />;
          const isToday = isCurrentMonth && day === today.getDate();
          const isSelected = day === selectedDay;
          const hasEvent = eventsByDay.has(day);
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              style={{
                height: 36,
                borderRadius: 8,
                border: isSelected && !isToday ? "1px solid #4f46e5" : "none",
                background: isToday ? "#4f46e5" : isSelected ? "#eef2ff" : "transparent",
                color: isToday ? "#fff" : "#334155",
                fontWeight: isToday || hasEvent ? 700 : 500,
                cursor: "pointer",
                position: "relative",
              }}
            >
              {day}
              {hasEvent && (
                <span
                  style={{
                    position: "absolute",
                    bottom: 4,
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: isToday ? "#fff" : "#4f46e5",
                  }}
                />
              )}
            </button>
          );
        })}
      </div>

      {selectedEvents.length > 0 && (
        <div style={{ marginTop: 14, paddingTop: 12, borderTop: "1px solid #e2e8f0", fontSize: "0.85rem" }}>
          {selectedEvents.map((ev) => (
            <div key={ev.title} style={{ marginBottom: 4 }}>
              <strong style={{ color: "#0f172a" }}>{ev.title}</strong>
              <div style={{ color: "#64748b", fontSize: "0.78rem" }}>{ev.category}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
