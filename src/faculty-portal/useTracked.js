import { useFacultyPortal } from "./context/FacultyPortalContext";

const PRESENT = ["Present", "On Duty", "Approved Leave"];

// Per-student attendance worked out from the sessions faculty actually submitted.
export function useTracked() {
  const { students = [], attendanceSessions = {} } = useFacultyPortal();
  const sessions = Object.values(attendanceSessions)
    .filter((s) => s.submissionStatus === "Final" && s.classStatus === "Conducted")
    .sort((a, b) => b.date.localeCompare(a.date));
  return students.map((st) => {
    const dailyRecords = sessions
      .filter((s) => s.records?.[st.usn])
      .map((s) => ({ date: s.date, subject: s.subject, code: s.subject, session: s.period, status: s.records[st.usn] }));
    const subjects = {};
    for (const r of dailyRecords) {
      const row = (subjects[r.code] ??= { code: r.code, name: r.code, conducted: 0, attended: 0 });
      row.conducted += 1;
      if (PRESENT.includes(r.status)) row.attended += 1;
    }
    const attended = dailyRecords.filter((r) => PRESENT.includes(r.status)).length;
    const firstPresent = dailyRecords.findIndex((r) => r.status !== "Absent");
    return {
      ...st,
      dailyRecords,
      subjects: Object.values(subjects),
      // No classes yet counts as 100 so nobody is flagged without data.
      overallPct: dailyRecords.length ? Math.round((attended / dailyRecords.length) * 100) : 100,
      consecutiveAbsences: firstPresent < 0 ? dailyRecords.length : firstPresent,
    };
  });
}
