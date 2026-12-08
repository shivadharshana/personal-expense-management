
function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Create Your Account",
      description:
        "Sign up and create your personal account to start managing your finances."
    },
    {
      number: "02",
      title: "Track Your Transactions",
      description:
        "Add your income and daily expenses to keep all your financial records organised."
    },
    {
      number: "03",
      title: "Analyze Your Finances",
      description:
        "View your spending patterns, monitor your budget and make better financial decisions."
    }
  ];

  return (
    <section className="how-it-works-section" id="how-it-works">
      <div className="section-heading">
        <p className="section-tag">HOW IT WORKS</p>

        <h2>Manage Your Money in Three Simple Steps</h2>

        <p>
          Start tracking your finances with a simple and
          easy-to-follow process.
        </p>
      </div>

      <div className="steps-container">
        {steps.map((step) => (
          <div className="step-card" key={step.number}>
            <div className="step-number">
              {step.number}
            </div>

            <h3>{step.title}</h3>

            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default HowItWorks;
