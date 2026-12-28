import { useState } from "react";
import { api, clearToken } from "../../api";

const FIELDS = [
  ["currentPassword", "Current password"],
  ["newPassword", "New password (min 8 characters)"],
  ["confirmPassword", "Confirm new password"],
];
const EMPTY = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function ChangePassword({ role }) {
  const [values, setValues] = useState(EMPTY);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const res = await api("/auth/change-password", { role, method: "POST", body: values });
      setValues(EMPTY);
      setMessage(res.message);
      window.setTimeout(() => {
        clearToken(role);
        window.dispatchEvent(new CustomEvent("svcn-signed-out", { detail: role }));
      }, 1500);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="sp-form" style={{ marginTop: 18, maxWidth: 420 }}>
      <h3>Change Password</h3>
      {FIELDS.map(([name, label]) => (
        <label className="sp-field" key={name}>
          {label}
          <input type="password" required value={values[name]} onChange={(e) => setValues({ ...values, [name]: e.target.value })} />
        </label>
      ))}
      {message && <p role="status">{message}</p>}
      <button type="submit" className="sp-btn sp-btn-primary" disabled={busy}>{busy ? "Updating..." : "Update Password"}</button>
    </form>
  );
}
