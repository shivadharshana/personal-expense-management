
function Features() {
  const features = [
    {
      icon: "💸",
      title: "Expense Tracking",
      description: "Record and organize your daily expenses in one place."
    },
    {
      icon: "📊",
      title: "Budget Management",
      description: "Set monthly budgets and keep your spending under control."
    },
    {
      icon: "📈",
      title: "Financial Analytics",
      description: "Understand your spending habits through simple insights."
    },
    {
      icon: "🎯",
      title: "Savings Goals",
      description: "Set savings targets and track your progress."
    }
  ];

  return (
    <section className="features-section" id="features">
      <div className="section-heading">
        <p className="section-tag">WHAT WE OFFER</p>
        <h2>Everything You Need to Manage Your Money</h2>
        <p>
          Simple tools to help you track, plan and understand your finances.
        </p>
      </div>

      <div className="features-container">
        {features.map((feature, index) => (
          <div className="feature-card" key={index}>
            <div className="feature-icon">{feature.icon}</div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;
