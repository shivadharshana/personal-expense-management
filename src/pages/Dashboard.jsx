
import Sidebar from "../components/Sidebar";
import SummaryCard from "../components/SummaryCard";
import TransactionList from "../components/TransactionList";

function Dashboard() {
  const transactions = [
    {
      id: 1,
      name: "Monthly Salary",
      category: "Salary",
      date: "Dec 01, 2026",
      amount: 35000,
      type: "income",
      icon: "💰",
      status: "Completed"
    },
    {
      id: 2,
      name: "Grocery Shopping",
      category: "Food",
      date: "Dec 02, 2026",
      amount: 2500,
      type: "expense",
      icon: "🛒",
      status: "Completed"
    },
    {
      id: 3,
      name: "Electricity Bill",
      category: "Utilities",
      date: "Dec 02, 2026",
      amount: 1200,
      type: "expense",
      icon: "💡",
      status: "Completed"
    },
    {
      id: 4,
      name: "Freelance Project",
      category: "Freelance",
      date: "Dec 03, 2026",
      amount: 5000,
      type: "income",
      icon: "💻",
      status: "Completed"
    }
  ];

  const monthlyExpenses = [
    { month: "Jul", amount: 35 },
    { month: "Aug", amount: 45 },
    { month: "Sep", amount: 40 },
    { month: "Oct", amount: 55 },
    { month: "Nov", amount: 48 },
    { month: "Dec", amount: 60 }
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main" id="dashboard">

        {/* Dashboard Header */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back, John! Here's your financial summary.</p>
          </div>

          <button className="add-transaction-btn">
            + Add Transaction
          </button>
        </header>

        {/* Summary Cards */}
        <section className="summary-grid">
          <SummaryCard
            title="Total Income"
            amount="₹40,000"
            change="For December 2026"
            icon="↗"
            type="income-icon"
          />

          <SummaryCard
            title="Total Expenses"
            amount="₹12,550"
            change="For December 2026"
            icon="↘"
            type="expense-icon"
          />

          <SummaryCard
            title="Available Balance"
            amount="₹27,450"
            change="Income - Expenses"
            icon="₹"
            type="balance-icon"
          />
        </section>

        {/* Monthly Expenses */}
        <section className="dashboard-panel simple-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Monthly Expenses</h2>
              <p>Your spending activity over the last six months</p>
            </div>

            <span className="chart-period">Last 6 months</span>
          </div>

          <div className="simple-bar-chart">
            {monthlyExpenses.map((item) => (
              <div className="simple-chart-column" key={item.month}>
                <span className="bar-value">{item.amount}k</span>

                <div className="simple-bar-track">
                  <div
                    className="simple-bar"
                    style={{ height: `${item.amount}%` }}
                  ></div>
                </div>

                <span className="bar-month">{item.month}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Transactions */}
        <section
          className="dashboard-panel recent-panel"
          id="transactions"
        >
          <div className="panel-heading">
            <div>
              <h2>Recent Transactions</h2>
              <p>Your latest income and expenses</p>
            </div>

            <button className="view-all-btn">View All</button>
          </div>

          <TransactionList transactions={transactions} />
        </section>

      </main>
    </div>
  );
}

export default Dashboard;
