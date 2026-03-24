import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProblem, submitPrompt } from "../lib/api";
import { useAuth } from "../lib/AuthContext";

const BADGE_MAP = { legal: "badge-legal", code: "badge-code", analysis: "badge-analysis", pitch: "badge-pitch" };

// Client-side live score estimate
function estimateScore(prompt, problem) {
  if (!prompt || !problem) return { universal: 0, nlp: 0, custom: 0, efficiency: 0, total: 0 };
  const lower = prompt.toLowerCase();
  const words = prompt.split(/\s+/).filter(Boolean);
  const TASK_VERBS = ["summarize", "extract", "list", "describe", "analyze", "generate", "create", "write", "explain"];
  const FORMAT_WORDS = ["bullet", "points", "paragraph", "table", "format", "numbered", "structured"];

  let u = 0;
  if (TASK_VERBS.some(v => lower.includes(v))) u += 10;
  if (FORMAT_WORDS.some(f => lower.includes(f))) u += 10;
  if (words.length >= 15 && words.length <= 200) u += 7;
  u = Math.min(u, 40);

  let n = Math.min(Math.floor(words.length / 3), 25);

  let c = 0;
  (problem.must_contain || []).forEach(kw => { if (lower.includes(kw.toLowerCase())) c += 5; });
  (problem.bonus_keywords || []).forEach(kw => { if (lower.includes(kw.toLowerCase())) c += 2; });
  c = Math.min(c, 30);

  let e = words.length <= 80 ? 4 : words.length <= 150 ? 2 : 1;

  return { universal: u, nlp: n, custom: c, efficiency: e, total: Math.min(u + n + c + e, 100) };
}

export default function ProblemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [problem, setProblem] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [docExpanded, setDocExpanded] = useState(false);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    getProblem(id).then(r => { setProblem(r.data); setLoading(false); });
  }, [id, user, navigate]);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    setSubmitting(true);
    try {
      const res = await submitPrompt({ problem_id: parseInt(id), prompt_text: prompt });
      localStorage.setItem("pa_last_result", JSON.stringify({ ...res.data, problem_title: problem.title, problem_id: id }));
      navigate("/result");
    } catch (e) {
      if (e.response?.status === 400) {
        showToast(e.response.data.detail, "error");
      } else {
        showToast("Submission failed. Try again.", "error");
      }
      setSubmitting(false);
    }
  };

  const est = estimateScore(prompt, problem);
  const words = prompt.split(/\s+/).filter(Boolean).length;
  const chars = prompt.length;

  if (loading) return <div className="loading" style={{ padding: "4rem" }}>Loading challenge</div>;
  if (!problem) return <div className="empty">Problem not found.</div>;

  return (
    <div className="problem-page">
      {/* LEFT PANEL — Problem Info */}
      <div className="panel">
        <div className="panel-label">
          <span className={`badge ${BADGE_MAP[problem.category]}`}>{problem.category}</span>
          {" "}· {problem.difficulty}
        </div>
        <div className="problem-title-panel">#{problem.id} — {problem.title}</div>

        <div style={{ marginBottom: "0.8rem" }}>
          <button
            style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontSize: "0.75rem", fontFamily: "var(--mono)", padding: 0 }}
            onClick={() => setDocExpanded(!docExpanded)}
          >
            {docExpanded ? "▼ Hide Document" : "▶ Show Source Document"}
          </button>
          {docExpanded && (
            <div className="problem-doc">{problem.document_text}</div>
          )}
        </div>

        <div className="rules-section">
          <div className="rules-title">✓ Must Contain</div>
          {(problem.must_contain || []).map(kw => (
            <div key={kw} className="rule-item must">+ {kw}</div>
          ))}
        </div>
        <div className="rules-section">
          <div className="rules-title">✗ Must Not Use</div>
          {(problem.must_not || []).map(kw => (
            <div key={kw} className="rule-item must-not">− {kw}</div>
          ))}
        </div>
        <div className="rules-section">
          <div className="rules-title">★ Bonus Keywords</div>
          {(problem.bonus_keywords || []).map(kw => (
            <div key={kw} className="rule-item bonus">→ {kw}</div>
          ))}
        </div>
        <div className="rules-section">
          <div className="rules-title">Word Target</div>
          <div className="rule-item" style={{ color: "var(--text2)" }}>
            {problem.min_words}–{problem.max_words} words in output
          </div>
        </div>
      </div>

      {/* CENTER PANEL — Terminal */}
      <div className="panel terminal-panel" style={{ padding: 0, borderRight: "1px solid var(--border)" }}>
        <div className="terminal-header">
          <div className="terminal-dot dot-red"></div>
          <div className="terminal-dot dot-yellow"></div>
          <div className="terminal-dot dot-green"></div>
          <span className="terminal-title">prompt_terminal — {problem.title}</span>
        </div>
        <div className="terminal-body">
          <div className="terminal-prompt-line">
            <span className="terminal-dollar">$</span>
            <textarea
              className="terminal-textarea"
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder={`Write your prompt here...\n\nTips:\n→ Start with a clear task verb (Summarize, Analyze, List...)\n→ Define the output format (bullet points, paragraph...)\n→ Specify the audience\n→ Include the required keywords`}
            />
          </div>
        </div>
        <div className="terminal-footer">
          <div className="terminal-meta">
            words: <span>{words}</span> · chars: <span>{chars}</span>
            {est.total < 20 * (40/100) && prompt.length > 20 && (
              <span style={{ color: "var(--accent3)", marginLeft: 8 }}>⚠ may be rejected</span>
            )}
          </div>
          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={submitting || !prompt.trim()}
          >
            {submitting ? "Scoring..." : "Submit Prompt →"}
          </button>
        </div>
      </div>

      {/* RIGHT PANEL — Live Score Preview */}
      <div className="panel score-preview">
        <div className="panel-label">Live Preview</div>
        <div className="score-total">
          <div className="score-num">{est.total}</div>
          <div className="score-label">est. score / 100</div>
        </div>

        {[
          { label: "Universal", score: est.universal, max: 40, cls: "fill-universal" },
          { label: "NLP", score: est.nlp, max: 25, cls: "fill-nlp" },
          { label: "Custom", score: est.custom, max: 30, cls: "fill-custom" },
          { label: "Efficiency", score: est.efficiency, max: 5, cls: "fill-efficiency" },
        ].map(item => (
          <div key={item.label} className="score-bar-item">
            <div className="score-bar-header">
              <span>{item.label}</span>
              <span>{item.score}/{item.max}</span>
            </div>
            <div className="score-bar-track">
              <div
                className={`score-bar-fill ${item.cls}`}
                style={{ width: `${(item.score / item.max) * 100}%` }}
              />
            </div>
          </div>
        ))}

        <div style={{ marginTop: "1.5rem", padding: "1rem", background: "var(--bg2)", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
          <div style={{ fontSize: "0.7rem", color: "var(--text3)", marginBottom: "0.5rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Tips</div>
          <div style={{ fontSize: "0.75rem", color: "var(--text2)", lineHeight: 1.7 }}>
            → Use a task verb (Summarize, Analyze)<br />
            → Specify format (bullet points, JSON)<br />
            → Define the audience<br />
            → Include required keywords
          </div>
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type}`}>{toast.msg}</div>
      )}
    </div>
  );
}
