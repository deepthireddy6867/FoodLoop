
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LogoutButton from '../LogoutButton';
import './DonorDashboard.css';

const API_URL = 'http://127.0.0.1:8000';

function DonorDashboard() {
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const storedUser = sessionStorage.getItem('foodloop_user');
  let user = {};

  try {
    user = storedUser ? JSON.parse(storedUser) : {};
  } catch {
    user = {};
  }

  const firstName = user.full_name
    ? user.full_name.split(' ')[0]
    : 'Donor';

  const token = sessionStorage.getItem('foodloop_token');

  async function loadDashboard(showRefresh = false) {
    if (!token) {
      setError('Please log in again to view your dashboard.');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    if (showRefresh) {
      setRefreshing(true);
    }

    try {
      const [donationsResponse, requestsResponse] = await Promise.all([
        fetch(`${API_URL}/donations/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_URL}/pickup-requests/incoming`, {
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
          requestsData.detail || 'Unable to load incoming requests.'
        );
      }

      setDonations(donationsData);
      setRequests(requestsData);
      setError('');
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the backend.'
          : err.message
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleDecision(requestId, decision) {
    if (!token || processingId !== null) return;

    setProcessingId(requestId);
    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/pickup-requests/${requestId}/respond`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: decision,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to update pickup request.'
        );
      }

      setMessage(
        decision === 'Accepted'
          ? 'Pickup request accepted successfully!'
          : 'Pickup request rejected successfully.'
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to the backend.'
          : err.message
      );
    } finally {
      setProcessingId(null);
    }
  }

  const totalDonations = donations.length;

  const activeDonations = donations.filter(
    (donation) =>
      ['Available', 'Requested', 'Accepted'].includes(donation.status)
  ).length;

  const completedDonations = donations.filter(
    (donation) => donation.status === 'Completed'
  );

  const mealsShared = completedDonations.reduce(
    (total, donation) => total + (Number(donation.servings) || 0),
    0
  );

  const completedPickups = completedDonations.length;

  const pendingRequests = requests.filter(
    (request) => request.status === 'Pending'
  );

  // Get the current donation status using its ID.
  function getDonationStatus(donationId) {
    const donation = donations.find(
      (donation) => donation.id === donationId
    );

    return donation ? donation.status : 'Unknown';
  }

  function formatDate(dateValue) {
    if (!dateValue) return '—';

    return new Date(dateValue).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  function getStatusType(status) {
    switch (status) {
      case 'Available':
        return 'available';

      case 'Requested':
      case 'Accepted':
        return 'requested';

      case 'Picked Up':
      case 'Completed':
        return 'completed';

      case 'Expired':
        return 'expired';

      case 'Rejected':
        return 'expired';

      default:
        return 'available';
    }
  }

  return (
    <div className="donor-dashboard">

      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span>f.</span> foodloop<span className="brand-dot">.</span>
        </Link>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="dashboard-nav">
          <a href="#overview" className="nav-item active">
            <span>◫</span> Overview
          </a>

          <a href="#donations" className="nav-item">
            <span>♧</span> My donations
          </a>

          <a href="#requests" className="nav-item">
            <span>↗</span> Pickup requests
          </a>

          <a href="#impact" className="nav-item">
            <span>✳</span> My impact
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span>✦</span>
            <strong>Every meal counts.</strong>
            <p>Your contribution creates a meaningful difference.</p>
          </div>

          <LogoutButton className="sidebar-logout" />
        </div>
      </aside>

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <span className="dashboard-date">
              DONOR WORKSPACE
            </span>

            <h1>
              Your impact, <em>in motion.</em>
            </h1>

            <p>Welcome back, {firstName}!</p>
          </div>

          <div className="dashboard-profile">
            <div className="profile-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.full_name || 'Food Donor'}</strong>
              <span>Donor account</span>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome" id="overview">
          <div>
            <span className="welcome-label">MAKE TODAY COUNT</span>

            <h2>
              Have extra food?
              <br />
              <em>Someone could use it.</em>
            </h2>

            <p>
              Share your surplus food with organisations that can
              put it to good use.
            </p>

            <Link to="/donations/new" className="welcome-button">
              + Create a donation <span>↗</span>
            </Link>
          </div>

          <div className="welcome-decoration">✳</div>
        </section>

        {/* DONOR STATISTICS */}

        <section className="dashboard-stats" id="impact">

          <div className="stat-card">
            <div className="stat-heading">
              <span>Total donations</span>
              <span className="stat-icon">♧</span>
            </div>

            <h3>{loading ? '—' : totalDonations}</h3>
            <p>Food listings created</p>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Meals shared</span>
              <span className="stat-icon">♡</span>
            </div>

            <h3>{loading ? '—' : mealsShared}</h3>
            <p>Servings in completed donations</p>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Active donations</span>
              <span className="stat-icon">◷</span>
            </div>

            <h3>{loading ? '—' : activeDonations}</h3>
            <p>Awaiting collection or action</p>
          </div>

          <div className="stat-card">
            <div className="stat-heading">
              <span>Completed pickups</span>
              <span className="stat-icon">✓</span>
            </div>

            <h3>{loading ? '—' : completedPickups}</h3>
            <p>Successfully collected</p>
          </div>

        </section>

        {/* INCOMING PICKUP REQUESTS */}

        <section className="donations-section" id="requests">

          <div className="donations-heading">
            <div>
              <span className="dashboard-section-label">
                NGO ACTIVITY
              </span>

              <h2>Incoming pickup requests</h2>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap'
            }}>
              <span className="donation-count">
                {loading ? 'LOADING...' : `${pendingRequests.length} PENDING`}
              </span>

              <button
                type="button"
                onClick={() => loadDashboard(true)}
                disabled={loading || refreshing || processingId !== null}
              >
                {refreshing ? 'Refreshing...' : '↻ Refresh'}
              </button>
            </div>
          </div>

          {message && (
            <p className="ngo-empty">{message}</p>
          )}

          {error && (
            <p className="ngo-empty">{error}</p>
          )}

          {loading ? (
            <p>Loading incoming requests...</p>
          ) : requests.length === 0 ? (
            <p>No pickup requests received yet.</p>
          ) : (
            <div className="donation-table-wrapper">
              <table className="donation-table">

                <thead>
                  <tr>
                    <th>REQUEST</th>
                    <th>DONATION ID</th>
                    <th>NGO ID</th>
                    <th>REQUEST STATUS</th>
                    <th>DONATION STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {requests.map((request) => {
                    const donationStatus = getDonationStatus(
                      request.donation_id
                    );

                    return (
                      <tr key={request.id}>

                        <td>
                          Request #{request.id}
                          <br />
                          <small>{formatDate(request.created_at)}</small>
                        </td>

                        <td>
                          FL{String(request.donation_id).padStart(3, '0')}
                        </td>

                        <td>NGO #{request.ngo_id}</td>

                        <td>
                          <span
                            className={`donation-status ${
                              getStatusType(request.status)
                            }`}
                          >
                            {request.status}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`donation-status ${
                              getStatusType(donationStatus)
                            }`}
                          >
                            {donationStatus}
                          </span>
                        </td>

                        <td>
                          {request.status === 'Pending' ? (
                            <div style={{
                              display: 'flex',
                              gap: '8px',
                              flexWrap: 'wrap'
                            }}>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDecision(request.id, 'Accepted')
                                }
                                disabled={processingId !== null}
                              >
                                {processingId === request.id
                                  ? 'Please wait...'
                                  : 'Accept'}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDecision(request.id, 'Rejected')
                                }
                                disabled={processingId !== null}
                              >
                                {processingId === request.id
                                  ? 'Please wait...'
                                  : 'Reject'}
                              </button>
                            </div>
                          ) : (
                            <span>Responded</span>
                          )}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}
        </section>

        {/* DONATION HISTORY */}

        <section className="donations-section" id="donations">

          <div className="donations-heading">
            <div>
              <span className="dashboard-section-label">
                YOUR ACTIVITY
              </span>

              <h2>Recent donations</h2>
            </div>

            <span className="donation-count">
              {loading ? 'LOADING...' : `${totalDonations} LISTINGS`}
            </span>
          </div>

          <div className="donation-table-wrapper">

            <table className="donation-table">

              <thead>
                <tr>
                  <th>DONATION</th>
                  <th>QUANTITY</th>
                  <th>DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>

                {loading && (
                  <tr>
                    <td colSpan="4">
                      Loading your donations...
                    </td>
                  </tr>
                )}

                {!loading && !error && donations.length === 0 && (
                  <tr>
                    <td colSpan="4">
                      No donations yet. Create your first donation!
                    </td>
                  </tr>
                )}

                {!loading && donations.map((donation) => (
                  <tr key={donation.id}>

                    <td>
                      <div className="donation-name">
                        <strong>{donation.food_name}</strong>
                        <span>FL{String(donation.id).padStart(3, '0')}</span>
                      </div>
                    </td>

                    <td>{donation.servings} servings</td>

                    <td>{formatDate(donation.created_at)}</td>

                    <td>
                      <span
                        className={`donation-status ${getStatusType(donation.status)}`}
                      >
                        {donation.status}
                      </span>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        </section>

        <footer className="dashboard-footer">
          <span>FOODLOOP · DONOR WORKSPACE</span>
          <span>Where surplus finds a purpose.</span>
        </footer>

      </main>
    </div>
  );
}

export default DonorDashboard;
