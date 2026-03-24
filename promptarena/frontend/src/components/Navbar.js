import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => { logout(); navigate("/login"); };

  const isActive = (path) => location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <span className="logo-p">P</span>
        Prompt<span>Arena</span>
      </Link>
      <div className="navbar-links">
        {user ? (
          <>
            <Link to="/problems" className={isActive("/problems")}>Problems</Link>
            <Link to="/leaderboard" className={isActive("/leaderboard")}>Leaderboard</Link>
            <Link to={`/dashboard`} className={isActive("/dashboard")}>Dashboard</Link>
            <div className="nav-user">
              <div className="nav-avatar">{user.username?.[0]?.toUpperCase()}</div>
              <span>{user.username}</span>
            </div>
            <button className="nav-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/problems" className={isActive("/problems")}>Problems</Link>
            <Link to="/login" className={isActive("/login")}>Login</Link>
            <Link to="/register" className="nav-btn">Sign Up Free</Link>
          </>
        )}
      </div>
    </nav>
  );
}
