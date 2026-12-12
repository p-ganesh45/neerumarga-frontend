
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

import api from "../services/api";
import "./ResetPassword.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!token) {
      setError("Invalid password reset link. Please request a new link.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/reset-password", {
        token,
        newPassword,
      });

      setMessage(
        response.data || "Password reset successfully."
      );

      setNewPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/", { replace: true });
      }, 2000);

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to reset password. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-card">

        <div className="reset-brand">
          <div className="reset-logo">
            <LockKeyhole size={30} />
          </div>

          <h1>NeeruMarga AI</h1>
          <p>Smart Canal & Water Management</p>
        </div>

        <div className="reset-content">

          <h2>Reset Password</h2>

          <p className="reset-description">
            Create a new secure password for your account.
          </p>

          {!token && (
            <div className="reset-error">
              Invalid or missing reset token.
              <br />
              Please request a new password reset link.
            </div>
          )}

          {message && (
            <div className="reset-success">
              <CheckCircle size={19} />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="reset-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <label htmlFor="new-password">
              New Password
            </label>

            <div className="reset-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
                disabled={!token || loading}
              />

              <button
                type="button"
                className="reset-eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label htmlFor="confirm-password">
              Confirm New Password
            </label>

            <div className="reset-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                disabled={!token || loading}
              />

              <button
                type="button"
                className="reset-eye-button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showConfirmPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>
            </div>

            <p className="reset-hint">
              Use at least 8 characters.
            </p>

            <button
              type="submit"
              className="reset-submit"
              disabled={!token || loading || !!message}
            >
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>

          </form>

          <Link to="/" className="reset-back">
            <ArrowLeft size={17} />
            Back to Login
          </Link>

        </div>

        <div className="reset-footer">
          <p>Developed by NULL POINTERS Team</p>
          <p>© 2026 NeeruMarga AI. All rights reserved.</p>
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;
