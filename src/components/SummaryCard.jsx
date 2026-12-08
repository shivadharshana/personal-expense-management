
function SummaryCard({ title, amount, change, icon, type }) {
  return (
    <div className="summary-card">
      <div className="summary-card-top">
        <div>
          <p className="summary-title">{title}</p>
          <h2>{amount}</h2>
        </div>

        <div className={`summary-icon ${type}`}>
          {icon}
        </div>
      </div>

      <p className="summary-change">{change}</p>
    </div>
  );
}

export default SummaryCard;
