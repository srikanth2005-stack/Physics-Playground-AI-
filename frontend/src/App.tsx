import React, { useState } from 'react'
import LandingPage from './components/LandingPage'
import Dashboard from './components/Dashboard'
import Friction from './components/Friction'
import Gravity from './components/Gravity'
import SolarSystem from './components/Universe/SolarSystem'
import PlanetExplorer from './components/Universe/PlanetExplorer'
import StarExplorer from './components/Universe/StarExplorer'
import BlackHoleSimulator from './components/Universe/BlackHoleSimulator'
import SatelliteExplorer from './components/Universe/SatelliteExplorer'
import AITutor from './components/AITutor'
import SpaceQuiz from './components/Universe/SpaceQuiz'

export default function App() {
  const [view, setView] = useState<
    | 'landing'
    | 'dashboard'
    | 'friction'
    | 'gravity'
    | 'solar'
    | 'planet'
    | 'star'
    | 'blackhole'
    | 'satellite'
    | 'ai_tutor'
    | 'quiz_center'
  >('landing')

  return (
    <div className="app-root" data-bg-theme={view}>
      {view === 'landing' ? (
        <LandingPage
          onExplore={() => setView('dashboard')}
          onLaunch={(targetView) => setView(targetView)}
        />
      ) : (
        <div className="main-grid">
          <aside className="sidebar">
            <div className="sidebar-header" onClick={() => setView('landing')}>
              <span className="sidebar-logo-icon">🌌</span>
              <h2 className="sidebar-logo-text">Cosmic Physics</h2>
            </div>
            
            <nav className="sidebar-nav">
              <button
                className={`nav-item ${view === 'dashboard' ? 'active' : ''}`}
                onClick={() => setView('dashboard')}
              >
                📊 Dashboard Home
              </button>

              <div className="sidebar-section">Physics</div>
              <button
                className={`nav-item ${view === 'friction' ? 'active' : ''}`}
                onClick={() => setView('friction')}
              >
                🛷 Friction Lab
              </button>
              <button
                className={`nav-item ${view === 'gravity' ? 'active' : ''}`}
                onClick={() => setView('gravity')}
              >
                🪂 Gravity Drop
              </button>

              <div className="sidebar-section">Space Exploration</div>
              <button
                className={`nav-item ${view === 'solar' ? 'active' : ''}`}
                onClick={() => setView('solar')}
              >
                🪐 Solar System
              </button>
              <button
                className={`nav-item ${view === 'planet' ? 'active' : ''}`}
                onClick={() => setView('planet')}
              >
                🌍 Planet Explorer
              </button>
              <button
                className={`nav-item ${view === 'star' ? 'active' : ''}`}
                onClick={() => setView('star')}
              >
                ☀️ Star Explorer
              </button>
              <button
                className={`nav-item ${view === 'blackhole' ? 'active' : ''}`}
                onClick={() => setView('blackhole')}
              >
                🕳️ Black Hole Sim
              </button>
              <button
                className={`nav-item ${view === 'satellite' ? 'active' : ''}`}
                onClick={() => setView('satellite')}
              >
                🛰️ Satellite Explorer
              </button>

              <div className="sidebar-section">Learning</div>
              <button
                className={`nav-item ${view === 'ai_tutor' ? 'active' : ''}`}
                onClick={() => setView('ai_tutor')}
              >
                🤖 AI Tutor
              </button>
              <button
                className={`nav-item ${view === 'quiz_center' ? 'active' : ''}`}
                onClick={() => setView('quiz_center')}
              >
                🏆 Quiz Center
              </button>
            </nav>

            <div className="sidebar-footer">
              <button className="nav-item back-landing-btn" onClick={() => setView('landing')}>
                ↩ Exit Workspace
              </button>
            </div>
          </aside>

          <main className="content-area">
            {view === 'dashboard' && <Dashboard onLaunch={(v) => setView(v)} />}
            {view === 'friction' && <Friction />}
            {view === 'gravity' && <Gravity />}
            {view === 'solar' && <SolarSystem />}
            {view === 'planet' && <PlanetExplorer />}
            {view === 'star' && <StarExplorer />}
            {view === 'blackhole' && <BlackHoleSimulator />}
            {view === 'satellite' && <SatelliteExplorer />}
            {view === 'ai_tutor' && <AITutor topic="physics" />}
            {view === 'quiz_center' && <SpaceQuiz />}
          </main>
        </div>
      )}
    </div>
  )
}
