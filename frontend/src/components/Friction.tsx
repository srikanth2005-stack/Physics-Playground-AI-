import React, { useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import * as THREE from 'three'
import AIChat from './AIChat'

const surfaceOptions = [
  { label: 'Ice', value: 0.02 },
  { label: 'Wood', value: 0.25 },
  { label: 'Sand', value: 0.6 },
  { label: 'Concrete', value: 0.45 }
]

const gravity = 9.81

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

// Procedural texture generator representing the active sliding surface type
function generateSurfaceTexture(type: string): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  
  if (type === 'Ice') {
    ctx.fillStyle = '#e0f2fe'
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.lineWidth = 1.5
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.moveTo(Math.random() * 256, 0)
      ctx.lineTo(Math.random() * 256, 256)
      ctx.stroke()
    }
  } else if (type === 'Wood') {
    ctx.fillStyle = '#78350f'
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = '#451a03'
    ctx.lineWidth = 3
    for (let y = 64; y < 256; y += 64) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(256, y)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.25)'
    ctx.lineWidth = 1.2
    for (let i = 0; i < 30; i++) {
      const y = Math.random() * 256
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.bezierCurveTo(80, y + 15, 170, y - 15, 256, y)
      ctx.stroke()
    }
  } else if (type === 'Sand') {
    ctx.fillStyle = '#fef08a'
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = 'rgba(202, 138, 4, 0.35)'
    for (let i = 0; i < 200; i++) {
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
    }
  } else {
    ctx.fillStyle = '#94a3b8'
    ctx.fillRect(0, 0, 256, 256)
    ctx.fillStyle = 'rgba(51, 65, 85, 0.2)'
    for (let i = 0; i < 100; i++) {
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2.5, 2.5)
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)'
    for (let i = 0; i < 100; i++) {
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 1.5)
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 2)
  tex.needsUpdate = true
  return tex
}

function SimulationScene({
  mass,
  appliedForce,
  frictionCoefficient,
  surface,
  cameraResetCount
}: {
  mass: number
  appliedForce: number
  frictionCoefficient: number
  surface: string
  cameraResetCount: number
}) {
  const boxRef = useRef<THREE.Group>(null)
  const velocity = useRef(0)

  // Refs for pulley components
  const horizStringRef = useRef<THREE.Mesh>(null)
  const vertStringRef = useRef<THREE.Mesh>(null)
  const hangingWeightRef = useRef<THREE.Mesh>(null)

  const controlsRef = useRef<any>(null)

  useEffect(() => {
    if (cameraResetCount > 0 && controlsRef.current) {
      controlsRef.current.reset()
    }
  }, [cameraResetCount])

  const { netForce, acceleration } = useMemo(() => {
    const normalForce = mass * gravity
    const frictionForce = frictionCoefficient * normalForce
    const netForce = Math.max(0, appliedForce - frictionForce)
    const acceleration = mass > 0 ? netForce / mass : 0
    return { frictionForce, netForce, acceleration }
  }, [mass, appliedForce, frictionCoefficient])

  useFrame((_, delta) => {
    if (!boxRef.current) return
    if (netForce <= 0 && Math.abs(velocity.current) < 0.0005) {
      velocity.current = 0
    } else {
      velocity.current += acceleration * delta
      const nextX = boxRef.current.position.x + velocity.current * delta
      boxRef.current.position.x = clamp(nextX, 0, 3)
    }

    const xCart = boxRef.current.position.x

    // Update horizontal string length and position
    if (horizStringRef.current) {
      const startX = xCart + 0.37
      const endX = 6.0
      const length = endX - startX
      horizStringRef.current.position.set((startX + endX) / 2, 0.09, 0)
      horizStringRef.current.scale.set(1, length, 1)
    }

    // Update vertical string length and position
    if (vertStringRef.current) {
      const startY = 0.09
      const endY = -0.2 - xCart
      const length = Math.abs(startY - endY)
      vertStringRef.current.position.set(6.04, (startY + endY) / 2, 0)
      vertStringRef.current.scale.set(1, length, 1)
    }

    // Update hanging driving mass position
    if (hangingWeightRef.current) {
      hangingWeightRef.current.position.set(6.04, -0.2 - xCart, 0)
    }
  })

  const surfaceTexture = useMemo(() => generateSurfaceTexture(surface), [surface])

  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4, 6, 2]}
        intensity={1.2} // soft, calibrated light to prevent washouts
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />
      
      {/* Sliding surface plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial
          map={surfaceTexture}
          roughness={surface === 'Ice' ? 0.05 : 0.8}
          metalness={surface === 'Ice' ? 0.2 : 0.0}
        />
      </mesh>

      {/* Dynamic Pulley String Assembly */}
      {/* Horizontal pulling thread */}
      <mesh ref={horizStringRef} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.005, 0.005, 1, 8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.3} />
      </mesh>
      {/* Vertical thread hanging down */}
      <mesh ref={vertStringRef} rotation={[0, 0, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 1, 8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.3} />
      </mesh>
      {/* Pulley Bracket & Wheel at track end */}
      <group position={[6.0, 0.09, 0]}>
        {/* Pulley wheel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
          <meshStandardMaterial color="#475569" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Pulley mount block */}
        <mesh position={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.02, 0.16, 0.08]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
      </group>
      {/* Hanging Driving Weight */}
      <mesh ref={hangingWeightRef} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.16, 16]} />
        <meshStandardMaterial color="#b45309" metalness={0.85} roughness={0.15} />
      </mesh>

      {/* Upgraded high-fidelity laboratory sliding cart assembly (non-primitive) */}
      <group ref={boxRef} position={[0.2, 0.06, 0]}>
        {/* Cart steel base plate */}
        <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.05, 0.45]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Cart Side brackets */}
        <mesh position={[0, 0.1, 0.21]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.1, 0.02]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.1, -0.21]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.1, 0.02]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>

        {/* Brass cylinder weight block A */}
        <mesh position={[-0.16, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.18, 16]} />
          <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.15} />
        </mesh>

        {/* Brass cylinder weight block B */}
        <mesh position={[0.16, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.18, 16]} />
          <meshStandardMaterial color="#d97706" metalness={0.9} roughness={0.15} />
        </mesh>
        
        {/* Steel loop front hook */}
        <mesh position={[0.37, 0.03, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <torusGeometry args={[0.045, 0.015, 8, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.95} roughness={0.05} />
        </mesh>

        {/* 4 Laboratory Wheels and 2 Axles */}
        {/* Axles */}
        <mesh position={[0.22, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.46, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[-0.22, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.46, 8]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Wheels */}
        <mesh position={[0.22, 0.0, 0.23]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.2} roughness={0.8} />
        </mesh>
        <mesh position={[0.22, 0.0, -0.23]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.2} roughness={0.8} />
        </mesh>
        <mesh position={[-0.22, 0.0, 0.23]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.2} roughness={0.8} />
        </mesh>
        <mesh position={[-0.22, 0.0, -0.23]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.2} roughness={0.8} />
        </mesh>
      </group>

      {/* Track start line */}
      <mesh position={[0, 0.005, 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2, 0.2]} />
        <meshStandardMaterial color="#ffffff" opacity={0.6} transparent />
      </mesh>

      <Environment preset="sunset" />
      <OrbitControls ref={controlsRef} enablePan={true} enableZoom={true} maxPolarAngle={Math.PI / 2.1} minPolarAngle={Math.PI / 3} />
    </>
  )
}

export default function Friction() {
  const [mass, setMass] = useState<number>(1.5)
  const [appliedForce, setAppliedForce] = useState<number>(12)
  const [surface, setSurface] = useState(surfaceOptions[1].label)
  const [cameraResetCount, setCameraResetCount] = useState(0)

  const frictionCoefficient = useMemo(
    () => surfaceOptions.find((option) => option.label === surface)?.value ?? 0.25,
    [surface]
  )

  const normalForce = mass * gravity
  const frictionForce = frictionCoefficient * normalForce
  const netForce = Math.max(0, appliedForce - frictionForce)
  const acceleration = mass > 0 ? netForce / mass : 0

  const toggleFullscreen = () => {
    const el = document.getElementById('friction-canvas-container')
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
          <h2>🛷 Friction Playground</h2>
          <p>Explore force, mass, and surface friction values in a 3D environment.</p>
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
            <label>Mass ({mass.toFixed(1)} kg)</label>
            <input
              type="range"
              min={0.5}
              max={10}
              step={0.1}
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Applied Force ({appliedForce.toFixed(0)} N)</label>
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={appliedForce}
              onChange={(e) => setAppliedForce(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Surface Type</label>
            <select value={surface} onChange={(e) => setSurface(e.target.value)}>
              {surfaceOptions.map((option) => (
                <option key={option.label} value={option.label}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <button className="reset-btn" onClick={() => setCameraResetCount(prev => prev + 1)}>
              Reset Camera
            </button>
          </div>

          <div className="metrics">
            <div>
              <span>Friction Force</span>
              <strong>{frictionForce.toFixed(2)} N</strong>
            </div>
            <div>
              <span>Net Force</span>
              <strong>{netForce.toFixed(2)} N</strong>
            </div>
            <div>
              <span>Estimated Acceleration</span>
              <strong>{acceleration.toFixed(2)} m/s²</strong>
            </div>
          </div>
        </aside>

        <section className="canvas-panel" id="friction-canvas-container">
          <Canvas shadows camera={{ position: [3, 3, 6], fov: 45 }}>
            <SimulationScene
              mass={mass}
              appliedForce={appliedForce}
              frictionCoefficient={frictionCoefficient}
              surface={surface}
              cameraResetCount={cameraResetCount}
            />
          </Canvas>
        </section>

        <div className="right-column">
          <AIChat topic="friction" />
        </div>
      </div>
    </div>
  )
}
