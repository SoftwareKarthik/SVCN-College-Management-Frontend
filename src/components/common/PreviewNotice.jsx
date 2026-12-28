import { useLocation } from "react-router-dom";
import { PREVIEW_MODE } from "../../frontendPreview";

export default function PreviewNotice() {
  const { pathname } = useLocation();
  const [, portal] = pathname.split("/");
  const roles = {
    "student-portal": "student",
    "parent-portal": "parent",
    "faculty-portal": "faculty",
    "hod-portal": "hod",
    "erp-admin": "admin",
    "erp-recruiter": "recruiter",
  };
  const role = roles[portal];
  if (!PREVIEW_MODE || !role) return null;
  return (
    <aside className="svcn-preview-notice" aria-label="Frontend preview">
      <strong>Frontend preview</strong>
      <span>{role}@example.test · Password Preview2026 · Sample data</span>
    </aside>
  );
}
