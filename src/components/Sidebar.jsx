function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>Expense<span>.</span></h2>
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

      <div className="sidebar-profile">
        <div className="profile-avatar">JD</div>

        <div>
          <h4>John Doe</h4>
          <p>Personal Account</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
