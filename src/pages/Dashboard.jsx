import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ConnectionStatus from "../components/ConnectionStatus";
import LiveActivityFeed from "../components/LiveActivityFeed";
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
import { connectSocket } from "../services/socket";

const MAX_ACTIVITY_ITEMS = 8;

const formatCurrency = (amount) => {
  const numericAmount = Number(amount) || 0;
  const absFormatted = Math.abs(numericAmount).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  return numericAmount < 0 ? `-₹${absFormatted}` : `₹${absFormatted}`;
};

const sortTransactions = (items) =>
  [...items].sort((a, b) => {
    const dateDiff = new Date(b.date) - new Date(a.date);
    if (dateDiff !== 0) {
      return dateDiff;
    }
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

const upsertTransaction = (items, incoming) => {
  if (!incoming || !incoming._id) {
    return items;
  }
  const exists = items.some((item) => item._id === incoming._id);
  const next = exists
    ? items.map((item) => (item._id === incoming._id ? incoming : item))
    : [incoming, ...items];
  return sortTransactions(next);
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

  const [socketStatus, setSocketStatus] = useState("connecting");
  const [activities, setActivities] = useState([]);

  const successTimerRef = useRef(null);
  const hasConnectedOnceRef = useRef(false);
  const seenActivityKeysRef = useRef(new Set());

  const showTemporarySuccess = useCallback((message) => {
    setSuccessMessage(message);
    if (successTimerRef.current) {
      clearTimeout(successTimerRef.current);
    }
    successTimerRef.current = setTimeout(() => {
      setSuccessMessage((current) => (current === message ? "" : current));
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  const recordActivity = useCallback((eventKey, kind, message, timestamp) => {
    if (seenActivityKeysRef.current.has(eventKey)) {
      return;
    }
    seenActivityKeysRef.current.add(eventKey);
    if (seenActivityKeysRef.current.size > 100) {
      const oldest = seenActivityKeysRef.current.values().next().value;
      seenActivityKeysRef.current.delete(oldest);
    }

    setActivities((prev) => [
      {
        id: eventKey,
        kind,
        message,
        timestamp: timestamp || new Date().toISOString(),
      },
      ...prev,
    ].slice(0, MAX_ACTIVITY_ITEMS));
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchTransactions();
      setTransactions(sortTransactions(data));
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

  const syncTransactionsSilently = useCallback(async () => {
    try {
      const data = await fetchTransactions();
      setTransactions(sortTransactions(data));
      setError("");
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
      }
    }
  }, [setUser]);

  useEffect(() => {
    let ignore = false;

    fetchTransactions()
      .then((data) => {
        if (!ignore) {
          setTransactions(sortTransactions(data));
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

  // Real-time Socket.IO subscription scoped to the authenticated user's private room
  useEffect(() => {
    if (!user?.id) {
      return undefined;
    }

    let isActive = true;
    const socket = connectSocket();

    const handleConnect = () => {
      if (!isActive) return;
      setSocketStatus("connected");
      if (hasConnectedOnceRef.current) {
        syncTransactionsSilently();
      }
      hasConnectedOnceRef.current = true;
    };

    const handleDisconnect = () => {
      if (!isActive) return;
      setSocketStatus("disconnected");
    };

    const handleReconnectAttempt = () => {
      if (!isActive) return;
      setSocketStatus("connecting");
    };

    const handleConnectError = (err) => {
      if (!isActive) return;
      const message = String(err?.message || "").toLowerCase();
      if (message.includes("authentication") || message.includes("session")) {
        setSocketStatus("disconnected");
        return;
      }
      setSocketStatus("connecting");
    };

    const handleTransactionCreated = (payload) => {
      if (!isActive) return;
      const tx = payload?.transaction;
      if (!tx?._id) return;

      setTransactions((prev) => upsertTransaction(prev, tx));

      const txTypeLabel = tx.type === "income" ? "income" : "expense";
      const eventKey = `created:${tx._id}:${payload?.timestamp || ""}`;
      recordActivity(
        eventKey,
        "created",
        `New ${txTypeLabel} added: ${tx.title} – ${formatCurrency(tx.amount)}`,
        payload?.timestamp
      );
    };

    const handleTransactionUpdated = (payload) => {
      if (!isActive) return;
      const tx = payload?.transaction;
      if (!tx?._id) return;

      setTransactions((prev) => upsertTransaction(prev, tx));

      const eventKey = `updated:${tx._id}:${payload?.timestamp || ""}`;
      recordActivity(
        eventKey,
        "updated",
        `Transaction updated: ${tx.title} – ${formatCurrency(tx.amount)}`,
        payload?.timestamp
      );
    };

    const handleTransactionDeleted = (payload) => {
      if (!isActive) return;
      const deletedId = payload?.transactionId || payload?.transaction?._id;
      if (!deletedId) return;

      setTransactions((prev) => prev.filter((item) => item._id !== deletedId));

      const tx = payload?.transaction;
      const txTypeLabel = tx?.type === "income" ? "income" : "expense";
      const label = tx?.title
        ? `${tx.title} ${txTypeLabel}`
        : `Transaction`;
      const eventKey = `deleted:${deletedId}:${payload?.timestamp || ""}`;
      recordActivity(
        eventKey,
        "deleted",
        `Transaction deleted: ${label}.`,
        payload?.timestamp
      );
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    socket.io.on("reconnect_attempt", handleReconnectAttempt);
    socket.on("transaction:created", handleTransactionCreated);
    socket.on("transaction:updated", handleTransactionUpdated);
    socket.on("transaction:deleted", handleTransactionDeleted);

    if (socket.connected) {
      hasConnectedOnceRef.current = true;
      queueMicrotask(handleConnect);
    }

    return () => {
      isActive = false;
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.io.off("reconnect_attempt", handleReconnectAttempt);
      socket.off("transaction:created", handleTransactionCreated);
      socket.off("transaction:updated", handleTransactionUpdated);
      socket.off("transaction:deleted", handleTransactionDeleted);
    };
  }, [user?.id, recordActivity, syncTransactionsSilently]);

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
        setTransactions((prev) => upsertTransaction(prev, updated));
        showTemporarySuccess("Transaction updated successfully.");
      } else {
        const created = await createTransaction(formData);
        setTransactions((prev) => upsertTransaction(prev, created));
        showTemporarySuccess("Transaction added successfully.");
      }

      setIsModalOpen(false);
      setEditingTransaction(null);
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        return;
      }
      throw err;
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
      if (err.status === 401) {
        setUser(null);
        return;
      }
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

          <div className="header-actions">
            <ConnectionStatus status={socketStatus} />
            <button
              type="button"
              className="add-transaction-btn"
              onClick={handleOpenAddModal}
            >
              + Add Transaction
            </button>
          </div>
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

        {/* Chart and Live Activity Feed */}
        <div className="dashboard-middle">
          <section className="dashboard-panel">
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

          <LiveActivityFeed
            activities={activities}
            onClear={() => setActivities([])}
          />
        </div>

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
