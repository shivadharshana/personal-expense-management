
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Features from "../components/Features";
import HowItWorks from "../components/HowItWorks";
import About from "../components/About";
import Footer from "../components/Footer";

function Home() {
  return (
    <div className="home-page">
      {/* Navigation Bar */}
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section" id="home">
        <div className="hero-content">
          <p className="hero-tag">
            PERSONAL FINANCE MANAGEMENT
          </p>

          <h1>
            Take Control of Your
            <span> Finances.</span>
          </h1>

          <p className="hero-description">
            Track your income, manage expenses, monitor
            your budget and make smarter financial
            decisions with ease.
          </p>

          {/* Get Started Button */}
          <Link to="/register" className="get-started-btn">
            Get Started
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <Features />

      {/* How It Works Section */}
      <HowItWorks />

      {/* About Section */}
      <About />

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default Home;
