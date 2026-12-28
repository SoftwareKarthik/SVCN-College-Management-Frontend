import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { api, setToken } from "../../api";
import { useParentPortal } from "../context/ParentPortalContext";

const EMPTY = { name: "", email: "", password: "", confirm: "", studentEmail: "", studentUsn: "", phone: "", inviteToken: "" };

export default function ParentAuth({ signup = false }) {
  // Remount on mode change so no typed values or errors carry over.
  return <AuthScreen key={signup ? "signup" : "login"} signup={signup} />;
}

function AuthScreen({ signup }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login } = useParentPortal();
  const [form, setForm] = useState({ ...EMPTY, email: state?.email || "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const field = (key, label, type = "text", autoComplete, required = true) => (
    <div className="fp-field">
      <label htmlFor={`pp-${key}`}>{label}</label>
      <input
        id={`pp-${key}`}
        type={type}
        autoComplete={autoComplete}
        value={form[key]}
        onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
        required={required}
      />
    </div>
  );

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (signup) {
      if (form.password !== form.confirm) return setError("Passwords do not match.");
      if (!form.studentEmail.trim() && !form.studentUsn.trim()) {
        return setError("Please enter your child's college email or USN.");
      }
    }
    setBusy(true);
    try {
      const { name, email, password, studentEmail, studentUsn, phone, inviteToken } = form;
      if (signup) {
        const res = await api("/auth/parent/signup", {
          method: "POST",
          body: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            studentEmail: studentEmail.trim().toLowerCase() || undefined,
            studentUsn: studentUsn.trim().toUpperCase() || undefined,
            phone: phone.trim() || undefined,
            inviteToken: inviteToken.trim() || undefined,
          },
        });
        navigate("/parent-portal/login", { state: { email: email.trim().toLowerCase(), created: true, message: res?.message } });
      } else {
        const { token } = await api("/auth/login", {
          method: "POST",
          body: { role: "parent", email: email.trim().toLowerCase(), password },
        });
        setToken("parent", token);
        login();
        navigate("/parent-portal/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fp-auth-shell">
      <div className="fp-auth-visual">
        <img src="/img/svcn-campus-placeholder.svg" alt="SVCN Campus" className="fp-auth-bg" />
        <div className="fp-auth-overlay" />
        <div className="fp-auth-visual-inner">
          <Link to="/" className="fp-auth-back">
            <Icon name="prev" /> Back to SVCN Website
          </Link>
          <img src="/img/svcn-official-banner.png" alt="SVCN Logo" className="fp-auth-logo" />
          <h1>SVCN Parent Portal</h1>
          <p>Monitor attendance, results and fee payments, and communicate with the HOD.</p>
        </div>
      </div>

      <div className="fp-auth-pane">
        <div className="fp-auth-card">
          <h2>{signup ? "Parent Sign Up" : "Parent Sign In"}</h2>
          <p className="fp-muted">
            {signup ? "Create your parent account and link your child (subject to Admin approval unless you have an invite token)." : "Sign in with your registered parent email and password."}
          </p>
          {state?.created && !signup && (
            <div className="fp-alert-success">
              {state.message || "Account created. Please sign in after Admin approves your child link."}
            </div>
          )}

          <form onSubmit={submit} className="fp-form">
            {signup && field("name", "Your Name", "text", "name")}
            {field("email", "Your Email", "email", "email")}
            {field("password", signup ? "Password (min 8 characters)" : "Password", "password", signup ? "new-password" : "current-password")}
            {signup && (
              <>
                {field("confirm", "Confirm Password", "password", "new-password")}
                {field("studentUsn", "Child's USN (optional if email provided)", "text", "off", false)}
                {field("studentEmail", "Child's College Email (optional if USN provided)", "email", "off", false)}
                {field("phone", "Phone Number (optional)", "tel", "tel", false)}
                {field("inviteToken", "Admin Invitation Token (optional)", "text", "off", false)}
              </>
            )}
            {!signup && (
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <Link to="/student-portal/forgot-password?role=parent" className="fp-link-btn">Forgot Password?</Link>
              </div>
            )}
            {error && <div className="fp-alert-error">{error}</div>}
            <button type="submit" className="fp-btn fp-btn-primary fp-btn-full" disabled={busy}>
              {busy ? "Please wait..." : signup ? "Create Account" : "Sign In"}
            </button>
          </form>

          <p className="fp-muted">
            {signup ? "Already registered? " : "New parent? "}
            <Link to={signup ? "/parent-portal/login" : "/parent-portal/signup"}>{signup ? "Sign In" : "Sign Up"}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
