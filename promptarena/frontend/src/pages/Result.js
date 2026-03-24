import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getLeaderboard } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

function ScoreRing({ score }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);

  useEffect(() => {
    const t = setTimeout(() => setOffset(circ - (score / 100) * circ), 100);
    return () => clearTimeout(t);
  }, [score, circ]);

  return (
    <div className="result-ring">
      <svg viewBox="0 0 120 120" width="140" height="140">
        <circle className="ring-bg" cx="60" cy="60" r={r} />
        <circle
          className="ring-fill"
          cx="60" cy="60" r={r}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s ease" }}
        />
      </svg>
      <div className="ring-text">
        <div className="ring-score">{score}</div>
        <div className="ring-max">/100</div>
      </div>
    </div>
  );
}

export default function Result() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [lb, setLb] = useState([]);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    const r = localStorage.getItem("pa_last_result");
    if (!r) { navigate("/problems"); return; }
    const data = JSON.parse(r);
    setResult(data);
    if (data.problem_id) {
      getLeaderboard(data.problem_id).then(res => setLb(res.data));
    }
  }, [user, navigate]);

  if (!result) return <div className="loading" style={{ padding: "4rem" }}>Loading result</div>;

  if (result.rejected) {
    return (
      <div className="page result-page container">
        <div style={{ textAlign: "center", padding: "3rem" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✗</div>
          <h2 style={{ fontFamily: "var(--sans)", color: "var(--accent3)", marginBottom: "0.5rem" }}>Submission Rejected</h2>
          <p style={{ color: "var(--text2)", marginBottom: "1.5rem" }}>{result.reason}</p>
          <p style={{ color: "var(--text3)", fontSize: "0.8rem", marginBottom: "2rem" }}>
            Universal score: {result.universal_score}/40 — Minimum required: 20
          </p>
          <Link to="/problems" className="btn-primary">Try Again</Link>
        </div>
      </div>
    );
  }

  const bd = result.breakdown || {};
  const scoreColor = result.final_score >= 70 ? "var(--accent)" : result.final_score >= 50 ? "var(--gold)" : "var(--accent3)";

  return (
    <div className="page result-page container">
      <div style={{ marginBottom: "1rem" }}>
        <Link to="/problems" style={{ color: "var(--text3)", fontSize: "0.8rem", textDecoration: "none" }}>← Back to Problems</Link>
      </div>
      <h1 className="page-title">
        {result.final_score >= 70 ? "🎯 Strong submission!" : result.final_score >= 50 ? "📈 Good effort!" : "💡 Keep practicing!"}
      </h1>
      <p style={{ color: "var(--text2)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
        {result.problem_title} · Ranked #{result.rank || "—"}
      </p>

      <div className="result-grid">
        <div>
          <div className="result-score-card">
            <ScoreRing score={result.final_score} />
            <div className="result-rank">
              Rank <strong style={{ color: scoreColor }}>#{result.rank || "—"}</strong>
            </div>

            <div className="breakdown-grid">
              {[
                { label: "Universal", score: bd.universal?.score, max: 40, color: "var(--accent)" },
                { label: "NLP", score: bd.nlp?.score, max: 25, color: "var(--accent2)" },
                { label: "Custom", score: bd.custom?.score, max: 30, color: "var(--gold)" },
                { label: "Efficiency", score: bd.efficiency?.score, max: 5, color: "var(--accent3)" },
              ].map(item => (
                <div key={item.label} className="breakdown-card">
                  <div className="bc-label">{item.label}</div>
                  <div className="bc-score" style={{ color: item.color }}>
                    {item.score ?? "—"}<span className="bc-max">/{item.max}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "1rem", display: "flex", gap: "0.8rem" }}>
            <Link to="/problems" className="btn-primary" style={{ flex: 1, textAlign: "center" }}>Next Challenge</Link>
            <Link to="/dashboard" className="btn-secondary" style={{ flex: 1, textAlign: "center" }}>Dashboard</Link>
          </div>
        </div>

        <div className="leaderboard-card">
          <div className="lb-header">
            🏆 Problem Leaderboard
          </div>
          {lb.length === 0 ? (
            <div className="empty">No submissions yet</div>
          ) : (
            lb.map((row, i) => {
              const isYou = row.username === user?.username;
              const rankClass = i === 0 ? "lb-rank gold" : i === 1 ? "lb-rank silver" : i === 2 ? "lb-rank bronze" : "lb-rank";
              return (
                <div key={i} className={`lb-row ${i === 0 ? "champion" : ""} ${isYou ? "you" : ""}`}>
                  <span className={rankClass}>#{i + 1}</span>
                  <span className="lb-user">{row.username}{isYou ? " (you)" : ""}</span>
                  <span className="lb-sub-score">{row.universal_score?.toFixed(0)}</span>
                  <span className="lb-sub-score">{row.nlp_score?.toFixed(0)}</span>
                  <span className="lb-sub-score">{row.custom_score?.toFixed(0)}</span>
                  <span className="lb-score">{row.final_score?.toFixed(1)}</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
