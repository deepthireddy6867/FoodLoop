import API_URL from '../config';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './CreateDonation.css';

function CreateDonation() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    foodName: '',
    category: '',
    quantity: '',
    servings: '',
    preparedTime: '',
    expiryTime: '',
    address: '',
    description: '',
  });

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
    setSuccess(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (Object.values(formData).some((value) => !value.trim())) {
      setMessage('Please complete all the fields before submitting.');
      setSuccess(false);
      return;
    }

    if (
      Number(formData.quantity) <= 0 ||
      Number(formData.servings) <= 0
    ) {
      setMessage('Quantity and servings must be greater than zero.');
      setSuccess(false);
      return;
    }

    const preparedDate = new Date(formData.preparedTime);
    const expiryDate = new Date(formData.expiryTime);

    if (
      Number.isNaN(preparedDate.getTime()) ||
      Number.isNaN(expiryDate.getTime()) ||
      expiryDate <= preparedDate
    ) {
      setMessage('Expiry time must be later than preparation time.');
      setSuccess(false);
      return;
    }

    if (expiryDate <= new Date()) {
      setMessage('Expiry time must be in the future.');
      setSuccess(false);
      return;
    }

    const token = sessionStorage.getItem('foodloop_token');

    if (!token) {
      setMessage('Please log in again to publish your donation.');
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const response = await fetch(`${API_URL}/donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          food_name: formData.foodName.trim(),
          category: formData.category,
          quantity: Number(formData.quantity),
          servings: Number(formData.servings),
          prepared_time: preparedDate.toISOString(),
          expiry_time: expiryDate.toISOString(),
          address: formData.address.trim(),
          description: formData.description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to publish donation. Please check your details.'
        );
      }

      setSuccess(true);
      setMessage('Your donation has been published successfully!');

      setFormData({
        foodName: '',
        category: '',
        quantity: '',
        servings: '',
        preparedTime: '',
        expiryTime: '',
        address: '',
        description: '',
      });

      // Allow the success message to be seen before navigating.
      // Stay on this page so the donor can see the confirmation.

    } catch (error) {
      setSuccess(false);

      setMessage(
        error.message === 'Failed to fetch'
          ? 'Unable to connect to the backend. Please check whether the server is running.'
          : error.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="create-donation-page">

      <header className="donation-navbar">
        <Link to="/" className="donation-brand">
          <span>f.</span> foodloop<span>.</span>
        </Link>

        <Link to="/donor-dashboard" className="donation-back">
          ← Back to dashboard
        </Link>
      </header>

      <main className="donation-content">

        <section className="donation-intro">
          <span className="donation-eyebrow">DONOR WORKSPACE / NEW LISTING</span>

          <h1>
            Share good food.
            <br />
            <em>Create good change.</em>
          </h1>

          <p>
            Have surplus food available? Tell us about it.
            We'll help connect your donation with organisations
            that can put it to good use.
          </p>
        </section>

        <section className="donation-form-card">

          <div className="donation-form-heading">
            <div>
              <span className="donation-step">DONATION DETAILS · 01</span>
              <h2>List your surplus food</h2>
              <p>Provide accurate details so NGOs can plan collection.</p>
            </div>

            <span className="donation-heading-icon">✳</span>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="donation-form-grid">

              <div className="donation-input-group">
                <label htmlFor="foodName">Food name</label>
                <input
                  id="foodName"
                  name="foodName"
                  type="text"
                  placeholder="e.g. Vegetable rice"
                  value={formData.foodName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="donation-input-group">
                <label htmlFor="category">Food category</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select food category</option>
                  <option value="Cooked meals">Cooked meals</option>
                  <option value="Fruits and vegetables">Fruits and vegetables</option>
                  <option value="Bakery items">Bakery items</option>
                  <option value="Packaged food">Packaged food</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="donation-input-group">
                <label htmlFor="quantity">Available quantity</label>
                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  placeholder="e.g. 10"
                  value={formData.quantity}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="donation-input-group">
                <label htmlFor="servings">Estimated servings</label>
                <input
                  id="servings"
                  name="servings"
                  type="number"
                  min="1"
                  placeholder="e.g. 50"
                  value={formData.servings}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="donation-input-group">
                <label htmlFor="preparedTime">Prepared / available time</label>
                <input
                  id="preparedTime"
                  name="preparedTime"
                  type="datetime-local"
                  value={formData.preparedTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="donation-input-group">
                <label htmlFor="expiryTime">Best before / expiry time</label>
                <input
                  id="expiryTime"
                  name="expiryTime"
                  type="datetime-local"
                  value={formData.expiryTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="donation-input-group full-width">
                <label htmlFor="address">Pickup address</label>
                <input
                  id="address"
                  name="address"
                  type="text"
                  placeholder="Enter complete pickup address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="donation-input-group full-width">
                <label htmlFor="description">Additional information</label>
                <textarea
                  id="description"
                  name="description"
                  rows="4"
                  placeholder="Describe the food, packaging, storage conditions or pickup instructions..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            <div className="donation-safety-note">
              <span>✦</span>
              <p>
                <strong>Food safety matters.</strong>
                Only list food that has been handled and stored safely.
                Provide accurate preparation and expiry information.
              </p>
            </div>

            {message && (
              <p className={`donation-message ${success ? 'success' : 'error'}`}>
                {message}
              </p>
            )}

            <div className="donation-form-actions">
              <Link to="/donor-dashboard" className="donation-cancel">
                Cancel
              </Link>

              <button
                type="submit"
                className="donation-submit"
                disabled={loading}
              >
                {loading ? 'Publishing...' : 'Publish donation'} <span>↗</span>
              </button>
            </div>

          </form>
        </section>

      </main>

      <footer className="donation-footer">
        <span>© 2026 FoodLoop</span>
        <span>Where surplus finds a purpose.</span>
      </footer>

    </div>
  );
}

export default CreateDonation;
