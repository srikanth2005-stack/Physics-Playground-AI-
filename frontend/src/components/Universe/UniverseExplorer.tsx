import React, { useState } from 'react'
import SolarSystem from './SolarSystem'
import PlanetExplorer from './PlanetExplorer'
import StarExplorer from './StarExplorer'
import BlackHoleSimulator from './BlackHoleSimulator'
import SatelliteExplorer from './SatelliteExplorer'
import SpaceQuiz from './SpaceQuiz'
import AITutor from '../AITutor'

export default function UniverseExplorer() {
  const [module, setModule] = useState<'solar' | 'planet' | 'star' | 'blackhole' | 'satellite' | 'quiz'>('solar')
  const [selectedPlanetId, setSelectedPlanetId] = useState<string>('earth')
  const [selectedStarId, setSelectedStarId] = useState<string>('yellow_dwarf')

  return (
    <div className="universe-root">
      <aside className="universe-sidebar">
        <button className={`module-btn ${module === 'solar' ? 'active' : ''}`} onClick={() => setModule('solar')}>
          Solar System Explorer
        </button>
        <button className={`module-btn ${module === 'planet' ? 'active' : ''}`} onClick={() => setModule('planet')}>
          Planet Explorer
        </button>
        <button className={`module-btn ${module === 'star' ? 'active' : ''}`} onClick={() => setModule('star')}>
          Star Explorer
        </button>
        <button className={`module-btn ${module === 'blackhole' ? 'active' : ''}`} onClick={() => setModule('blackhole')}>
          Black Hole Simulator
        </button>
        <button className={`module-btn ${module === 'satellite' ? 'active' : ''}`} onClick={() => setModule('satellite')}>
          Satellite Explorer
        </button>
        <button className={`module-btn ${module === 'quiz' ? 'active' : ''}`} onClick={() => setModule('quiz')}>
          Space Quiz Generator
        </button>
      </aside>

      <section className="universe-content">
        <div className="universe-main">
          {module === 'solar' && <SolarSystem />}
          {module === 'planet' && (
            <PlanetExplorer selectedId={selectedPlanetId} onSelect={setSelectedPlanetId} />
          )}
          {module === 'star' && (
            <StarExplorer selectedId={selectedStarId} onSelect={setSelectedStarId} />
          )}
          {module === 'blackhole' && <BlackHoleSimulator />}
          {module === 'satellite' && <SatelliteExplorer />}
          {module === 'quiz' && <SpaceQuiz />}
        </div>

        <aside className="universe-ai">
          <AITutor topic={
            module === 'planet' ? selectedPlanetId : 
            module === 'star' ? selectedStarId : 
            (module === 'solar' ? 'solar system' : module)
          } />
        </aside>
      </section>
    </div>
  )
}
