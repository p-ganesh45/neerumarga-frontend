
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Sprout,
  Droplets,
  Activity,
} from "lucide-react";

import api from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const data = response.data;

      localStorage.setItem("token", data.token);

      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: data.userId,
          fullName: data.fullName,
          email: data.email,
          role: data.role,
        })
      );

      if (data.role === "ADMIN") {
        navigate("/admin-dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-layout">

        {/* LEFT BRAND PANEL */}
        <section className="login-brand-panel">
          <div className="brand-content">
            <div className="brand-logo">
              <div className="brand-logo-icon">
                <Sprout size={27} />
              </div>
              <span>NeeruMarga AI</span>
            </div>

            <div className="brand-message">
              <span className="brand-eyebrow">
                SMART AGRICULTURE PLATFORM
              </span>

              <h1>
                Smart Water.
                <br />
                <span>Better Farming.</span>
              </h1>

              <p>
                Intelligent canal and irrigation management
                designed to help farmers use water efficiently
                and make smarter agricultural decisions.
              </p>

              <div className="brand-features">
                <div className="brand-feature">
                  <div className="feature-icon">
                    <Droplets size={22} />
                  </div>
                  <div>
                    <h3>Smart Water Management</h3>
                    <p>Monitor and manage irrigation resources.</p>
                  </div>
                </div>

                <div className="brand-feature">
                  <div className="feature-icon">
                    <Sprout size={22} />
                  </div>
                  <div>
                    <h3>AI Agricultural Assistant</h3>
                    <p>Get intelligent farming assistance.</p>
                  </div>
                </div>

                <div className="brand-feature">
                  <div className="feature-icon">
                    <Activity size={22} />
                  </div>
                  <div>
                    <h3>Real-Time Monitoring</h3>
                    <p>Track canal conditions and system alerts.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="brand-bottom">
            Intelligent irrigation for a sustainable future.
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="login-form-panel">
          <div className="login-card">

            <div className="mobile-brand">
              <div className="brand-logo-icon">
                <Sprout size={25} />
              </div>
              <span>NeeruMarga AI</span>
            </div>

            <div className="login-heading">
              <span className="welcome-label">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>
                Enter your credentials to access your dashboard.
              </p>
            </div>

            {error && (
              <div className="login-error" role="alert">
                <span className="error-icon">!</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin}>
              {/* EMAIL */}
              <div className="form-group">
                <label htmlFor="login-email">Email Address</label>

                <div className="input-wrapper">
                  <Mail className="input-icon" size={19} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="form-group">
                <label htmlFor="login-password">Password</label>

                <div className="input-wrapper password-input-wrapper">
                  <Lock className="input-icon" size={19} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword((previous) => !previous)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <div className="forgot-password-row">
                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="login-spinner"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </form>

            <div className="register-prompt">
              <span>Don't have an account?</span>
              <Link to="/register">Create Account</Link>
            </div>

            <div className="login-security-note">
              <ShieldCheck size={16} />
              <span>Your account is protected with secure authentication.</span>
            </div>
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="site-footer">
        <p>
          Developed by <strong>NULL POINTERS Team</strong>
        </p>

        <p>
          © {new Date().getFullYear()} NeeruMarga AI. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

export default Login;
