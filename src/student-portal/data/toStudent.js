const initials = (name) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#525fe1"/><text x="48" y="60" font-size="36" text-anchor="middle" fill="#fff" font-family="sans-serif">${String(name || "S").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase().replace(/[^\p{L}\p{N}]/gu, "")}</text></svg>`
  )}`;

// Builds the display profile only from what is stored for this student.
export function toStudent(profile) {
  const p = profile || {};
  const year = new Date().getMonth() >= 6 ? new Date().getFullYear() : new Date().getFullYear() - 1;
  return {
    ...p,
    name: p.name || "",
    usn: p.usn || "",
    email: p.email || "",
    department: p.department || "",
    branch: p.branch || p.course || "B.Tech.",
    semester: p.semester || "",
    section: p.section || "",
    academicYear: p.academicYear || `${year}–${year + 1}`,
    mentor: p.mentor || "Not assigned",
    hod: p.hod || "Head of Department",
    hodEmail: p.hodEmail || "",
    phone: p.phone || "—",
    guardianName: p.guardianName || p.parentName || "—",
    guardianPhone: p.guardianPhone || p.parentPhone || "—",
    guardianRelation: p.guardianRelation || "Guardian",
    photo: p.photo || initials(p.name),
    status: p.isActive === false ? "Inactive" : "Active",
  };
}
