import API_URL from '../config';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';

function Login() {
  const navigate = useNavigate();

  const isAdminLogin = window.location.pathname === '/admin-login';

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      setError('Please enter your email and password.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Login failed. Please try again.'
        );
      }

      // Restrict Admin Login to admin accounts
      if (isAdminLogin && data.user.role !== 'admin') {
        throw new Error('Access denied. Please use an Admin account.');
      }

      sessionStorage.setItem('foodloop_token', data.access_token);
      sessionStorage.setItem(
        'foodloop_user',
        JSON.stringify(data.user)
      );

      if (data.user.role === 'donor') {
        navigate('/donor-dashboard');
      } else if (data.user.role === 'ngo') {
        navigate('/ngo-dashboard');
      } else if (data.user.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        setError('Unknown account role.');
      }

    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server. Please make sure the backend is running.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <header className="login-navbar">
        <Link to="/" className="login-brand">
          <span className="login-brand-symbol">f.</span>
          foodloop<span className="login-brand-dot">.</span>
        </Link>

        <Link to="/" className="login-back">
          ← Back to home
        </Link>
      </header>

      <main className="login-main">
        <section className="login-intro">
          <span className="login-eyebrow">
            {isAdminLogin ? 'ADMIN PORTAL' : 'WELCOME BACK'}
          </span>

          <h1>
            {isAdminLogin ? (
              <>Manage the<br /><em>FoodLoop.</em></>
            ) : (
              <>Good to see<br /><em>you again.</em></>
            )}
          </h1>

          <p>
            {isAdminLogin
              ? 'Sign in with your administrator account to monitor FoodLoop.'
              : 'Your next meaningful connection starts here. Sign in and continue making good things happen.'}
          </p>

          <div className="login-quote">
            <span>✳</span>
            <div>
              <strong>Good food. Greater purpose.</strong>
              <small>Welcome to the FoodLoop community.</small>
            </div>
          </div>
        </section>

        <section className="login-card">
          <div className="login-card-heading">
            <span className="login-step">
              {isAdminLogin ? 'ADMINISTRATOR ACCOUNT' : 'YOUR FOODLOOP ACCOUNT'}
            </span>
            <h2>{isAdminLogin ? 'Admin sign in' : 'Sign in'}</h2>
            <p>Enter your details to continue.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="loginEmail">Email address</label>
              <input
                id="loginEmail"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>

            <div className="login-field">
              <label htmlFor="loginPassword">Password</label>

              <div className="login-password-wrapper">
                <input
                  id="loginPassword"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {!isAdminLogin && (
              <div className="login-options">
                <span>Secure sign in</span>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>
            )}

            {error && (
              <p className="login-message error">{error}</p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Log in'}
              {!loading && <span>↗</span>}
            </button>
          </form>

          {!isAdminLogin && (
            <>
              <div className="login-divider">
                <span>NEW TO FOODLOOP?</span>
              </div>

              <Link to="/roles" className="login-create-account">
                Create an account <span>↗</span>
              </Link>

              <div className="login-divider">
                <span>ADMINISTRATOR?</span>
              </div>

              <Link to="/admin-login" className="login-create-account">
                Admin Login <span>↗</span>
              </Link>
            </>
          )}

          {isAdminLogin && (
            <div className="login-divider">
              <Link to="/login" className="login-create-account">
                ← Back to regular login
              </Link>
            </div>
          )}
        </section>
      </main>

      <footer className="login-footer">
        <span>© 2026 FoodLoop</span>
        <span>Where surplus finds a purpose.</span>
      </footer>
    </div>
  );
}

export default Login;
