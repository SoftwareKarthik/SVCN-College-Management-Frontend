import { PREVIEW_MODE } from "../../frontendPreview";
import { Navigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { signIn } from "../../api";
import { useFacultyPortal } from "../context/FacultyPortalContext";

export default function FacultyLogin() {
  const [params] = useSearchParams();
  const activate = params.get("activate");
  if (activate) return <Navigate to={`/student-portal/forgot-password?role=faculty&activate=${encodeURIComponent(activate)}`} replace />;
  return <LoginForm />;
}

function LoginForm() {
  const navigate = useNavigate();
  const { login } = useFacultyPortal();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !(PREVIEW_MODE ? trimmed === "faculty@example.test" : trimmed.endsWith("@svcn.ac.in"))) {
      setError(PREVIEW_MODE ? "Use faculty@example.test for the preview." : "Enter a valid SVCN faculty email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    signIn("faculty", trimmed, password)
      .then(() => {
        login();
        navigate("/faculty-portal/dashboard");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  return (
    <div className="fp-auth-shell">
      <div className="fp-auth-visual">
        <img src="/img/svcn-campus-placeholder.svg" alt="SVCN Campus" className="fp-auth-bg" />
        <div className="fp-auth-overlay" />
        <span className="fp-auth-orb fp-auth-orb-1" aria-hidden="true" />
        <span className="fp-auth-orb fp-auth-orb-2" aria-hidden="true" />
        <div className="fp-auth-visual-inner">
          <Link to="/" className="fp-auth-back">
            <Icon name="prev" /> Back to SVCN Website
          </Link>
          <img src="/img/svcn-official-banner.png" alt="SVCN Logo" className="fp-auth-logo" />
          <h1>SVCN Faculty Portal</h1>
          <p>
            Manage classes, attendance, internal assessments, Class Teacher mentoring, and academic schedules in one unified ERP workspace.
          </p>
          <div className="fp-auth-badges">
            <span>NAAC A+</span>
            <span>JNTUA Autonomous</span>
            <span>Nellore</span>
          </div>
        </div>
      </div>

      <div className="fp-auth-pane">
        <div className="fp-auth-card">
          <span className="fp-pill">Faculty ERP · Demo</span>
          <h2>Faculty Sign In</h2>
          <p className="fp-muted">Sign in with your SVCN faculty email address.</p>

          <form onSubmit={handleSubmit} className="fp-form" noValidate>
            <div className="fp-field">
              <label htmlFor="fp-login-email">College Email</label>
              <input
                id="fp-login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@svcn.ac.in"
              />
            </div>

            <div className="fp-field">
              <label htmlFor="fp-login-pw">Password</label>
              <div className="fp-pw-wrap">
                <input
                  id="fp-login-pw"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" className="fp-eye-btn" onClick={() => setShowPw((v) => !v)}>
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="fp-form-row">
              <label className="fp-checkbox">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span>Remember Me</span>
              </label>
              <Link to="/student-portal/forgot-password?role=faculty" className="fp-link-btn">
                Forgot Password?
              </Link>
            </div>

            {error && <div className="fp-alert-error">{error}</div>}

            <button type="submit" className="fp-btn fp-btn-primary fp-btn-full" disabled={loading}>
              {loading ? "Signing In..." : "Login to Faculty Portal"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
