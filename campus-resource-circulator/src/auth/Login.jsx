import { useState } from "react";
import { apiRequest } from "./api";
import "./Auth.css";

function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const email = form.email.trim().toLowerCase();

      if (isSignup) {
        const registerResponse = await apiRequest(
          "/api/auth/register",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: form.name.trim(),
              email,
              password: form.password,
            }),
          }
        );

        if (!registerResponse.ok) {
          const data = await registerResponse.json().catch(() => ({}));

          throw new Error(
            data.message || "Registration failed"
          );
        }
      }

      const loginResponse = await apiRequest(
        "/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            email,
            password: form.password,
          }),
        }
      );

      if (!loginResponse.ok) {
        throw new Error("Invalid email or password");
      }

      const userResponse = await apiRequest("/api/auth/me");

      if (!userResponse.ok) {
        throw new Error("Could not retrieve your profile");
      }

      const user = await userResponse.json();

      onLogin(user);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          🎓 CampusCircle
        </div>

        <div className="auth-welcome">
          <span>🌱 SHARE • CONNECT • GROW</span>

          <h1>
            Your Campus.
            <br />
            Your Community.
          </h1>

          <p>
            Share textbooks, exchange study notes,
            borrow essentials, and help fellow students.
          </p>

          <div className="auth-features">
            <div>📚 Share learning resources</div>
            <div>🤝 Connect with students</div>
            <div>♻️ Build a sustainable campus</div>
          </div>
        </div>

        <p className="auth-footer">
          Campus Resource Circulator
        </p>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-icon">🎓</div>

          <h2>
            {isSignup ? "Create Your Account" : "Welcome Back!"}
          </h2>

          <p className="auth-subtitle">
            {isSignup
              ? "Join your campus sharing community."
              : "Log in to explore campus resources."}
          </p>

          <form onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <label htmlFor="auth-name">
                  Full Name
                </label>

                <input
                  id="auth-name"
                  type="text"
                  value={form.name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter your full name"
                  required
                />
              </>
            )}

            <label htmlFor="auth-email">
              Email Address
            </label>

            <input
              id="auth-email"
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              placeholder="student@college.edu"
              required
            />

            <label htmlFor="auth-password">
              Password
            </label>

            <input
              id="auth-password"
              type="password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              placeholder="Enter your password"
              minLength={isSignup ? 8 : undefined}
              required
            />

            {error && (
              <p role="alert" style={{ color: "#dc2626" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isSignup
                ? "Create Account →"
                : "Login →"}
            </button>
          </form>

          <div className="auth-switch">
            {isSignup
              ? "Already have an account?"
              : "New to CampusCircle?"}

            <button
              type="button"
              onClick={() => {
                setIsSignup(!isSignup);
                setError("");
              }}
            >
              {isSignup ? "Login" : "Sign Up"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;