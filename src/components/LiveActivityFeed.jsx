const formatTime = (timestamp) => {
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) {
    return "Just now";
  }
  return parsed.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

function LiveActivityFeed({ activities, onClear }) {
  return (
    <section className="dashboard-panel activity-panel" aria-label="Live activity feed">
      <div className="panel-heading">
        <div>
          <h2>Live Activity</h2>
          <p>Real-time updates across your sessions</p>
        </div>

        {activities.length > 0 && (
          <button
            type="button"
            className="activity-clear-btn"
            onClick={onClear}
          >
            Clear
          </button>
        )}
      </div>

      {activities.length === 0 ? (
        <div className="activity-empty">
          <p>No live updates yet.</p>
          <span>
            Changes made in any open window will appear here automatically.
          </span>
        </div>
      ) : (
        <ul className="activity-list">
          {activities.map((item) => (
            <li className="activity-item" key={item.id}>
              <span
                className={`activity-dot activity-dot-${item.kind}`}
                aria-hidden="true"
              ></span>
              <div className="activity-body">
                <p className="activity-message">{item.message}</p>
                <span className="activity-time">{formatTime(item.timestamp)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default LiveActivityFeed;
