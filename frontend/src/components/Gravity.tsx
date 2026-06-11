import React, { useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'
import AIChat from './AIChat'

const planets = [
  { label: 'Earth', gravity: 9.81 },
  { label: 'Moon', gravity: 1.62 },
  { label: 'Mars', gravity: 3.71 }
]

const objects = [
  { label: 'Ball', scale: 0.4, color: '#e2e8f0' },
  { label: 'Feather', scale: 0.8, color: '#ffffff' },
  { label: 'Brick', scale: 0.5, color: '#ffffff' }
]

// Procedural clay brick texture with 3 hollow holes drawn directly on the canvas
function generateBrickTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  
  // Base brick clay red
  ctx.fillStyle = '#b91c1c'
  ctx.fillRect(0, 0, 256, 128)
  
  // Clay noise speckles
  ctx.fillStyle = 'rgba(0,0,0,0.18)'
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(Math.random() * 256, Math.random() * 128, Math.random() * 6 + 2, Math.random() * 4 + 2)
  }
  ctx.fillStyle = 'rgba(255,255,255,0.12)'
  for (let i = 0; i < 60; i++) {
    ctx.fillRect(Math.random() * 256, Math.random() * 128, Math.random() * 5 + 1, Math.random() * 3 + 1)
  }

  // Draw three dark circles representing hollow core holes
  ctx.fillStyle = '#1e293b'
  ctx.beginPath()
  ctx.arc(64, 64, 18, 0, Math.PI * 2)
  ctx.arc(128, 64, 18, 0, Math.PI * 2)
  ctx.arc(192, 64, 18, 0, Math.PI * 2)
  ctx.fill()

  // Mortar lines
  ctx.strokeStyle = '#7f1d1d'
  ctx.lineWidth = 3
  ctx.strokeRect(0, 0, 256, 128)
  
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

// Procedural transparent feather texture
function generateFeatherTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 256, 256)
  
  // Draw shaft quill
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(128, 240)
  ctx.quadraticCurveTo(122, 128, 128, 16)
  ctx.stroke()
  
  // Draw feather strands
  ctx.strokeStyle = '#fef3c7'
  ctx.lineWidth = 1.6
  for (let y = 30; y < 220; y += 3) {
    const maxWidth = 55 * Math.sin(((y - 30) / 190) * Math.PI)
    
    // Left side strand
    ctx.beginPath()
    ctx.moveTo(128 - 2, y)
    ctx.quadraticCurveTo(128 - maxWidth/2, y - 6, 128 - maxWidth, y - 14)
    ctx.stroke()
    
    // Right side strand
    ctx.beginPath()
    ctx.moveTo(128 + 2, y)
    ctx.quadraticCurveTo(128 + maxWidth/2, y - 6, 128 + maxWidth, y - 14)
    ctx.stroke()
  }
  
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

// Laboratory floor metric grid texture
function generateLabFloorGrid(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  
  ctx.fillStyle = '#1e1b4b' // Dark indigo lab table
  ctx.fillRect(0, 0, 256, 256)
  
  ctx.strokeStyle = 'rgba(124, 58, 237, 0.25)'
  ctx.lineWidth = 1
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 256)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(256, i)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function GravityScene({
  selectedPlanet,
  selectedObject,
  gravity,
  reset,
  cameraResetCount
}: {
  selectedPlanet: string
  selectedObject: string
  gravity: number
  reset: number
  cameraResetCount: number
}) {
  const objectRef = useRef<THREE.Group>(null)
  const velocityRef = useRef(0)
  const startTimeRef = useRef(0)
  const hitTimeRef = useRef(0)

  // Refs for spring-cushioned landing pad
  const platformRef = useRef<THREE.Group>(null)
  const springLRef = useRef<THREE.Mesh>(null)
  const springRRef = useRef<THREE.Mesh>(null)

  const distance = useRef(4)

  const controlsRef = useRef<any>(null)

  useEffect(() => {
    if (cameraResetCount > 0 && controlsRef.current) {
      controlsRef.current.reset()
    }
  }, [cameraResetCount])

  useFrame(({ clock }, delta) => {
    if (!objectRef.current) return

    if (startTimeRef.current === 0) {
      startTimeRef.current = clock.getElapsedTime()
      hitTimeRef.current = 0
    }

    velocityRef.current += gravity * delta
    distance.current -= velocityRef.current * delta

    let platformY = -1.95
    let springScaleY = 1.0

    if (distance.current <= 0) {
      distance.current = 0
      velocityRef.current = 0

      if (hitTimeRef.current === 0) {
        hitTimeRef.current = clock.getElapsedTime()
      }

      const timeSinceHit = clock.getElapsedTime() - hitTimeRef.current
      
      // Underdamped mass-spring-damper compression bounce
      const compression = 0.12 * Math.exp(-6 * timeSinceHit) * Math.sin(18 * timeSinceHit)
      platformY = -1.95 - compression
      springScaleY = 1.0 - (compression / 0.15)
    }

    objectRef.current.position.y = distance.current - 2.0

    // Animate landing pad compression
    if (platformRef.current) {
      platformRef.current.position.y = platformY
    }
    if (springLRef.current) {
      springLRef.current.scale.set(1, springScaleY, 1)
      springLRef.current.position.y = -2.0 + (springScaleY - 1.0) * 0.05
    }
    if (springRRef.current) {
      springRRef.current.scale.set(1, springScaleY, 1)
      springRRef.current.position.y = -2.0 + (springScaleY - 1.0) * 0.05
    }
  })

  useEffect(() => {
    velocityRef.current = 0
    distance.current = 4
    startTimeRef.current = 0
    hitTimeRef.current = 0
    if (platformRef.current) platformRef.current.position.y = -1.95
    if (springLRef.current) {
      springLRef.current.scale.set(1, 1, 1)
      springLRef.current.position.y = -2.0
    }
    if (springRRef.current) {
      springRRef.current.scale.set(1, 1, 1)
      springRRef.current.position.y = -2.0
    }
  }, [reset])

  const brickTexture = useMemo(() => generateBrickTexture(), [])
  const featherTexture = useMemo(() => generateFeatherTexture(), [])
  const floorTexture = useMemo(() => generateLabFloorGrid(), [])

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[5, 8, 3]}
        intensity={1.2} // soft calibrated light
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />

      {/* Grid Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial map={floorTexture} roughness={0.7} />
      </mesh>

      {/* Ceiling Electromagnet Release Assembly */}
      <group position={[0, 2.38, 0]}>
        {/* Copper solenoid coil */}
        <mesh castShadow>
          <cylinderGeometry args={[0.15, 0.15, 0.16, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Steel frame bracket */}
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[0.4, 0.06, 0.22]} />
          <meshStandardMaterial color="#475569" metalness={0.9} />
        </mesh>
        {/* Core pole piece */}
        <mesh position={[0, -0.09, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.9} />
        </mesh>
      </group>

      {/* Spring-Cushioned Shock-Landing Pad */}
      {/* Shock pad platform */}
      <group ref={platformRef} position={[0, -1.95, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.1, 1.5]} />
          <meshStandardMaterial color="#1f2937" roughness={0.85} metalness={0.15} />
        </mesh>
        {/* Yellow target circle painted on cushion */}
        <mesh position={[0, 0.051, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.45, 0.5, 32]} />
          <meshBasicMaterial color="#eab308" side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* Support springs underneath */}
      <mesh ref={springLRef} position={[-0.4, -2.0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh ref={springRRef} position={[0.4, -2.0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.1, 8]} />
        <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Upgraded realistic drop object assembly (non-primitive) */}
      <group ref={objectRef} position={[0, 2, 0]}>
        {selectedObject === 'Ball' && (
          <group>
            {/* Polished steel ball */}
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.32, 32, 32]} />
              <meshStandardMaterial
                color="#cbd5e1"
                metalness={0.98}
                roughness={0.02}
              />
            </mesh>
            {/* Top electromagnet hook */}
            <mesh position={[0, 0.35, 0]} castShadow>
              <torusGeometry args={[0.05, 0.015, 8, 16]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        )}

        {selectedObject === 'Feather' && (
          <group>
            {/* Core feather quill shaft */}
            <mesh position={[0, -0.05, 0]} rotation={[0, 0, -0.05]} castShadow>
              <cylinderGeometry args={[0.008, 0.008, 0.6, 8]} />
              <meshStandardMaterial color="#ffffff" roughness={0.4} />
            </mesh>
            {/* Left vane plane angled slightly */}
            <mesh position={[-0.14, 0, 0.03]} rotation={[0, 0.22, 0.15]} castShadow>
              <planeGeometry args={[0.34, 0.6]} />
              <meshStandardMaterial
                map={featherTexture}
                transparent
                side={THREE.DoubleSide}
                depthWrite={true}
              />
            </mesh>
            {/* Right vane plane angled slightly */}
            <mesh position={[0.14, 0, 0.03]} rotation={[0, -0.22, 0.05]} castShadow>
              <planeGeometry args={[0.34, 0.6]} />
              <meshStandardMaterial
                map={featherTexture}
                transparent
                side={THREE.DoubleSide}
                depthWrite={true}
              />
            </mesh>
          </group>
        )}

        {selectedObject === 'Brick' && (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.6, 0.3, 0.35]} />
            <meshStandardMaterial
              map={brickTexture}
              roughness={0.95}
              metalness={0.0}
            />
          </mesh>
        )}
      </group>

      <Environment preset="dawn" />
      <OrbitControls ref={controlsRef} enablePan={true} enableZoom={true} maxPolarAngle={Math.PI / 2.2} minPolarAngle={Math.PI / 3.5} />
    </>
  )
}

export default function Gravity() {
  const [planet, setPlanet] = useState(planets[0].label)
  const [object, setObject] = useState(objects[0].label)
  const [reset, setReset] = useState(0)
  const [cameraResetCount, setCameraResetCount] = useState(0)

  const gravity = useMemo(() => planets.find((p) => p.label === planet)?.gravity || 9.81, [planet])

  const handleReset = () => {
    setReset((prev) => prev + 1)
  }

  const toggleFullscreen = () => {
    const el = document.getElementById('gravity-canvas-container')
    if (!el) return
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch((err) => console.error(err))
    } else {
      document.exitFullscreen()
    }
  }

  return (
    <div className="module-wrapper">
      <header className="module-header glass-card">
        <div className="header-title-area">
          <h2>🪂 Gravity Playground</h2>
          <p>Experiment with free-fall drop variables under different gravity systems.</p>
        </div>
        <button className="fullscreen-action-btn" onClick={toggleFullscreen}>
          ⛶ Fullscreen
        </button>
      </header>

      <div className="simulation-shell">
        <aside className="control-panel">
          <div className="panel-header">
            <h3>Parameters & Controls</h3>
          </div>

          <div className="control-group">
            <label>Planet Selection</label>
            <select value={planet} onChange={(e) => setPlanet(e.target.value)}>
              {planets.map((p) => (
                <option key={p.label} value={p.label}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label>Drop Object</label>
            <select value={object} onChange={(e) => setObject(e.target.value)}>
              {objects.map((o) => (
                <option key={o.label} value={o.label}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <button className="reset-btn" onClick={handleReset}>
              Reset Drop
            </button>
          </div>

          <div className="control-group">
            <button className="reset-btn" onClick={() => setCameraResetCount(prev => prev + 1)}>
              Reset Camera
            </button>
          </div>

          <div className="metrics">
            <div>
              <span>Planet</span>
              <strong>{planet}</strong>
            </div>
            <div>
              <span>Gravitational Acceleration</span>
              <strong>{gravity.toFixed(2)} m/s²</strong>
            </div>
            <div>
              <span>Object Type</span>
              <strong>{object}</strong>
            </div>
          </div>
        </aside>

        <section className="canvas-panel" id="gravity-canvas-container">
          <Canvas shadows camera={{ position: [3, 3, 6], fov: 45 }}>
            <GravityScene selectedPlanet={planet} selectedObject={object} gravity={gravity} reset={reset} cameraResetCount={cameraResetCount} />
          </Canvas>
        </section>

        <div className="right-column">
          <AIChat topic="gravity" />
        </div>
      </div>
    </div>
  )
}
