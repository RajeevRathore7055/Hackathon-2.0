import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { login, register } from "../lib/api";

export default function Auth({ mode = "login" }) {
  const [isLogin, setIsLogin] = useState(mode === "login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError(""); setLoading(true);
    try {
      const res = isLogin
        ? await login({ username: form.username, password: form.password })
        : await register(form);
      loginUser(res.data);
      navigate("/problems");
    } catch (e) {
      setError(e.response?.data?.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => { if (e.key === "Enter") submit(); };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand-title">
          <span style={{ color: "var(--accent)" }}>Prompt</span>Arena
        </div>
        <p className="auth-brand-sub">
          The arena where AI skills get ranked. Write prompts, get scored,
          compete against engineers worldwide.
        </p>
        <div className="auth-stats">
          {[
            { num: "268", label: "Submissions" },
            { num: "4", label: "Challenges" },
            { num: "92.4", label: "Top Score" },
            { num: "4-Layer", label: "AI Scoring" }
          ].map(s => (
            <div key={s.label} className="auth-stat">
              <div className="auth-stat-num">{s.num}</div>
              <div className="auth-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="auth-right">
        <div style={{ maxWidth: 380 }}>
          <div className="auth-form-title">
            {isLogin ? "Welcome back" : "Create account"}
          </div>
          <div className="auth-form-sub">
            {isLogin
              ? "Enter credentials to access the arena"
              : "Join the arena. No credit card required."}
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-input"
              name="username"
              value={form.username}
              onChange={handle}
              onKeyDown={handleKey}
              placeholder="your_handle"
              autoFocus
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                name="email"
                type="email"
                value={form.email}
                onChange={handle}
                onKeyDown={handleKey}
                placeholder="you@example.com"
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              name="password"
              type="password"
              value={form.password}
              onChange={handle}
              onKeyDown={handleKey}
              placeholder="••••••••"
            />
          </div>

          {error && <div className="form-error">⚠ {error}</div>}

          <button className="form-submit" onClick={submit} disabled={loading}>
            {loading ? "Processing..." : isLogin ? "Sign In →" : "Create Account →"}
          </button>

          <div className="auth-toggle">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setIsLogin(!isLogin); setError(""); }}>
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
