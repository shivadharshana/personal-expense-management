
function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-content">
        <p className="section-tag">ABOUT OUR APPLICATION</p>

        <h2>
          Making Personal Finance
          <span> Simple and Clear.</span>
        </h2>

        <p>
          Managing money can become difficult when income,
          expenses and savings are not organised properly.
          Our Personal Expense Management application helps
          users manage their finances in one convenient place.
        </p>

        <p>
          From recording daily transactions to understanding
          spending patterns, the application provides simple
          tools to help users make informed financial decisions.
        </p>

        <div className="about-highlights">
          <div>
            <h3>Easy</h3>
            <p>Simple transaction management</p>
          </div>

          <div>
            <h3>Organised</h3>
            <p>All financial records in one place</p>
          </div>

          <div>
            <h3>Insightful</h3>
            <p>Clear spending summaries</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
