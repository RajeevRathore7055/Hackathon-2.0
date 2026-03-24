import { Link } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="landing-hero">
        <div className="hero-tag">⚡ Competitive Prompt Engineering</div>
        <h1 className="hero-title">
          Engineer prompts.<br />
          <span className="hl">Compete. Rank.</span>
        </h1>
        <p className="hero-sub">
          The arena where AI skills get ranked. Write prompts for real-world challenges,
          get scored by a 4-layer AI engine, and climb the leaderboard.
        </p>
        <div className="hero-ctas">
          {user ? (
            <Link to="/problems" className="btn-primary">→ Enter the Arena</Link>
          ) : (
            <>
              <Link to="/register" className="btn-primary">Get Started Free</Link>
              <Link to="/problems" className="btn-secondary">Browse Problems</Link>
            </>
          )}
        </div>

        <div className="stats-bar">
          <div className="stat-item">
            <div className="stat-num">268</div>
            <div className="stat-label">Submissions</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">4</div>
            <div className="stat-label">Challenges</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">4-Layer</div>
            <div className="stat-label">AI Scoring</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">100</div>
            <div className="stat-label">Max Score</div>
          </div>
        </div>

        {/* How it works */}
        <div style={{ maxWidth: 800, margin: "2rem auto 0", textAlign: "left" }}>
          <h2 style={{ fontFamily: "var(--sans)", fontSize: "1.3rem", fontWeight: 700, marginBottom: "1rem", textAlign: "center" }}>
            How it works
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }}>
            {[
              { num: "01", title: "Pick a Problem", desc: "Choose from legal, code, analysis, or pitch challenges." },
              { num: "02", title: "Write Your Prompt", desc: "Craft your prompt in the terminal editor with live scoring preview." },
              { num: "03", title: "Get Scored & Ranked", desc: "4-layer AI scoring returns your breakdown. Climb the leaderboard." }
            ].map(s => (
              <div key={s.num} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius2)", padding: "1.5rem" }}>
                <div style={{ fontFamily: "var(--sans)", fontSize: "1.5rem", fontWeight: 800, color: "var(--accent)", marginBottom: "0.5rem" }}>{s.num}</div>
                <div style={{ fontWeight: 700, marginBottom: "0.4rem", fontSize: "0.9rem" }}>{s.title}</div>
                <div style={{ color: "var(--text2)", fontSize: "0.8rem", lineHeight: 1.6 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
