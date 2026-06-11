import React from 'react'

interface LandingPageProps {
  onExplore: () => void
  onLaunch: (view: 'friction' | 'gravity' | 'solar' | 'planet' | 'star' | 'blackhole' | 'satellite' | 'ai_tutor' | 'quiz_center') => void
}

export default function LandingPage({ onExplore, onLaunch }: LandingPageProps) {
  return (
    <div className="landing-container">
      {/* Cinematic animated nebula background layer */}
      <div className="landing-stars"></div>
      <div className="landing-nebula-violet"></div>
      <div className="landing-nebula-indigo"></div>
      <div className="landing-nebula-cyan"></div>
      <div className="landing-planet-floating earth"></div>
      <div className="landing-planet-floating mars"></div>
      <div className="landing-planet-floating saturn"></div>

      <header className="landing-header">
        <div className="logo-text">Cosmic Physics AI</div>
        <button className="explore-nav-btn" onClick={onExplore}>
          Enter Platform ➔
        </button>
      </header>

      <section className="landing-hero">
        <h1 className="hero-title animate-glow">Physics Playground AI</h1>
        <p className="hero-subtitle">
          An interactive 3D laboratory and space explorer powered by AI Tutor guidance. 
          Designed for children, students, teachers, and adults to discover the wonders of physics.
        </p>
        <div className="hero-cta-group">
          <button className="cta-btn primary-glow" onClick={onExplore}>
            Explore Dashboard 🚀
          </button>
          <button className="cta-btn secondary-glass" onClick={() => onLaunch('quiz_center')}>
            Try Physics Quiz 🏆
          </button>
        </div>
      </section>

      <section className="landing-overview">
        <div className="overview-card glass-card">
          <h2>Platform Overview</h2>
          <p>
            Welcome to the ultimate digital laboratory. **Physics Playground AI** blends real-time 3D graphics, 
            mathematical kinematic solvers, and intelligent tutoring chatbots to make complex physical laws easy and fun to learn. 
            Whether you are testing sliding forces, dropping bricks in a vacuum, orbiting the Earth, or shooting light paths into a black hole, 
            our context-aware AI Tutor is always there to guide you step-by-step.
          </p>
        </div>
      </section>

      <section className="featured-grid-section">
        <h2 className="section-title">Featured Interactive Modules</h2>
        <div className="landing-features-grid">
          
          <div className="feature-card glass-card" onClick={() => onLaunch('friction')}>
            <div className="card-emoji">🛷</div>
            <h3>Friction Lab</h3>
            <p>Slide a lab carriage across ice, wood, sand, or concrete. Adjust driving force and mass to calculate friction coefficients.</p>
            <span className="card-launch-link">Launch Lab ➔</span>
          </div>

          <div className="feature-card glass-card" onClick={() => onLaunch('gravity')}>
            <div className="card-emoji">🪂</div>
            <h3>Gravity Drop</h3>
            <p>Perform Galileo's famous free-fall drop experiment with balls, feathers, and bricks on Earth, the Moon, or Mars.</p>
            <span className="card-launch-link">Launch Lab ➔</span>
          </div>

          <div className="feature-card glass-card" onClick={() => onLaunch('solar')}>
            <div className="card-emoji">🪐</div>
            <h3>Solar System</h3>
            <p>Track orbits of the 8 major planets in real-time. Toggle orbits, adjust speeds, and verify Kepler's Third Law ($T^2/a^3 = 1$).</p>
            <span className="card-launch-link">Explore Cosmos ➔</span>
          </div>

          <div className="feature-card glass-card" onClick={() => onLaunch('blackhole')}>
            <div className="card-emoji">🕳️</div>
            <h3>Black Hole Sim</h3>
            <p>Deform spacetime, compute general relativity photon lensing, and witness time dilation on redshifted falling probes.</p>
            <span className="card-launch-link">Warp Spacetime ➔</span>
          </div>

        </div>
      </section>
    </div>
  )
}
