import { useFacultyPortal } from "./context/FacultyPortalContext";

// The faculty member's classes, taken from the published timetable.
export function useClasses() {
  const { timetable = [], students = [] } = useFacultyPortal();
  const map = new Map();
  for (const s of timetable) {
    const key = `${s.subjectCode}|${s.semester}|${s.section}`;
    const row = map.get(key) || {
      key, code: s.subjectCode, subject: s.subject, sem: `Sem ${s.semester}`, section: s.section, room: s.room, days: new Set(),
      students: students.filter((x) => x.semester === s.semester && x.section === s.section).length,
    };
    row.days.add(s.day.slice(0, 3));
    map.set(key, row);
  }
  return [...map.values()].map((r) => ({ ...r, schedule: [...r.days].join(", ") }));
}
