const STATUS_CONFIG = {
  connected: {
    label: "Connected",
    className: "status-connected",
  },
  connecting: {
    label: "Connecting",
    className: "status-connecting",
  },
  disconnected: {
    label: "Disconnected",
    className: "status-disconnected",
  },
};

function ConnectionStatus({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.disconnected;

  return (
    <div
      className={`connection-status ${config.className}`}
      role="status"
      aria-live="polite"
      title={`Real-time sync: ${config.label}`}
    >
      <span className="connection-dot" aria-hidden="true"></span>
      <span>{config.label}</span>
    </div>
  );
}

export default ConnectionStatus;
