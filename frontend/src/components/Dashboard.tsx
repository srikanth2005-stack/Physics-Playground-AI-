import React from 'react'

interface DashboardProps {
  onLaunch: (view: 'friction' | 'gravity' | 'solar' | 'planet' | 'star' | 'blackhole' | 'satellite' | 'ai_tutor' | 'quiz_center') => void
}

export default function Dashboard({ onLaunch }: DashboardProps) {
  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-text">
          <h1>Learning Dashboard</h1>
          <p>Welcome back! Monitor your progress, browse interactive modules, or consult your AI Tutor.</p>
        </div>
        
        {/* Statistics Banner */}
        <div className="stats-banner glass-card">
          <div className="stat-item">
            <span className="stat-label">Total Modules</span>
            <strong className="stat-val">7</strong>
          </div>
          <div className="stat-item border-left">
            <span className="stat-label">Physics Labs</span>
            <strong className="stat-val">2</strong>
          </div>
          <div className="stat-item border-left">
            <span className="stat-label">Space Explorers</span>
            <strong className="stat-val">5</strong>
          </div>
          <div className="stat-item border-left">
            <span className="stat-label">Achievements</span>
            <strong className="stat-val" style={{ color: '#fbbf24' }}>🏆 4</strong>
          </div>
        </div>
      </header>

      {/* Main Grid: Left is quick launch modules, Right is progress stats & AI widget */}
      <div className="dashboard-grid">
        <section className="modules-section">
          <h2 className="grid-section-title">Select an Interactive Module</h2>
          
          <div className="dashboard-modules-grid">
            
            {/* Friction Lab */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('friction')}>
              <div className="card-badge badge-physics">Physics</div>
              <div className="dash-card-emoji">🛷</div>
              <div className="dash-card-content">
                <h3>Friction Playground</h3>
                <p>Simulate sliding forces on Ice, Wood, Sand, or Concrete to analyze friction forces.</p>
              </div>
            </div>

            {/* Gravity Drop */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('gravity')}>
              <div className="card-badge badge-physics">Physics</div>
              <div className="dash-card-emoji">🪂</div>
              <div className="dash-card-content">
                <h3>Gravity Playground</h3>
                <p>Drop shapes under different planetary gravity coefficients and observe spring compressions.</p>
              </div>
            </div>

            {/* Solar System */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('solar')}>
              <div className="card-badge badge-space">Space</div>
              <div className="dash-card-emoji">🪐</div>
              <div className="dash-card-content">
                <h3>Solar System Explorer</h3>
                <p>Observe planetary speeds, trails, orbits, and confirm Kepler's orbital mechanics laws.</p>
              </div>
            </div>

            {/* Planet Explorer */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('planet')}>
              <div className="card-badge badge-space">Space</div>
              <div className="dash-card-emoji">🌍</div>
              <div className="dash-card-content">
                <h3>Planet Explorer</h3>
                <p>Investigate surface gravity, escape velocity, and atmospheric profiles of the 8 planets.</p>
              </div>
            </div>

            {/* Star Explorer */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('star')}>
              <div className="card-badge badge-space">Space</div>
              <div className="dash-card-emoji">☀️</div>
              <div className="dash-card-content">
                <h3>Star Explorer</h3>
                <p>Examine star classifications, thermal scale pointers, and pulsar precessing beams.</p>
              </div>
            </div>

            {/* Black Hole Simulator */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('blackhole')}>
              <div className="card-badge badge-space">Space</div>
              <div className="dash-card-emoji">🕳️</div>
              <div className="dash-card-content">
                <h3>Black Hole Simulator</h3>
                <p>Simulate General Relativity, photon geodesic ray-traces, and probe time dilation clocks.</p>
              </div>
            </div>

            {/* Satellite Explorer */}
            <div className="dash-module-card glass-card hover-glow" onClick={() => onLaunch('satellite')}>
              <div className="card-badge badge-space">Space</div>
              <div className="dash-card-emoji">🛰️</div>
              <div className="dash-card-content">
                <h3>Satellite Explorer</h3>
                <p>Launch custom weather, comms, GPS, or ISS satellites into LEO, MEO, and GEO slots.</p>
              </div>
            </div>

          </div>
        </section>

        {/* Sidebar: Progress & Tutor Widget */}
        <aside className="dashboard-sidebar-panel">
          
          {/* Learning Statistics Card */}
          <div className="sidebar-widget glass-card">
            <h3>Learning Progression</h3>
            <div className="progress-list">
              <div className="progress-item">
                <div className="progress-label">
                  <span>Modules Completed</span>
                  <strong>7/7 (100%)</strong>
                </div>
                <div className="bar-bg"><div className="bar-fill" style={{ width: '100%', background: '#10b981' }}></div></div>
              </div>
              
              <div className="progress-item">
                <div className="progress-label">
                  <span>Quizzes Solved</span>
                  <strong>4/7 Topics</strong>
                </div>
                <div className="bar-bg"><div className="bar-fill" style={{ width: '57%', background: '#7c3aed' }}></div></div>
              </div>

              <div className="progress-item">
                <div className="progress-label">
                  <span>Average Score</span>
                  <strong>85% Accuracy</strong>
                </div>
                <div className="bar-bg"><div className="bar-fill" style={{ width: '85%', background: '#6366f1' }}></div></div>
              </div>
            </div>
            <div className="badge-showcase" style={{ marginTop: '16px' }}>
              <span className="badge-tag">🌌 Master Astronomer</span>
              <span className="badge-tag">🛷 Sliding Expert</span>
            </div>
          </div>

          {/* Quick AI Tutor Widget */}
          <div className="sidebar-widget glass-card ai-shortcut-widget" onClick={() => onLaunch('ai_tutor')}>
            <div className="widget-header">
              <span className="avatar-icon">🤖</span>
              <div>
                <h3>Consult AI Tutor</h3>
                <p>Ask a physics or astronomy question.</p>
              </div>
            </div>
            <div className="fake-input-box">
              <span>Type your question here...</span>
              <button className="fake-send-btn">➔</button>
            </div>
          </div>

          {/* Quick Quiz Center Shortcut */}
          <div className="sidebar-widget glass-card quiz-shortcut-widget" onClick={() => onLaunch('quiz_center')}>
            <h3>🏆 Weekly Quiz Challenge</h3>
            <p>Test your knowledge on Keplerian orbits, gravity drop velocities, and Schwarzschild radius formulas to earn exclusive profile badges!</p>
            <button className="quiz-btn-glow">Take Quiz Now</button>
          </div>

        </aside>
      </div>
    </div>
  )
}
