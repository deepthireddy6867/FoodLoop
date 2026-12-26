import API_URL from '../config';
import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import './Register.css';

function Register() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') || 'donor';

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    organisation: '',
    password: '',
    confirmPassword: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    // Validate fields
    if (Object.values(formData).some((value) => !value.trim())) {
      setError('Please fill in all the fields.');
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError('Enter a valid 10-digit phone number.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      // Connect React to FastAPI registration endpoint
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          organisation: formData.organisation.trim(),
          password: formData.password,
          role: role === 'ngo' ? 'ngo' : 'donor',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Registration failed. Please check your details.'
        );
      }

      setSuccess(
        `Welcome to FoodLoop, ${data.full_name}! Your account has been created successfully.`
      );

      // Clear the form after successful registration
      setFormData({
        fullName: '',
        email: '',
        phone: '',
        organisation: '',
        password: '',
        confirmPassword: '',
      });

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
    <div className="register-page">
      <header className="register-navbar">
        <Link to="/" className="register-brand">
          <span className="register-brand-symbol">f.</span>
          foodloop<span className="register-brand-dot">.</span>
        </Link>

        <Link to="/roles" className="register-back">
          ← Change role
        </Link>
      </header>

      <main className="register-layout">
        <section className="register-intro">
          <span className="register-eyebrow">
            A COMMUNITY THAT CARES
          </span>

          <h1>
            Good things
            <br />
            <em>start with you.</em>
          </h1>

          <p>
            Join a growing community that believes surplus food
            deserves a better destination. Together, we can turn
            everyday excess into meaningful impact.
          </p>

          <div className="register-quote">
            <span>✳</span>
            <div>
              <strong>Every meal matters.</strong>
              <small>Every connection makes a difference.</small>
            </div>
          </div>
        </section>

        <section className="register-card">
          <div className="register-card-heading">
            <span className="register-step">GET STARTED · 01</span>
            <h2>Create your account</h2>
            <p>Tell us a little about yourself.</p>
          </div>

          <div className="selected-role">
            <div>
              <span className="role-label">REGISTERING AS</span>
              <strong>
                {role === 'ngo' ? 'NGO / Organisation' : 'Food Donor'}
              </strong>
            </div>
            <span className="role-symbol">
              {role === 'ngo' ? '♡' : '✳'}
            </span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="register-field">
              <label htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
              />
            </div>

            <div className="register-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="register-field">
              <label htmlFor="phone">Phone number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength="10"
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="register-field">
              <label htmlFor="organisation">
                {role === 'ngo'
                  ? 'Organisation name'
                  : 'Business / Institution name'}
              </label>
              <input
                id="organisation"
                name="organisation"
                type="text"
                placeholder="Enter organisation or business name"
                value={formData.organisation}
                onChange={handleChange}
              />
            </div>

            <div className="register-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password (8+ characters)"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="register-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Enter your password again"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>

            {error && (
              <p className="register-message error">{error}</p>
            )}

            {success && (
              <p className="register-message success">{success}</p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create account'}
              {!loading && <span>↗</span>}
            </button>
          </form>

          <p className="register-login">
            Already part of FoodLoop? <Link to="/login">Log in</Link>
          </p>
        </section>
      </main>

      <footer className="register-footer">
        <span>© 2026 FoodLoop</span>
        <span>Where surplus finds a purpose.</span>
      </footer>
    </div>
  );
}

export default Register;
