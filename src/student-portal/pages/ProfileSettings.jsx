import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function ProfileSettings({ mode = "profile" }) {
  const { student, prefs, setPrefs, logout } = useStudentPortal();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const navigate = useNavigate();

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    if (newPassword.length < 8) {
      setPwErr("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("New passwords do not match.");
      return;
    }
    setPwBusy(true);
    try {
      const res = await api("/auth/change-password", {
        role: "student",
        method: "POST",
        body: { currentPassword, newPassword, confirmPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwMsg(res?.message || "Password changed successfully. Please sign in again.");
      window.setTimeout(() => {
        logout();
        navigate("/student-portal/login");
      }, 1500);
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="sp-page">
      <div className="sp-page-header">
        <div>
          <h1>{mode === "settings" ? "Portal Settings" : "My Profile"}</h1>
          <p>{mode === "settings" ? "Alerts, password and sign out." : "Academic, contact and guardian details."}</p>
        </div>
      </div>

      {mode !== "settings" ? (
        <>
          <section className="sp-card sp-id-card">
            <img src={student.photo} alt={student.name} />
            <div>
              <h2>{student.name}</h2>
              <p>{student.usn} · {student.department}</p>
              <span className="sp-pill">{student.status}</span>
            </div>
          </section>
          <div className="sp-two-col">
            {[
              ["Academic Details", [["USN", student.usn], ["Department", student.department], ["Semester", student.semester], ["Section", student.section], ["Academic Year", student.academicYear], ["Mentor", student.mentor]]],
              ["Contact & Guardian", [["College Email", student.email], ["Phone", student.phone], ["Guardian", student.guardianName], ["Relation", student.guardianRelation], ["Guardian Phone", student.guardianPhone]]],
            ].map(([title, rows]) => (
              <section className="sp-card" key={title}>
                <h2>{title}</h2>
                <table className="sp-table sp-detail-table">
                  <tbody>
                    {rows.map(([k, v]) => (
                      <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ))}
          </div>
        </>
      ) : (
        <section className="sp-card">
          <h2>Preferences &amp; Security</h2>
          <div className="sp-form">
            <label className="sp-checkbox">
              <input type="checkbox" checked={prefs.emailAlerts} onChange={(e) => setPrefs({ ...prefs, emailAlerts: e.target.checked })} />
              <span>Email &amp; Academic Alerts</span>
            </label>
            <label className="sp-checkbox">
              <input type="checkbox" checked={prefs.attendanceWarnings} onChange={(e) => setPrefs({ ...prefs, attendanceWarnings: e.target.checked })} />
              <span>Attendance Shortage Warnings</span>
            </label>
            <label className="sp-checkbox">
              <input type="checkbox" checked={prefs.examUpdates} onChange={(e) => setPrefs({ ...prefs, examUpdates: e.target.checked })} />
              <span>Examination &amp; Result Notifications</span>
            </label>
          </div>

          <hr className="sp-divider" />

          <form onSubmit={handlePasswordChange} className="sp-form">
            <h3>Change Password</h3>
            <div className="sp-field">
              <label htmlFor="sp-curr-pw">Current Password</label>
              <input id="sp-curr-pw" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Enter current password" required />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-new-pw">New Password (min 8 characters)</label>
              <input id="sp-new-pw" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" required />
            </div>
            <div className="sp-field">
              <label htmlFor="sp-conf-pw">Confirm New Password</label>
              <input id="sp-conf-pw" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" required />
            </div>
            {pwErr && <div className="sp-alert sp-alert-error">{pwErr}</div>}
            {pwMsg && <div className="sp-alert sp-alert-success">{pwMsg}</div>}
            <div className="sp-btn-group">
              <button type="submit" className="sp-btn sp-btn-primary" disabled={pwBusy}>{pwBusy ? "Updating..." : "Update Password"}</button>
              <button type="button" className="sp-btn sp-btn-ghost" onClick={() => { logout(); navigate("/student-portal/login"); }}>
                Logout
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
