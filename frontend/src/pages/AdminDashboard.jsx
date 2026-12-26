
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import LogoutButton from '../LogoutButton';
import './AdminDashboard.css';

const API_URL = 'http://127.0.0.1:8000';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('Overview');

  const [donations, setDonations] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = sessionStorage.getItem('foodloop_token');

  const fetchAdminData = async () => {
    if (!token) {
      setError('Please log in as an administrator.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [usersResponse, donationsResponse, statsResponse] =
        await Promise.all([
          fetch(`${API_URL}/admin/users`, { headers }),
          fetch(`${API_URL}/admin/donations`, { headers }),
          fetch(`${API_URL}/admin/stats`, { headers }),
        ]);

      if (
        usersResponse.status === 401 ||
        donationsResponse.status === 401 ||
        statsResponse.status === 401
      ) {
        throw new Error('Session expired. Please log in again.');
      }

      if (
        usersResponse.status === 403 ||
        donationsResponse.status === 403 ||
        statsResponse.status === 403
      ) {
        throw new Error('Access denied. Administrator access is required.');
      }

      if (
        !usersResponse.ok ||
        !donationsResponse.ok ||
        !statsResponse.ok
      ) {
        throw new Error('Unable to load administrator data.');
      }

      const usersData = await usersResponse.json();
      const donationsData = await donationsResponse.json();
      const statsData = await statsResponse.json();

      setUsers(usersData);
      setDonations(donationsData);
      setStats(statsData);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const filteredDonations = donations.filter(item =>
    `${item.id} ${item.food_name} ${item.donor_name} ${item.status} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const formatDonationId = id =>
    `FL${String(id).padStart(3, '0')}`;

  const formatDate = date => {
    if (!date) return '—';

    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="admin-layout">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <Link to="/" className="admin-brand">
          foodloop<span>.</span>
        </Link>

        <p className="admin-menu-label">ADMIN WORKSPACE</p>

        {['Overview', 'Donations', 'Users'].map(tab => (
          <button
            key={tab}
            className={`admin-nav ${
              activeTab === tab ? 'selected' : ''
            }`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'Overview'
              ? '⌂'
              : tab === 'Donations'
              ? '♧'
              : '♙'}{' '}
            {tab}
          </button>
        ))}

        <div className="admin-sidebar-bottom">

          <div className="admin-avatar">A</div>

          <div>
            <strong>Platform Admin</strong>
            <small>Administrator</small>
          </div>

          <LogoutButton className="admin-logout" />

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <main className="admin-main">

        {/* HEADER */}

        <header className="admin-header">

          <div>
            <p className="admin-eyebrow">
              FOODLOOP MANAGEMENT
            </p>

            <h1>
              {activeTab === 'Overview'
                ? 'Platform overview.'
                : activeTab === 'Donations'
                ? 'Donation management.'
                : 'Community members.'}
            </h1>
          </div>

          <span className="admin-status">
            <span></span> Admin workspace
          </span>

        </header>


        {/* WELCOME SECTION */}

        <section className="admin-welcome">

          <div>
            <p>YOUR PLATFORM. YOUR IMPACT.</p>

            <h2>
              Small actions. A more thoughtful world.
            </h2>

            <span>
              Monitor FoodLoop activity and keep the community connected.
            </span>
          </div>

          <div className="admin-welcome-icon">
            🌿
          </div>

        </section>


        {/* REFRESH */}

        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '16px'
        }}>
          <button
            type="button"
            onClick={fetchAdminData}
            disabled={loading}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: '1px solid #ddd',
              cursor: loading ? 'not-allowed' : 'pointer',
              background: '#fff',
            }}
          >
            {loading ? 'Refreshing...' : '↻ Refresh data'}
          </button>
        </div>


        {/* ERROR */}

        {error && (
          <div
            style={{
              padding: '14px',
              marginBottom: '20px',
              borderRadius: '8px',
              background: '#fff0f0',
              color: '#b42318',
            }}
          >
            {error}
          </div>
        )}


        {/* LOADING */}

        {loading && (
          <p>Loading platform data...</p>
        )}


        {!loading && !error && stats && (
          <>

            {/* STATISTICS */}

            <section className="admin-stat-grid">

              <div className="admin-stat">
                <span>Total users</span>
                <strong>{stats.total_users}</strong>
                <small>Registered community members</small>
              </div>

              <div className="admin-stat">
                <span>Total donations</span>
                <strong>{stats.total_donations}</strong>
                <small>All platform donations</small>
              </div>

              <div className="admin-stat">
                <span>Available</span>
                <strong>{stats.available_donations}</strong>
                <small>Waiting for pickup requests</small>
              </div>

              <div className="admin-stat">
                <span>Completed</span>
                <strong>{stats.completed_donations}</strong>
                <small>Successfully redistributed</small>
              </div>

            </section>


            {/* OVERVIEW */}

            {activeTab === 'Overview' && (

              <section className="admin-overview">

                <div className="admin-section-title">
                  <div>
                    <p className="admin-eyebrow">
                      PLATFORM ACTIVITY
                    </p>

                    <h2>Donation status</h2>
                  </div>
                </div>


                <div className="admin-status-grid">

                  <div>
                    <span>Available</span>
                    <strong>{stats.available_donations}</strong>
                  </div>

                  <div>
                    <span>Requested</span>
                    <strong>{stats.requested_donations}</strong>
                  </div>

                  <div>
                    <span>Accepted</span>
                    <strong>{stats.accepted_donations}</strong>
                  </div>

                  <div>
                    <span>Picked Up</span>
                    <strong>{stats.picked_up_donations}</strong>
                  </div>

                  <div>
                    <span>Completed</span>
                    <strong>{stats.completed_donations}</strong>
                  </div>

                  <div>
                    <span>Expired</span>
                    <strong>{stats.expired_donations}</strong>
                  </div>

                </div>


                <h2 className="admin-recent-title">
                  Recent donations
                </h2>

                <DonationTable
                  donations={donations.slice(0, 4)}
                  formatDonationId={formatDonationId}
                  formatDate={formatDate}
                />

              </section>

            )}


            {/* DONATIONS */}

            {activeTab === 'Donations' && (

              <section className="admin-management">

                <div className="admin-section-title">

                  <div>
                    <p className="admin-eyebrow">
                      RECORDS
                    </p>

                    <h2>All donations</h2>
                  </div>

                  <span>
                    {filteredDonations.length} records
                  </span>

                </div>


                <input
                  className="admin-search"
                  placeholder="Search by food, donor, ID or status..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />


                <DonationTable
                  donations={filteredDonations}
                  formatDonationId={formatDonationId}
                  formatDate={formatDate}
                />

              </section>

            )}


            {/* USERS */}

            {activeTab === 'Users' && (

              <section className="admin-management">

                <div className="admin-section-title">

                  <div>
                    <p className="admin-eyebrow">
                      COMMUNITY
                    </p>

                    <h2>Registered users</h2>
                  </div>

                  <span>
                    {users.length} users
                  </span>

                </div>


                {/* USER STATISTICS */}

                <div className="admin-status-grid">

                  <div>
                    <span>Donors</span>
                    <strong>{stats.total_donors}</strong>
                  </div>

                  <div>
                    <span>NGOs</span>
                    <strong>{stats.total_ngos}</strong>
                  </div>

                  <div>
                    <span>Administrators</span>
                    <strong>{stats.total_admins}</strong>
                  </div>

                </div>


                <div className="admin-user-list">

                  {users.map(user => (

                    <div className="admin-user" key={user.id}>

                      <div className="admin-user-avatar">
                        {user.full_name.charAt(0).toUpperCase()}
                      </div>

                      <div className="admin-user-info">

                        <strong>{user.full_name}</strong>

                        <small>{user.email}</small>

                        {user.organisation && (
                          <small>{user.organisation}</small>
                        )}

                      </div>

                      <span className="admin-role">
                        {user.role.toUpperCase()}
                      </span>

                    </div>

                  ))}

                  {users.length === 0 && (
                    <p className="admin-empty">
                      No registered users found.
                    </p>
                  )}

                </div>

              </section>

            )}

          </>
        )}


        <footer className="admin-footer">
          FoodLoop · Managing resources with purpose.
        </footer>

      </main>

    </div>
  );
}


// ---------------- DONATION TABLE ----------------

function DonationTable({
  donations,
  formatDonationId,
  formatDate
}) {

  return (

    <div className="admin-table-wrap">

      <table className="admin-table">

        <thead>
          <tr>
            <th>ID</th>
            <th>Food</th>
            <th>Donor</th>
            <th>Quantity</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>


        <tbody>

          {donations.map(item => (

            <tr key={item.id}>

              <td>
                {formatDonationId(item.id)}
              </td>

              <td>
                <strong>{item.food_name}</strong>
                <br />
                <small>{item.category}</small>
              </td>

              <td>
                {item.donor_name}
                <br />
                <small>{item.donor_email}</small>
              </td>

              <td>
                {item.quantity}
                <br />
                <small>{item.servings} servings</small>
              </td>

              <td>
                <span
                  className={`admin-badge ${item.status
                    .toLowerCase()
                    .replaceAll(' ', '-')}`}
                >
                  {item.status}
                </span>
              </td>

              <td>
                {formatDate(item.created_at)}
              </td>

            </tr>

          ))}

        </tbody>

      </table>


      {donations.length === 0 && (
        <p className="admin-empty">
          No donations found.
        </p>
      )}

    </div>

  );
}


export default AdminDashboard;
