
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LogoutButton from '../LogoutButton';
import './NGODashboard.css';

const API_URL = 'http://127.0.0.1:8000';

function getFoodIcon(category) {
  const icons = {
    'Cooked meals': '🍱',
    'Fruits and vegetables': '🥗',
    'Bakery items': '🥐',
    'Packaged food': '🥡',
    Other: '🍽️',
  };

  return icons[category] || '🍽️';
}

function formatDate(date) {
  if (!date) return 'Not specified';

  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function NGODashboard() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const token = sessionStorage.getItem('foodloop_token');

  async function loadDashboard() {
    if (!token) {
      setError('Please log in to view available donations.');
      setLoading(false);
      return;
    }

    try {
      const [donationsResponse, requestsResponse] = await Promise.all([
        fetch(`${API_URL}/donations`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_URL}/pickup-requests/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const donationsData = await donationsResponse.json();
      const requestsData = await requestsResponse.json();

      if (!donationsResponse.ok) {
        throw new Error(
          donationsData.detail || 'Unable to load donations.'
        );
      }

      if (!requestsResponse.ok) {
        throw new Error(
          requestsData.detail || 'Unable to load your pickup requests.'
        );
      }

      setDonations(donationsData);
      setRequests(requestsData);
      setError('');
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server. Please check whether the backend is running.'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleRequest(id) {
    if (!token || submittingId !== null) return;

    setSubmittingId(id);
    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/pickup-requests?donation_id=${id}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to submit pickup request.'
        );
      }

      setMessage('Pickup request submitted successfully!');

      await loadDashboard();
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server.'
          : err.message
      );
    } finally {
      setSubmittingId(null);
    }
  }

  // Update pickup tracking status
  async function handleUpdateStatus(requestId, newStatus) {
    if (!token || submittingId !== null) return;

    setSubmittingId(requestId);
    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/pickup-requests/${requestId}/status`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to update pickup status.'
        );
      }

      setMessage(
        newStatus === 'Picked Up'
          ? 'Donation successfully marked as Picked Up!'
          : 'Donation successfully marked as Completed!'
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the server.'
          : err.message
      );
    } finally {
      setSubmittingId(null);
    }
  }

  const filteredDonations = donations.filter((item) => {
    const matchesSearch =
      item.food_name.toLowerCase().includes(search.toLowerCase()) ||
      item.address.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === 'All' || item.category === category;

    return (
      matchesSearch &&
      matchesCategory &&
      item.status === 'Available'
    );
  });

  const totalServings = donations.reduce(
    (total, item) => total + item.servings,
    0
  );

  return (
    <div className="ngo-dashboard">
      <aside className="ngo-sidebar">
        <Link to="/" className="ngo-brand">
          foodloop<span>.</span>
        </Link>

        <p className="ngo-menu-label">WORKSPACE</p>

        <a className="ngo-nav-item active" href="#overview">
          ⌂ Overview
        </a>
        <a className="ngo-nav-item" href="#discover">
          ♧ Find donations
        </a>
        <a className="ngo-nav-item" href="#requests">
          ↗ My requests
        </a>

        <div className="ngo-sidebar-bottom">
          <div className="ngo-profile">
            <div className="ngo-avatar">N</div>
            <div>
              <strong>Community NGO</strong>
              <small>NGO Account</small>
            </div>
          </div>

          <LogoutButton className="ngo-logout" />
        </div>
      </aside>

      <main className="ngo-main" id="overview">
        <header className="ngo-topbar">
          <div>
            <p className="ngo-eyebrow">NGO WORKSPACE</p>
            <h1>Good things start here.</h1>
          </div>

          <span className="ngo-live">
            <span></span> Community network active
          </span>
        </header>

        <section className="ngo-welcome">
          <div>
            <p className="ngo-eyebrow">MAKING AN IMPACT</p>
            <h2>Every meal shared is a life touched.</h2>
            <p>
              Discover surplus food near you and help make sure it reaches
              the people who need it.
            </p>
            <a href="#discover" className="ngo-welcome-btn">
              Explore donations ↗
            </a>
          </div>

          <div className="ngo-welcome-icon">🌱</div>
        </section>

        <section className="ngo-stats">
          <div className="ngo-stat-card">
            <span>Available donations</span>
            <strong>
              {loading
                ? '...'
                : donations.filter(
                    (item) => item.status === 'Available'
                  ).length}
            </strong>
            <small>Ready to be explored</small>
          </div>

          <div className="ngo-stat-card">
            <span>My requests</span>
            <strong>{loading ? '...' : requests.length}</strong>
            <small>Requests submitted</small>
          </div>

          <div className="ngo-stat-card">
            <span>Meals to rescue</span>
            <strong>{loading ? '...' : totalServings}</strong>
            <small>Servings across available donations</small>
          </div>
        </section>

        <section className="ngo-discover" id="discover">
          <div className="ngo-section-heading">
            <div>
              <p className="ngo-eyebrow">FIND GOOD FOOD</p>
              <h2>Available donations</h2>
              <p>Explore food shared by donors in your community.</p>
            </div>

            <span className="ngo-results">
              {filteredDonations.length} results
            </span>
          </div>

          <div className="ngo-filters">
            <input
              type="text"
              placeholder="Search food or location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All categories</option>
              <option value="Cooked meals">Cooked meals</option>
              <option value="Fruits and vegetables">
                Fruits and vegetables
              </option>
              <option value="Bakery items">Bakery items</option>
              <option value="Packaged food">Packaged food</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {message && (
            <p className="ngo-empty">{message}</p>
          )}

          {loading && (
            <p className="ngo-empty">
              Loading available donations...
            </p>
          )}

          {!loading && error && (
            <p className="ngo-empty">{error}</p>
          )}

          {!loading && !error && (
            <>
              <div className="ngo-donation-grid">
                {filteredDonations.map((item) => (
                  <article className="ngo-donation-card" key={item.id}>
                    <div className="ngo-food-icon">
                      {getFoodIcon(item.category)}
                    </div>

                    <div className="ngo-card-top">
                      <span className="ngo-available">{item.status}</span>
                      <small>FL{String(item.id).padStart(3, '0')}</small>
                    </div>

                    <h3>{item.food_name}</h3>

                    <p className="ngo-donor-name">
                      Donated by Donor #{item.donor_id}
                    </p>

                    <div className="ngo-food-details">
                      <p>
                        <span>Quantity</span>
                        <strong>{item.quantity} units</strong>
                      </p>

                      <p>
                        <span>Servings</span>
                        <strong>{item.servings} meals</strong>
                      </p>

                      <p>
                        <span>Location</span>
                        <strong>{item.address}</strong>
                      </p>

                      <p>
                        <span>Best before</span>
                        <strong>{formatDate(item.expiry_time)}</strong>
                      </p>
                    </div>

                    <button
                      className="ngo-request-btn"
                      onClick={() => handleRequest(item.id)}
                      disabled={submittingId !== null}
                    >
                      {submittingId === item.id
                        ? 'Submitting...'
                        : 'Request pickup ↗'}
                    </button>
                  </article>
                ))}
              </div>

              {filteredDonations.length === 0 && (
                <p className="ngo-empty">
                  No matching donations found. Try another search.
                </p>
              )}
            </>
          )}
        </section>

        {/* MY PICKUP REQUESTS AND TRACKING */}
        <section className="ngo-my-requests" id="requests">
          <h2>My pickup requests</h2>

          {requests.length === 0 ? (
            <p>You haven't requested any donations yet.</p>
          ) : (
            <div className="ngo-request-list">
              {requests.map((request) => (
                <div key={request.id}>
                  <p>
                    <strong>
                      Request #{request.id}
                    </strong>
                    {' — '}
                    Donation #{request.donation_id}
                  </p>

                  <p>
                    Request status:{' '}
                    <strong>{request.status}</strong>
                  </p>

                  <p>
                    Donation status:{' '}
                    <strong>
                      {request.donation_status || 'Loading status...'}
                    </strong>
                  </p>

                  <small>
                    Submitted: {formatDate(request.created_at)}
                  </small>

                  <div style={{ marginTop: '14px' }}>
                    {request.status === 'Pending' && (
                      <span>
                        Waiting for donor approval.
                      </span>
                    )}

                    {request.status === 'Rejected' && (
                      <span>
                        This pickup request was rejected.
                      </span>
                    )}

                    {request.status === 'Accepted' &&
                      request.donation_status === 'Accepted' && (
                        <button
                          className="ngo-request-btn"
                          onClick={() =>
                            handleUpdateStatus(
                              request.id,
                              'Picked Up'
                            )
                          }
                          disabled={submittingId !== null}
                        >
                          {submittingId === request.id
                            ? 'Updating...'
                            : 'Mark Picked Up ✓'}
                        </button>
                      )}

                    {request.status === 'Accepted' &&
                      request.donation_status === 'Picked Up' && (
                        <button
                          className="ngo-request-btn"
                          onClick={() =>
                            handleUpdateStatus(
                              request.id,
                              'Completed'
                            )
                          }
                          disabled={submittingId !== null}
                        >
                          {submittingId === request.id
                            ? 'Updating...'
                            : 'Mark Completed ✓'}
                        </button>
                      )}

                    {request.donation_status === 'Completed' && (
                      <p style={{ color: '#24734d', fontWeight: '600' }}>
                        ✓ Donation successfully completed!
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="ngo-footer">
          FoodLoop · Connecting surplus with purpose.
        </footer>
      </main>
    </div>
  );
}

export default NGODashboard;
