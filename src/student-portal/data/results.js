// Converts stored exam results (newest first) into the shape the pages display.
export function toResults(rows = []) {
  return {
    cgpa: rows[0]?.cgpa ?? "—",
    backlogs: rows.reduce((n, r) => n + (r.subjects || []).filter((s) => s.status === "Fail").length, 0),
    semesters: rows.map((r) => ({
      semester: `Semester ${r.semester}`,
      sgpa: r.sgpa ?? 0,
      publishedDate: r.publishedAt || "",
      credits: (r.subjects || []).reduce((n, s) => n + (s.credits || 0), 0),
      subjects: (r.subjects || []).map((s) => ({ ...s, cie: s.cie ?? s.internal ?? 0, see: s.see ?? s.external ?? 0 })),
    })),
  };
}
