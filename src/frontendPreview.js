export const PREVIEW_MODE = import.meta.env.VITE_SVCN_API_MODE !== "connected";

const password = "Preview2026";
const profile = {
  name: "Demo Student",
  usn: "SVCN-DEMO-001",
  email: "student@example.test",
  department: "Computer Science and Engineering",
  branch: "B.Tech.",
  semester: 3,
  section: "A",
};
const faculty = {
  name: "Demo Faculty",
  email: "faculty@example.test",
  employeeId: "SVCN-DEMO-F01",
  assignedSection: "A",
  department: profile.department,
};
const sampleFees = { totalFee: 0, paidAmount: 0, pendingAmount: 0, dueDate: "", history: [] };
const emptyMessage = "This frontend preview uses sample data. This action requires the SVCN backend.";
const attendance = { overallPercentage: 0, totalClasses: 0, attendedClasses: 0, subjects: [], monthly: [], history: [] };

export function previewResponse(path, { role, method, body, token }) {
  if (path === "/auth/login" && method === "POST") {
    if (["student", "parent", "faculty", "hod", "admin", "recruiter"].includes(body?.role)
      && body.email?.trim().toLowerCase() === `${body.role}@example.test`
      && body.password === password) {
      return { token: `svcn-preview-${body.role}` };
    }
    throw new Error("Use the preview email for this role and the password shown above.");
  }
  if (method !== "GET" || token !== `svcn-preview-${role}`) throw new Error(emptyMessage);

  switch (path) {
    case "/student/state":
      return { profile, attendance, fees: sampleFees };
    case "/faculty/state":
      return { profile: faculty, students: [profile] };
    case "/parent/state":
      return { studentProfile: profile, parentName: "Demo Parent", parentEmail: "parent@example.test", feeSummary: sampleFees };
    case "/hod/dashboard":
      return { department: profile.department, stats: { students: 1, faculty: 1 }, students: [profile], faculty: [faculty] };
    case "/erp":
      return {};
    case "/upi/info":
      return { upiId: "", payeeName: "", qr: "", examFee: 0 };
    case "/upi/admin/settings":
      return { upiId: "", payeeName: "", qr: "", examFee: 0 };
    default:
      if (role === "admin" && /^(\/erp\/admin\/|\/records\/|\/upi\/admin\/submissions$)/.test(path)) return [];
      throw new Error(emptyMessage);
  }
}
