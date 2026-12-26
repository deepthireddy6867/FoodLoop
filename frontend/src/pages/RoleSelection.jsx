
import { useNavigate } from 'react-router-dom';
import './RoleSelection.css';

const roles = [
  {
    id: 'donor',
    number: '01',
    icon: '♧',
    title: 'I have food to share',
    description:
      'I represent a restaurant, hostel, event or organisation with surplus food to donate.',
    action: 'Continue as a donor',
  },
  {
    id: 'ngo',
    number: '02',
    icon: '♡',
    title: 'I help communities',
    description:
      'I represent an NGO or community organisation looking to collect and redistribute food.',
    action: 'Continue as an NGO',
  },
];

function RoleSelection() {
  const navigate = useNavigate();

  return (
    <main className="role-page">
      <nav className="role-navbar">
        <a href="/" className="role-brand">
          <span className="role-brand-icon">f.</span>
          foodloop<span>.</span>
        </a>
        <a href="/" className="back-home">← Back to home</a>
      </nav>

      <section className="role-content">
        <div className="role-eyebrow">
          <span></span> LET'S MAKE AN IMPACT TOGETHER
        </div>

        <h1>
          Every good thing
          <br />
          starts with <em>you.</em>
        </h1>

        <p className="role-subtitle">
          Tell us how you'd like to be part of the FoodLoop community.
          Choose the role that best describes you.
        </p>

        <div className="role-cards">
          {roles.map((role) => (
            <article className="role-card" key={role.id}>
              <div className="role-card-top">
                <span className="role-icon">{role.icon}</span>
                <span className="role-number">{role.number}</span>
              </div>

              <h2>{role.title}</h2>
              <p>{role.description}</p>

              <button
                className="role-button"
                onClick={() => navigate(`/register?role=${role.id}`)}
              >
                {role.action} <span>↗</span>
              </button>
            </article>
          ))}
        </div>

        <p className="role-footer-note">
          Already part of FoodLoop?{' '}
          <button onClick={() => navigate('/login')}>Log in here</button>
        </p>
      </section>

      <footer className="role-bottom">
        <span>FOODLOOP © 2026</span>
        <span>Where surplus finds a purpose.</span>
      </footer>
    </main>
  );
}

export default RoleSelection;
