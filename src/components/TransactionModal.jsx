import { useState } from "react";

const CATEGORY_OPTIONS = [
  "Food",
  "Utilities",
  "Rent",
  "Transport",
  "Shopping",
  "Health",
  "Entertainment",
  "Salary",
  "Freelance",
  "Investment",
  "Other",
];

const formatDateInput = (value) => {
  if (!value) {
    return new Date().toISOString().split("T")[0];
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().split("T")[0];
  }
  return parsed.toISOString().split("T")[0];
};

function TransactionModal({ transaction, onClose, onSubmit, isSubmitting }) {
  const isEditing = Boolean(transaction);

  const [title, setTitle] = useState(transaction?.title || "");
  const [amount, setAmount] = useState(
    transaction?.amount !== undefined ? String(transaction.amount) : ""
  );
  const [type, setType] = useState(transaction?.type || "expense");
  const [category, setCategory] = useState(transaction?.category || "Food");
  const [date, setDate] = useState(formatDateInput(transaction?.date));
  const [note, setNote] = useState(transaction?.note || "");
  const [formError, setFormError] = useState("");

  const availableCategories =
    transaction?.category && !CATEGORY_OPTIONS.includes(transaction.category)
      ? [transaction.category, ...CATEGORY_OPTIONS]
      : CATEGORY_OPTIONS;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const trimmedTitle = title.trim();
    const parsedAmount = Number(amount);

    if (!trimmedTitle) {
      setFormError("Please enter a transaction title.");
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount < 0.01) {
      setFormError("Please enter a valid amount of at least 0.01.");
      return;
    }

    if (!["income", "expense"].includes(type)) {
      setFormError("Please choose either income or expense.");
      return;
    }

    if (!category.trim()) {
      setFormError("Please select a category.");
      return;
    }

    if (!date) {
      setFormError("Please select a valid date.");
      return;
    }

    try {
      await onSubmit({
        title: trimmedTitle,
        amount: parsedAmount,
        type,
        category: category.trim(),
        date,
        note: note.trim(),
      });
    } catch (error) {
      setFormError(error.message || "Unable to save transaction.");
    }
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="tx-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="tx-modal-title">
              {isEditing ? "Edit Transaction" : "Add Transaction"}
            </h2>
            <p>
              {isEditing
                ? "Update the details of your recorded transaction."
                : "Record a new income or expense entry."}
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="tx-title">Title</label>
            <input
              id="tx-title"
              type="text"
              placeholder="e.g., Grocery Shopping, Monthly Salary"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError("");
              }}
              required
            />
          </div>

          <div className="modal-row">
            <div className="form-group">
              <label htmlFor="tx-type">Type</label>
              <select
                id="tx-type"
                value={type}
                onChange={(e) => {
                  setType(e.target.value);
                  if (formError) setFormError("");
                }}
                required
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tx-amount">Amount (₹)</label>
              <input
                id="tx-amount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (formError) setFormError("");
                }}
                required
              />
            </div>
          </div>

          <div className="modal-row">
            <div className="form-group">
              <label htmlFor="tx-category">Category</label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  if (formError) setFormError("");
                }}
                required
              >
                {availableCategories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (formError) setFormError("");
                }}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="tx-note">Note (Optional)</label>
            <input
              id="tx-note"
              type="text"
              placeholder="Add a short note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {formError && <p className="login-error">{formError}</p>}

          <div className="modal-actions">
            <button
              type="button"
              className="modal-cancel-btn"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="add-transaction-btn"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Transaction"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TransactionModal;
