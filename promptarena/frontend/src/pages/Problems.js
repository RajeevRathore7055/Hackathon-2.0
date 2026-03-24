import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getProblems } from "../lib/api";

const BADGE_MAP = { legal: "badge-legal", code: "badge-code", analysis: "badge-analysis", pitch: "badge-pitch" };
const DIFF_MAP = { easy: "badge-easy", medium: "badge-medium", hard: "badge-hard" };

export default function Problems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    getProblems().then(r => { setProblems(r.data); setLoading(false); });
  }, []);

  const filtered = filter === "all" ? problems : problems.filter(p => p.category === filter);
  const categories = ["all", "legal", "code", "analysis", "pitch"];

  return (
    <div className="page problems-page container">
      <div className="page-header">
        <h1 className="page-title">Challenges</h1>
        <p className="page-sub">Pick a problem, write your prompt, climb the leaderboard.</p>
      </div>

      <div className="filter-bar">
        {categories.map(c => (
          <button
            key={c}
            className={`filter-btn ${filter === c ? "active" : ""}`}
            onClick={() => setFilter(c)}
          >
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading challenges</div>
      ) : (
        <div className="problems-grid">
          {filtered.map(p => (
            <Link key={p.id} to={`/problem/${p.id}`} className="problem-card">
              <div className="card-meta">
                <span className={`badge ${BADGE_MAP[p.category]}`}>{p.category}</span>
                <span className={`badge ${DIFF_MAP[p.difficulty]}`}>{p.difficulty}</span>
              </div>
              <div className="card-title">{p.title}</div>
              <div className="card-subs">
                <span>{p.submission_count || 0}</span> submissions
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
