
function TransactionList({ transactions }) {
  return (
    <div className="transactions-table-wrapper">
      <table className="transactions-table">
        <thead>
          <tr>
            <th>Transaction</th>
            <th>Category</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>
                <div className="transaction-name">
                  <span className="transaction-icon">
                    {transaction.icon}
                  </span>
                  {transaction.name}
                </div>
              </td>

              <td>{transaction.category}</td>
              <td>{transaction.date}</td>

              <td className={transaction.type}>
                {transaction.type === "income" ? "+" : "-"}
                ₹{transaction.amount.toLocaleString("en-IN")}
              </td>

              <td>
                <span className="status-badge">
                  {transaction.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TransactionList;
