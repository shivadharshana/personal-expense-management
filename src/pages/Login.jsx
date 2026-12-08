
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    // Temporary demo credentials
    const demoEmail = "demo@example.com";
    const demoPassword = "Demo@123";

    if (email === demoEmail && password === demoPassword) {
      setError("");

      // Navigate to dashboard
      navigate("/dashboard");
    } else {
      setError("Invalid email or password. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <Link to="/" className="auth-logo">
          Expense<span>.</span>
        </Link>

        <h1>Welcome Back!</h1>

        <p className="auth-subtitle">
          Login to manage your personal finances.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
          >
            Login
          </button>

        </form>

        <p className="demo-info">
          Demo Email: demo@example.com
          <br />
          Demo Password: Demo@123
        </p>

        <p className="auth-switch">
          Don't have an account?
          <Link to="/register"> Sign Up</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
