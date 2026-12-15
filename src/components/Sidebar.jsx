import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const getInitials = (name) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

function Sidebar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>
          Expense<span>.</span>
        </h2>
      </div>

      <p className="sidebar-label">MENU</p>

      <nav className="sidebar-nav">
        <a href="#dashboard" className="sidebar-link active">
          <span>▦</span> Dashboard
        </a>

        <a href="#transactions" className="sidebar-link">
          <span>⇄</span> Transactions
        </a>

        <a href="#budgets" className="sidebar-link">
          <span>◷</span> Budgets
        </a>
      </nav>

      <p className="sidebar-label">PREFERENCES</p>

      <nav className="sidebar-nav">
        <a href="#settings" className="sidebar-link">
          <span>⚙</span> Settings
        </a>
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-profile">
          <div className="profile-avatar">{getInitials(user?.name)}</div>

          <div>
            <h4>{user?.name || "User"}</h4>
            <p>{user?.email || "Personal Account"}</p>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
