import { useState } from "react";

const CATEGORY_ICONS = {
  Salary: "💰",
  Freelance: "💻",
  Investment: "📈",
  Food: "🛒",
  Utilities: "💡",
  Rent: "🏠",
  Transport: "🚗",
  Shopping: "🛍️",
  Health: "🏥",
  Entertainment: "🎬",
  Other: "💳",
};

const formatDate = (dateValue) => {
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
};

function TransactionList({ transactions, onEdit, onDelete, deletingId }) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  if (!transactions || transactions.length === 0) {
    return (
      <div className="transactions-empty">
        <p>No transactions recorded yet.</p>
        <span>Click &ldquo;+ Add Transaction&rdquo; to record your first income or expense.</span>
      </div>
    );
  }

  return (
    <div className="transactions-table-wrapper">
      <table className="transactions-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Type</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((transaction) => {
            const isDeleting = deletingId === transaction._id;
            const isConfirming = confirmDeleteId === transaction._id;
            const icon = CATEGORY_ICONS[transaction.category] || "💳";

            return (
              <tr key={transaction._id}>
                <td>
                  <div className="transaction-name">
                    <span className="transaction-icon">{icon}</span>
                    <div>
                      <div>{transaction.title}</div>
                      {transaction.note && (
                        <div className="transaction-note">{transaction.note}</div>
                      )}
                    </div>
                  </div>
                </td>

                <td>{transaction.category}</td>
                <td>{formatDate(transaction.date)}</td>

                <td className={transaction.type}>
                  {transaction.type === "income" ? "+" : "-"}₹
                  {Number(transaction.amount).toLocaleString("en-IN", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 2,
                  })}
                </td>

                <td>
                  <span
                    className={`status-badge ${
                      transaction.type === "expense" ? "status-expense" : ""
                    }`}
                  >
                    {transaction.type === "income" ? "Income" : "Expense"}
                  </span>
                </td>

                <td>
                  <div className="transaction-actions">
                    <button
                      type="button"
                      className="action-btn edit-btn"
                      onClick={() => onEdit(transaction)}
                      disabled={isDeleting}
                    >
                      Edit
                    </button>

                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          className="action-btn confirm-delete-btn"
                          onClick={async () => {
                            await onDelete(transaction._id);
                            setConfirmDeleteId(null);
                          }}
                          disabled={isDeleting}
                        >
                          {isDeleting ? "Deleting..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          className="action-btn cancel-delete-btn"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={isDeleting}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="action-btn delete-btn"
                        onClick={() => setConfirmDeleteId(transaction._id)}
                        disabled={isDeleting}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionList;
