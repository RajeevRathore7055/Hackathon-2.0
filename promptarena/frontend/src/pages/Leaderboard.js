import { useState, useEffect } from "react";
import { getProblems, getLeaderboard } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

export default function Leaderboard() {
  const { user } = useAuth();
  const [problems, setProblems] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [lb, setLb] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getProblems().then(r => {
      setProblems(r.data);
      if (r.data.length > 0) setSelectedId(r.data[0].id);
    });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoading(true);
    getLeaderboard(selectedId).then(r => { setLb(r.data); setLoading(false); });
  }, [selectedId]);

  return (
    <div className="page leaderboard-page container">
      <div className="page-header">
        <h1 className="page-title">Leaderboard</h1>
        <p className="page-sub">Top prompt engineers by problem</p>
      </div>

      <div className="lb-problem-tabs">
        {problems.map(p => (
          <button
            key={p.id}
            className={`lb-tab ${selectedId === p.id ? "active" : ""}`}
            onClick={() => setSelectedId(p.id)}
          >
            {p.title}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading rankings</div>
      ) : (
        <div className="lb-full-table">
          <div className="lb-table-header">
            <span>Rank</span>
            <span>Engineer</span>
            <span style={{ textAlign: "right" }}>Universal</span>
            <span style={{ textAlign: "right" }}>NLP</span>
            <span style={{ textAlign: "right" }}>Custom</span>
            <span style={{ textAlign: "right" }}>Final</span>
          </div>
          {lb.length === 0 ? (
            <div className="empty">No submissions yet for this problem.</div>
          ) : (
            lb.map((row, i) => {
              const isYou = user && row.username === user.username;
              const rankColors = ["var(--gold)", "#c0c0c0", "#cd7f32"];
              return (
                <div
                  key={i}
                  className={`lb-table-row ${i === 0 ? "champion-row" : ""}`}
                  style={isYou ? { background: "rgba(0,229,176,0.06)" } : {}}
                >
                  <span style={{ color: rankColors[i] || "var(--text3)", fontWeight: 700 }}>
                    #{i + 1}
                  </span>
                  <span style={{ color: isYou ? "var(--accent)" : "var(--text)", fontWeight: isYou ? 600 : 400 }}>
                    {row.username}{isYou ? " ★" : ""}
                  </span>
                  <span style={{ textAlign: "right", color: "var(--text3)", fontSize: "0.78rem" }}>{parseFloat(row.universal_score || 0).toFixed(0)}</span>
                  <span style={{ textAlign: "right", color: "var(--text3)", fontSize: "0.78rem" }}>{parseFloat(row.nlp_score || 0).toFixed(0)}</span>
                  <span style={{ textAlign: "right", color: "var(--text3)", fontSize: "0.78rem" }}>{parseFloat(row.custom_score || 0).toFixed(0)}</span>
                  <span style={{ textAlign: "right", color: "var(--accent)", fontWeight: 700 }}>{parseFloat(row.final_score || 0).toFixed(1)}</span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
