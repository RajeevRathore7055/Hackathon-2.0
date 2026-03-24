import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { getProfile } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    getProfile(user.username).then(r => { setProfile(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [user, navigate]);

  if (loading) return <div className="loading" style={{ padding: "4rem" }}>Loading dashboard</div>;
  if (!profile) return <div className="empty">Could not load profile.</div>;

  const { stats, submissions } = profile;

  return (
    <div className="page dashboard-page container">
      <div className="dash-grid">
        <div className="dash-sidebar">
          <div className="dash-avatar">{user.username?.[0]?.toUpperCase()}</div>
          <div className="dash-username">{user.username}</div>
          <div className="dash-rank">
            {stats?.best_score ? `Best: ${parseFloat(stats.best_score).toFixed(1)}` : "No submissions yet"}
          </div>
          <div className="dash-nav">
            {["overview", "history"].map(t => (
              <button key={t} className={`dash-nav-item ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
                {t === "overview" ? "◻ Overview" : "≡ History"}
              </button>
            ))}
          </div>
        </div>

        <div className="dash-main">
          {tab === "overview" && (
            <>
              <div className="metrics-row">
                <div className="metric-card">
                  <div className="metric-val">{parseFloat(stats?.best_score || 0).toFixed(1)}</div>
                  <div className="metric-label">Best Score</div>
                </div>
                <div className="metric-card">
                  <div className="metric-val">{stats?.total_submissions || 0}</div>
                  <div className="metric-label">Submissions</div>
                </div>
                <div className="metric-card">
                  <div className="metric-val">{parseFloat(stats?.avg_score || 0).toFixed(1)}</div>
                  <div className="metric-label">Avg Score</div>
                </div>
              </div>

              <div className="progress-section">
                <div className="section-title">Problem Progress</div>
                {submissions.length === 0 ? (
                  <div className="empty" style={{ padding: "1rem" }}>
                    No submissions yet. <Link to="/problems" style={{ color: "var(--accent)" }}>Start a challenge →</Link>
                  </div>
                ) : (
                  submissions.map(s => (
                    <div key={s.id} className="progress-item">
                      <div className="progress-header">
                        <span className="progress-name">{s.problem_title}</span>
                        <span className="progress-score">{parseFloat(s.final_score).toFixed(1)}</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${s.final_score}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {tab === "history" && (
            <div className="progress-section">
              <div className="section-title">Submission History</div>
              {submissions.length === 0 ? (
                <div className="empty" style={{ padding: "1rem" }}>
                  No submissions yet. <Link to="/problems" style={{ color: "var(--accent)" }}>Start a challenge →</Link>
                </div>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                  <thead>
                    <tr style={{ color: "var(--text3)", textTransform: "uppercase", fontSize: "0.7rem" }}>
                      <th style={{ textAlign: "left", padding: "0.5rem 0.8rem", borderBottom: "1px solid var(--border)" }}>Problem</th>
                      <th style={{ textAlign: "right", padding: "0.5rem 0.8rem", borderBottom: "1px solid var(--border)" }}>Universal</th>
                      <th style={{ textAlign: "right", padding: "0.5rem 0.8rem", borderBottom: "1px solid var(--border)" }}>NLP</th>
                      <th style={{ textAlign: "right", padding: "0.5rem 0.8rem", borderBottom: "1px solid var(--border)" }}>Custom</th>
                      <th style={{ textAlign: "right", padding: "0.5rem 0.8rem", borderBottom: "1px solid var(--border)" }}>Final</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map(s => (
                      <tr key={s.id}>
                        <td style={{ padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--border)", color: "var(--text)" }}>{s.problem_title}</td>
                        <td style={{ padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--border)", textAlign: "right", color: "var(--text2)" }}>{parseFloat(s.universal_score).toFixed(0)}/40</td>
                        <td style={{ padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--border)", textAlign: "right", color: "var(--text2)" }}>{parseFloat(s.nlp_score).toFixed(0)}/25</td>
                        <td style={{ padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--border)", textAlign: "right", color: "var(--text2)" }}>{parseFloat(s.custom_score).toFixed(0)}/30</td>
                        <td style={{ padding: "0.6rem 0.8rem", borderBottom: "1px solid var(--border)", textAlign: "right", color: "var(--accent)", fontWeight: 600 }}>{parseFloat(s.final_score).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
