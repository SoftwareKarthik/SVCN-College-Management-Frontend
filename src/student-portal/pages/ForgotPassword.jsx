import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { api } from "../../api";

const ROLE_META = {
  student: { label: "Student", loginPath: "/student-portal/login" },
  faculty: { label: "Faculty", loginPath: "/faculty-portal/login" },
  parent: { label: "Parent", loginPath: "/parent-portal/login" },
  hod: { label: "HOD", loginPath: "/hod-portal/login" },
  admin: { label: "Admin", loginPath: "/erp-admin" },
};

export default function ForgotPassword() {
  const [params] = useSearchParams();
  const initialRole = ROLE_META[params.get("role")] ? params.get("role") : "student";
  const activate = params.get("activate") || "";
  const [role, setRole] = useState(initialRole);
  const [step, setStep] = useState(activate ? 2 : 1);
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(activate);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [serverMessage, setServerMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const meta = ROLE_META[role] || ROLE_META.student;

  const handleRequestToken = async (e) => {
    e.preventDefault();
    setError("");
    setServerMessage("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid registered email address.");
      return;
    }
    setBusy(true);
    try {
      const res = await api("/auth/forgot-password", {
        method: "POST",
        body: { role, email: cleanEmail },
      });
      setServerMessage(res?.message || "If an account exists, a reset token has been generated.");
      if (res?.resetToken) setToken(res.resetToken);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    if (!token.trim()) return setError("Please enter the OTP.");
    if (newPassword.length < 8) return setError("New password must be at least 8 characters.");
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");
    setBusy(true);
    try {
      const res = await api(activate ? "/auth/activate" : "/auth/reset-password", {
        method: "POST",
        body: activate
          ? { token: activate, password: newPassword, confirmPassword }
          : { role, email: email.trim().toLowerCase(), token: token.trim(), newPassword, confirmPassword },
      });
      setServerMessage(res?.message || "Password reset successfully.");
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sp-auth-shell">
      <div className="sp-auth-visual">
        <img src="/img/svcn-campus-placeholder.svg" alt="SVCN Campus" className="sp-auth-bg" />
        <div className="sp-auth-overlay" />
        <div className="sp-auth-visual-content">
          <Link to={meta.loginPath} className="sp-auth-back">
            <Icon name="prev" /> Back to {meta.label} Login
          </Link>
          <div className="sp-auth-brand">
            <img src="/img/svcn-official-banner.png" alt="SVCN Logo" className="sp-auth-logo" />
          </div>
          <h1>Account &amp; Password Recovery</h1>
          <p className="sp-auth-tagline">
            Securely request a password reset OTP and set a new password for your SVCN portal account.
          </p>
        </div>
      </div>

      <div className="sp-auth-form-pane">
        <div className="sp-auth-card">
          <div className="sp-auth-card-head">
            <span className="sp-pill">Step {step} of 3 · {meta.label} Portal</span>
            <h2>{activate ? "Activate Account" : "Forgot Password"}</h2>
            <p>Verify your registered account email to reset your password.</p>
          </div>

          {step === 1 && (
            <form onSubmit={handleRequestToken} className="sp-form">
              <div className="sp-field">
                <label htmlFor="fp-role">Portal Role</label>
                <select id="fp-role" value={role} onChange={(e) => setRole(e.target.value)}>
                  {Object.entries(ROLE_META).map(([key, info]) => (
                    <option key={key} value={key}>{info.label}</option>
                  ))}
                </select>
              </div>
              <div className="sp-field">
                <label htmlFor="fp-email">Registered Email</label>
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@svcn.ac.in"
                  required
                />
              </div>
              {error && <div className="sp-alert sp-alert-error">{error}</div>}
              <button type="submit" className="sp-btn sp-btn-primary sp-btn-full" disabled={busy}>
                {busy ? "Sending..." : "Send OTP"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleResetPassword} className="sp-form">
              {serverMessage && <div className="sp-alert sp-alert-success">{serverMessage}</div>}
              <div className="sp-field">
                <label htmlFor="fp-token">{activate ? "Activation Code" : "6-digit OTP"}</label>
                <input
                  id="fp-token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder={activate ? "" : "Enter OTP from your email"}
                  required
                />
              </div>
              <div className="sp-field">
                <label htmlFor="fp-new-pw">New Password (min 8 characters)</label>
                <input
                  id="fp-new-pw"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
              <div className="sp-field">
                <label htmlFor="fp-confirm-pw">Confirm New Password</label>
                <input
                  id="fp-confirm-pw"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
              {error && <div className="sp-alert sp-alert-error">{error}</div>}
              <div className="sp-btn-group">
                <button type="button" className="sp-btn sp-btn-ghost" onClick={() => { setStep(1); setError(""); }}>
                  Back
                </button>
                <button type="submit" className="sp-btn sp-btn-primary" disabled={busy}>
                  {busy ? "Resetting..." : "Reset Password"}
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="sp-form">
              <div className="sp-alert sp-alert-success">
                <strong>{serverMessage || "Password reset successfully."}</strong>
                <p>You can now sign in with your new password.</p>
              </div>
              <Link to={meta.loginPath} className="sp-btn sp-btn-primary sp-btn-full">
                Return to {meta.label} Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
