
import './App.css';

const features = [
  {
    number: '01',
    icon: '♧',
    title: 'Rescue surplus food',
    description:
      'Give perfectly good surplus food a second chance instead of letting it go to waste.',
  },
  {
    number: '02',
    icon: '↗',
    title: 'Connect with purpose',
    description:
      'Bring food donors and trusted NGOs together through one simple platform.',
  },
  {
    number: '03',
    icon: '✳',
    title: 'Create lasting impact',
    description:
      'Turn everyday surplus into meaningful meals and measurable change.',
  },
];

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="brand">
          <span className="brand-symbol">f.</span>
          foodloop<span className="brand-period">.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#mission">Our mission</a>
          <a href="#how">How it works</a>
        </div>

        <div className="nav-actions">
          <a href="/login" className="login-link">Log in</a>
          <a href="/roles" className="nav-cta">
            Join FoodLoop <span>↗</span>
          </a>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="live-dot"></span>
              GOOD FOOD. GREATER PURPOSE.
            </div>

            <h1>
              A little extra.
              <br />
              <em>A lot of good.</em>
            </h1>

            <p className="hero-description">
              Every day, good food goes to waste while someone needs a meal.
              FoodLoop brings people together to change that — one thoughtful
              connection at a time.
            </p>

            <div className="hero-actions">
              <a href="/roles" className="button-primary">
                Be part of the change <span>↗</span>
              </a>
              <a href="#how" className="button-text">
                Discover how it works <span>→</span>
              </a>
            </div>

            <div className="hero-note">
              <div className="avatar-stack">
                <span>F</span><span>N</span><span>♡</span>
              </div>
              <p>Connecting communities through food.</p>
            </div>
          </div>

          <div className="hero-image-area">
            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
                alt="Fresh, nourishing food prepared for sharing"
              />
              <div className="image-overlay"></div>
              <div className="image-caption">
                <span>THE POWER OF SHARING</span>
                <p>Good food deserves a good destination.</p>
              </div>
            </div>

            <div className="floating-note">
              <span className="note-icon">✳</span>
              <div>
                <strong>Less waste.</strong>
                <p>More possibilities.</p>
              </div>
            </div>

            <span className="decorative-star">✳</span>
          </div>
        </section>

        <section className="mission" id="mission">
          <div className="mission-label">01 / WHY FOODLOOP</div>
          <div className="mission-content">
            <h2>
              The future of food
              <br />
              <em>is sharing it.</em>
            </h2>
            <div className="mission-copy">
              <p>
                FoodLoop is built on a simple belief: surplus food should
                become someone's opportunity, not another reason for waste.
              </p>
              <p>
                We connect donors with organisations that can put that food
                where it matters most.
              </p>
            </div>
          </div>
        </section>

        <section className="features-section" id="how">
          <div className="section-top">
            <div>
              <div className="mission-label">02 / THE FOODLOOP DIFFERENCE</div>
              <h2>
                Small actions.
                <br />
                <em>Meaningful change.</em>
              </h2>
            </div>
            <p className="section-intro">
              A smarter, simpler way to make sure good food finds its way
              to people who need it.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.number}>
                <div className="feature-top">
                  <span className="feature-icon">{feature.icon}</span>
                  <span className="feature-number">{feature.number}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="feature-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section className="steps-section">
          <div className="mission-label">03 / HOW IT WORKS</div>
          <h2>
            Three steps.
            <br />
            <em>One better world.</em>
          </h2>

          <div className="steps-grid">
            <div className="step">
              <span>01</span>
              <h3>Share</h3>
              <p>Donors list the surplus food they have available.</p>
            </div>
            <div className="step">
              <span>02</span>
              <h3>Connect</h3>
              <p>NGOs discover suitable donations and request collection.</p>
            </div>
            <div className="step">
              <span>03</span>
              <h3>Redistribute</h3>
              <p>Food reaches communities where it can make a difference.</p>
            </div>
          </div>
        </section>

        <section className="final-cta" id="join">
          <div className="cta-decoration">✳</div>
          <div className="mission-label">04 / MAKE A DIFFERENCE</div>
          <h2>
            Let good food
            <br />
            <em>go further.</em>
          </h2>
          <p>
            Be part of a community that believes every meal matters.
          </p>
          <a href="/roles" className="cta-button">
            Get started with FoodLoop <span>↗</span>
          </a>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="brand footer-brand">
          <span className="brand-symbol">f.</span>
          foodloop<span className="brand-period">.</span>
        </a>
        <p>Where surplus finds a purpose.</p>
        <span>© 2026 FoodLoop. Made with purpose.</span>
      </footer>
    </div>
  );
}

export default App;
