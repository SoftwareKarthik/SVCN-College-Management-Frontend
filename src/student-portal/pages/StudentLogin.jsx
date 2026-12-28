import { PREVIEW_MODE } from "../../frontendPreview";
import { Navigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "../../components/common/Icon";
import { api, setToken, signIn } from "../../api";
import { useStudentPortal } from "../context/StudentPortalContext";

export default function StudentLogin() {
  const [params] = useSearchParams();
  const activate = params.get("activate");
  if (activate) return <Navigate to={`/student-portal/forgot-password?role=student&activate=${encodeURIComponent(activate)}`} replace />;
  return <LoginForm />;
}

function LoginForm() {
  const navigate = useNavigate();
  const { login } = useStudentPortal();
  const [isSignup, setIsSignup] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");

  const verifyOtp = () => {
    setError("");
    api("/auth/verify-email", { method: "POST", body: { email: email.trim().toLowerCase(), otp: otp.trim() } })
      .then(() => {
        setOtpStep(false);
        setIsSignup(false);
        setSuccess("Email verified. You can sign in now.");
      })
      .catch((err) => setError(err.message));
  };
  const [name, setName] = useState("");
  const [usn, setUsn] = useState("");
  const [department, setDepartment] = useState("Computer Science & Engineering");
  const [semester, setSemester] = useState("1st Semester");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !(PREVIEW_MODE && !isSignup ? trimmedEmail === "student@example.test" : /^[^\s@]+@svcn\.ac\.in$/.test(trimmedEmail))) {
      setError(PREVIEW_MODE && !isSignup ? "Use student@example.test for the preview." : "Enter a valid SVCN college email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    if (isSignup) {
      if (!name.trim() || !usn.trim()) {
        setLoading(false);
        setError("Please enter your full name and USN.");
        return;
      }
      if (password.length < 8) {
        setLoading(false);
        setError("Password must be at least 8 characters long.");
        return;
      }
      api("/auth/student/signup", {
        method: "POST",
        body: { name: name.trim(), usn: usn.trim().toUpperCase(), email: trimmedEmail, password, department, semester },
      })
        .then((data) => {
          if (data.verify) return setOtpStep(true);
          setToken("student", data.token);
          setSuccess("Account created! Redirecting to your Student Dashboard...");
          login();
          window.setTimeout(() => navigate("/student-portal/dashboard"), 450);
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
      return;
    }

    signIn("student", trimmedEmail, password)
      .then(() => {
        setSuccess("Sign-in successful. Redirecting to your Student Dashboard...");
        login();
        window.setTimeout(() => navigate("/student-portal/dashboard"), 450);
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
          <h1>SVCN Student Portal</h1>
          <p>
            Your unified academic companion for attendance, timetables, autonomous results, study materials, and campus services.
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
          <span className="fp-pill">Student Portal · Demo</span>
          <h2>{isSignup ? "New Student Registration" : "Student Sign In"}</h2>
          <p className="fp-muted">
            {isSignup ? "Create your SVCN student account." : "Sign in with your SVCN college email address."}
          </p>

          <form onSubmit={handleSubmit} className="fp-form" noValidate>
            {isSignup && (
              <>
                <div className="fp-field">
                  <label htmlFor="sp-name">Full Name</label>
                  <input
                    id="sp-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="fp-field">
                  <label htmlFor="sp-usn">USN</label>
                  <input
                    id="sp-usn"
                    type="text"
                    value={usn}
                    onChange={(e) => setUsn(e.target.value)}
                    placeholder="e.g. SVCN-STUDENT-ID"
                  />
                </div>
                <div className="fp-field">
                  <label htmlFor="sp-dept">Department</label>
                  <select id="sp-dept" value={department} onChange={(e) => setDepartment(e.target.value)}>
                    <option>Computer Science & Engineering</option>
                    <option>Information Science & Engineering</option>
                    <option>Electronics & Communication Engineering</option>
                    <option>Electrical & Electronics Engineering</option>
                    <option>Mechanical Engineering</option>
                    <option>Civil Engineering</option>
                    <option>CSE (AI & ML)</option>
                    <option>CSE (Data Science)</option>
                    <option>MCA</option>
                    <option>MBA</option>
                  </select>
                </div>
                <div className="fp-field">
                  <label htmlFor="sp-sem">Semester</label>
                  <select id="sp-sem" value={semester} onChange={(e) => setSemester(e.target.value)}>
                    {["1st Semester", "2nd Semester", "3rd Semester", "4th Semester", "5th Semester", "6th Semester", "7th Semester", "8th Semester"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <div className="fp-field">
              <label htmlFor="sp-email">College Email</label>
              <input
                id="sp-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="usn.name@svcn.ac.in"
                autoComplete="email"
              />
            </div>

            <div className="fp-field">
              <label htmlFor="sp-password">Password</label>
              <div className="fp-pw-wrap">
                <input
                  id="sp-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button type="button" className="fp-eye-btn" onClick={() => setShowPassword((v) => !v)}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="fp-form-row">
              {!isSignup && (
                <>
                  <label className="fp-checkbox">
                    <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                    <span>Remember Me</span>
                  </label>
                  <Link to="/student-portal/forgot-password" className="fp-link-btn">
                    Forgot Password?
                  </Link>
                </>
              )}
              <button
                type="button"
                className="fp-link-btn"
                onClick={() => {
                  setIsSignup((v) => !v);
                  setError("");
                  setSuccess("");
                  if (!isSignup) {
                    setEmail("");
                    setPassword("");
                  } else {
                    setEmail("");
                    setPassword("");
                  }
                }}
              >
                {isSignup ? "Already registered? Sign In" : "New Student? Register"}
              </button>
            </div>

            {error && <div className="fp-alert-error" role="alert">{error}</div>}
            {success && <div className="fp-alert-success" role="status">{success}</div>}

            {otpStep && (
              <div className="fp-field">
                <label htmlFor="sp-otp">6-digit OTP sent to your email (valid 10 minutes)</label>
                <input id="sp-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} />
                <button type="button" className="fp-btn fp-btn-primary fp-btn-full" onClick={verifyOtp}>Verify OTP</button>
              </div>
            )}
            <button type="submit" className="fp-btn fp-btn-primary fp-btn-full" disabled={loading}>
              {loading ? "Signing In..." : "Login to Student Portal"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
