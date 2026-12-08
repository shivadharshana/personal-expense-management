
function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div>
          <h2>Expense Management</h2>
          <p>
            Take control of your money and make smarter
            financial decisions.
          </p>
        </div>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">About</a>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Expense Management.
          All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
