import { useCallback, useEffect, useMemo, useState } from "react";

import Sidebar from "../components/Sidebar";
import SummaryCard from "../components/SummaryCard";
import TransactionList from "../components/TransactionList";
import TransactionModal from "../components/TransactionModal";
import { useAuth } from "../context/AuthContext";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from "../services/api";

const formatCurrency = (amount) => {
  const absFormatted = Math.abs(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return amount < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
};

const getLastSixMonthsSeries = (transactions) => {
  const now = new Date();
  const months = [];

  for (let offset = 5; offset >= 0; offset -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const label = date.toLocaleDateString("en-US", { month: "short" });
    months.push({ key, label, income: 0, expense: 0 });
  }

  const monthMap = new Map(months.map((item) => [item.key, item]));

  transactions.forEach((transaction) => {
    const txDate = new Date(transaction.date);
    if (Number.isNaN(txDate.getTime())) {
      return;
    }
    const key = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, "0")}`;
    const bucket = monthMap.get(key);
    if (!bucket) {
      return;
    }
    if (transaction.type === "income") {
      bucket.income += Number(transaction.amount) || 0;
    } else if (transaction.type === "expense") {
      bucket.expense += Number(transaction.amount) || 0;
    }
  });

  return months;
};

function Dashboard() {
  const { user, setUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTransactions();
      setTransactions(data);
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        return;
      }
      setError(err.message || "Failed to load transactions.");
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    let ignore = false;

    fetchTransactions()
      .then((data) => {
        if (!ignore) {
          setTransactions(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!ignore) {
          if (err.status === 401) {
            setUser(null);
            return;
          }
          setError(err.message || "Failed to load transactions.");
        }
      })
      .finally(() => {
        if (!ignore) {
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [setUser]);

  const showTemporarySuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => {
      setSuccessMessage((current) => (current === message ? "" : current));
    }, 3500);
  };

  const { totalIncome, totalExpenses, availableBalance, incomeCount, expenseCount } =
    useMemo(() => {
      let income = 0;
      let expenses = 0;
      let incCount = 0;
      let expCount = 0;

      transactions.forEach((tx) => {
        const value = Number(tx.amount) || 0;
        if (tx.type === "income") {
          income += value;
          incCount += 1;
        } else if (tx.type === "expense") {
          expenses += value;
          expCount += 1;
        }
      });

      return {
        totalIncome: income,
        totalExpenses: expenses,
        availableBalance: income - expenses,
        incomeCount: incCount,
        expenseCount: expCount,
      };
    }, [transactions]);

  const monthlySeries = useMemo(
    () => getLastSixMonthsSeries(transactions),
    [transactions]
  );

  const maxChartAmount = useMemo(() => {
    const maxVal = monthlySeries.reduce(
      (highest, item) => Math.max(highest, item.income, item.expense),
      0
    );
    return maxVal > 0 ? maxVal : 1;
  }, [monthlySeries]);

  const displayedTransactions = showAll ? transactions : transactions.slice(0, 5);

  const handleOpenAddModal = () => {
    setEditingTransaction(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (transaction) => {
    setEditingTransaction(transaction);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isSubmitting) return;
    setIsModalOpen(false);
    setEditingTransaction(null);
  };

  const handleSaveTransaction = async (formData) => {
    setIsSubmitting(true);
    setError("");

    try {
      if (editingTransaction) {
        const updated = await updateTransaction(editingTransaction._id, formData);
        setTransactions((prev) =>
          prev
            .map((item) => (item._id === updated._id ? updated : item))
            .sort((a, b) => new Date(b.date) - new Date(a.date))
        );
        showTemporarySuccess("Transaction updated successfully.");
      } else {
        const created = await createTransaction(formData);
        setTransactions((prev) =>
          [created, ...prev].sort((a, b) => new Date(b.date) - new Date(a.date))
        );
        showTemporarySuccess("Transaction added successfully.");
      }

      setIsModalOpen(false);
      setEditingTransaction(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (id) => {
    setDeletingId(id);
    setError("");
    try {
      await deleteTransaction(id);
      setTransactions((prev) => prev.filter((item) => item._id !== id));
      showTemporarySuccess("Transaction deleted successfully.");
    } catch (err) {
      setError(err.message || "Failed to delete transaction.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main" id="dashboard">
        {/* Dashboard Header */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome back, {user?.name || "User"}! Track your real-time income,
              expenses, and balance.
            </p>
          </div>

          <button
            type="button"
            className="add-transaction-btn"
            onClick={handleOpenAddModal}
          >
            + Add Transaction
          </button>
        </header>

        {/* Feedback Banners */}
        {error && (
          <div className="dashboard-alert error-alert" role="alert">
            <span>{error}</span>
            <button
              type="button"
              className="alert-action-btn"
              onClick={loadTransactions}
            >
              Retry
            </button>
          </div>
        )}

        {successMessage && (
          <div className="dashboard-alert success-alert" role="status">
            <span>{successMessage}</span>
          </div>
        )}

        {/* Summary Cards */}
        <section className="summary-grid">
          <SummaryCard
            title="Total Income"
            amount={formatCurrency(totalIncome)}
            change={`${incomeCount} income ${incomeCount === 1 ? "entry" : "entries"}`}
            icon="↗"
            type="income-icon"
          />

          <SummaryCard
            title="Total Expenses"
            amount={formatCurrency(totalExpenses)}
            change={`${expenseCount} expense ${expenseCount === 1 ? "entry" : "entries"}`}
            icon="↘"
            type="expense-icon"
          />

          <SummaryCard
            title="Available Balance"
            amount={formatCurrency(availableBalance)}
            change="Income - Expenses"
            icon="₹"
            type="balance-icon"
          />
        </section>

        {/* Income vs Expenses Chart */}
        <section className="dashboard-panel simple-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Income vs Expenses</h2>
              <p>Monthly activity over the last six months</p>
            </div>

            <span className="chart-period">Last 6 months</span>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-income"></i> Income
            </span>
            <span>
              <i className="legend-expense"></i> Expenses
            </span>
          </div>

          <div className="bar-chart">
            {monthlySeries.map((item) => {
              const incomeHeight =
                item.income > 0
                  ? `${Math.max((item.income / maxChartAmount) * 100, 6)}%`
                  : "4px";
              const expenseHeight =
                item.expense > 0
                  ? `${Math.max((item.expense / maxChartAmount) * 100, 6)}%`
                  : "4px";

              return (
                <div className="chart-column" key={item.key}>
                  <div className="bar-pair">
                    <div
                      className="chart-bar income-bar"
                      style={{
                        height: incomeHeight,
                        opacity: item.income > 0 ? 1 : 0.25,
                      }}
                      title={`${item.label} Income: ${formatCurrency(item.income)}`}
                    ></div>
                    <div
                      className="chart-bar expense-bar"
                      style={{
                        height: expenseHeight,
                        opacity: item.expense > 0 ? 1 : 0.25,
                      }}
                      title={`${item.label} Expenses: ${formatCurrency(item.expense)}`}
                    ></div>
                  </div>
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Transactions */}
        <section className="dashboard-panel recent-panel" id="transactions">
          <div className="panel-heading">
            <div>
              <h2>
                {showAll ? "All Transactions" : "Recent Transactions"}
              </h2>
              <p>
                {transactions.length}{" "}
                {transactions.length === 1 ? "transaction" : "transactions"} stored
                in database
              </p>
            </div>

            {transactions.length > 5 && (
              <button
                type="button"
                className="view-all-btn"
                onClick={() => setShowAll((prev) => !prev)}
              >
                {showAll ? "Show Recent" : "View All"}
              </button>
            )}
          </div>

          {loading ? (
            <div className="transactions-loading">
              <p>Loading transactions...</p>
            </div>
          ) : (
            <TransactionList
              transactions={displayedTransactions}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteTransaction}
              deletingId={deletingId}
            />
          )}
        </section>
      </main>

      {isModalOpen && (
        <TransactionModal
          transaction={editingTransaction}
          onClose={handleCloseModal}
          onSubmit={handleSaveTransaction}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  );
}

export default Dashboard;
