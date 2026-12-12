
import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, Send } from "lucide-react";
import api from "../services/api";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/forgot-password", {
        email: email.trim(),
      });

      setMessage(
        response.data ||
        "If an account exists for this email, a password reset link will be sent."
      );

      setEmail("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Unable to process your request. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <div className="forgot-brand">
          <div className="forgot-logo">
            <Mail size={30} />
          </div>

          <h1>NeeruMarga AI</h1>
          <p>Smart Canal & Water Management</p>
        </div>

        <div className="forgot-content">
          <h2>Forgot Password?</h2>

          <p className="forgot-description">
            Enter your registered email address. If an account exists,
            we'll send you a secure password reset link.
          </p>

          {message && (
            <div className="forgot-success">
              {message}
            </div>
          )}

          {error && (
            <div className="forgot-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label htmlFor="forgot-email">
              Email Address
            </label>

            <div className="forgot-input-wrapper">
              <Mail size={19} />

              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {loading ? (
                "Sending..."
              ) : (
                <>
                  <Send size={18} />
                  Send Reset Link
                </>
              )}
            </button>
          </form>

          <Link to="/" className="forgot-back">
            <ArrowLeft size={17} />
            Back to Login
          </Link>
        </div>

        <div className="forgot-footer">
          <p>Developed by NULL POINTERS Team</p>
          <p>© 2026 NeeruMarga AI. All rights reserved.</p>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
