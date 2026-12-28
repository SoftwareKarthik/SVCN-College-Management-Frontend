import ChangePassword from "../../components/common/ChangePassword";
import { useNavigate } from "react-router-dom";
import { useParentPortal } from "../context/ParentPortalContext";

export default function ParentProfile() {
  const { parentEmail, student, logout } = useParentPortal();
  const navigate = useNavigate();

  return (
    <div className="sp-page sp-fade-in">
      <div className="sp-page-header"><div><h1>Parent Profile &amp; Settings</h1><p>Verified guardian details and linked student record.</p></div></div>
      <section className="sp-card">
        <div className="sp-profile-kv">
          <div><span>Parent / Guardian Name</span><strong>{student.guardianName}</strong></div>
          <div><span>Relationship</span><strong>{student.guardianRelation}</strong></div>
          <div><span>Email</span><strong>{parentEmail}</strong></div>
          <div><span>Linked Student</span><strong>{student.name} ({student.usn})</strong></div>
          <div><span>Verification Status</span><strong className="sp-status-pill sp-status-good">Verified</strong></div>
        </div>
        <div style={{ marginTop: 18 }}>
          <button type="button" className="sp-btn sp-btn-primary" onClick={() => { logout(); navigate("/parent-portal/login"); }}>
            Secure Logout
          </button>
        </div>
        <ChangePassword role="parent" />
      </section>
    </div>
  );
}
