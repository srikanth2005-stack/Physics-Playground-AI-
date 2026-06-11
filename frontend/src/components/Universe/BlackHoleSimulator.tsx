import React, { useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import AITutor from '../AITutor'
import NarrationControls from '../NarrationControls'

// Procedural deep space nebula texture
function generateDeepSpaceNebulaTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#020108'
  ctx.fillRect(0, 0, 512, 256)

  const drawNebula = (x: number, y: number, r: number, color: string) => {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, color)
    grad.addColorStop(0.5, color.replace('0.15', '0.05'))
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  drawNebula(150, 100, 150, 'rgba(124, 58, 237, 0.13)')
  drawNebula(380, 170, 180, 'rgba(79, 70, 229, 0.12)')
  drawNebula(256, 50, 110, 'rgba(236, 72, 153, 0.07)')

  // Star points removed from texture drawing to prevent blurriness; Drei Stars are used instead.

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function SpaceSkybox() {
  const skyboxTexture = useMemo(() => generateDeepSpaceNebulaTexture(), [])
  return (
    <mesh>
      <sphereGeometry args={[50, 32, 32]} />
      <meshBasicMaterial map={skyboxTexture} side={THREE.BackSide} />
    </mesh>
  )
}

function SharpStarfield({ count = 1800 }) {
  const [positions] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 35 + Math.random() * 15
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)
    }
    return [pos]
  }, [count])

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#ffffff"
        size={1.2}
        sizeAttenuation={false}
        transparent
        opacity={0.8}
      />
    </points>
  )
}

// 3D grid sheet indicating spacetime curvature warping
function SpacetimeGrid({ Rs }: { Rs: number }) {
  const geometry = useMemo(() => {
    const size = 10
    const divisions = 20
    const pts: THREE.Vector3[] = []
    
    const halfSize = size / 2
    const step = size / divisions
    
    const getY = (x: number, z: number) => {
      const r = Math.sqrt(x*x + z*z)
      // Gravitational well funnel formula: dips downward at center
      return -1.6 - (1.6 * Rs) / (r + 0.5)
    }

    for (let i = 0; i <= divisions; i++) {
      const coord = -halfSize + i * step
      
      // X-aligned grid lines
      for (let j = 0; j < divisions; j++) {
        const z1 = -halfSize + j * step
        const z2 = z1 + step
        pts.push(new THREE.Vector3(coord, getY(coord, z1), z1))
        pts.push(new THREE.Vector3(coord, getY(coord, z2), z2))
      }
      
      // Z-aligned grid lines
      for (let j = 0; j < divisions; j++) {
        const x1 = -halfSize + j * step
        const x2 = x1 + step
        pts.push(new THREE.Vector3(x1, getY(x1, coord), coord))
        pts.push(new THREE.Vector3(x2, getY(x2, coord), coord))
      }
    }
    
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [Rs])

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial color="#6d5ce4" opacity={0.25} transparent />
    </lineSegments>
  )
}

// Keplerian Accretion Disk using Particle Points & Relativistic Color Gradients
function ParticleAccretionDisk({ count = 800, rotationSpeed = 1, blackHoleMass = 10, Rs = 0.65 }) {
  const pointsRef = useRef<THREE.Points>(null)

  const [positions, speeds, phases, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const sp = new Float32Array(count)
    const ph = new Float32Array(count)
    const cols = new Float32Array(count * 3)

    // Split particles: 65% horizontal disk, 35% vertical lensed ring
    const diskCount = Math.floor(count * 0.65)

    for (let i = 0; i < count; i++) {
      const isDisk = i < diskCount
      const r = 1.3 + Math.random() * 2.7
      const angle = Math.random() * Math.PI * 2

      if (isDisk) {
        // Horizontal accretion disk
        pos[i * 3] = Math.cos(angle) * r
        pos[i * 3 + 1] = (Math.random() - 0.5) * 0.04 * (4.0 - r)
        pos[i * 3 + 2] = Math.sin(angle) * r
      } else {
        // Vertical lensed ring (light bent over/under the horizon)
        const lensedR = Rs * 2.2 + (Math.random() - 0.5) * 0.18
        pos[i * 3] = Math.cos(angle) * lensedR
        pos[i * 3 + 1] = Math.sin(angle) * lensedR
        pos[i * 3 + 2] = (Math.random() - 0.5) * 0.04
      }

      // Keplerian speed v = sqrt(M/r)
      sp[i] = Math.sqrt(blackHoleMass / r) * (isDisk ? 0.08 : 0.05)
      ph[i] = angle

      // Relativistic Temperature gradient color interpolation
      const ratio = (r - 1.3) / 2.7
      const col = new THREE.Color()
      if (ratio < 0.22) {
        col.lerpColors(new THREE.Color('#ffffff'), new THREE.Color('#f59e0b'), ratio * 4.5)
      } else if (ratio < 0.65) {
        col.lerpColors(new THREE.Color('#f59e0b'), new THREE.Color('#ea580c'), (ratio - 0.22) * 2.3)
      } else {
        col.lerpColors(new THREE.Color('#ea580c'), new THREE.Color('#7f1d1d'), (ratio - 0.65) * 2.8)
      }
      cols[i * 3] = col.r
      cols[i * 3 + 1] = col.g
      cols[i * 3 + 2] = col.b
    }
    return [pos, sp, ph, cols]
  }, [count, blackHoleMass, Rs])

  useFrame((state, delta) => {
    if (pointsRef.current && pointsRef.current.geometry) {
      const posAttribute = pointsRef.current.geometry.attributes.position
      if (!posAttribute || !posAttribute.array) return
      const array = posAttribute.array as Float32Array
      const diskCount = Math.floor(count * 0.65)

      for (let i = 0; i < count; i++) {
        phases[i] += delta * speeds[i] * rotationSpeed * 2.5
        
        if (i * 3 + 2 >= array.length) continue

        if (i < diskCount) {
          // Rotate Horizontally
          const r = Math.sqrt(array[i * 3] * array[i * 3] + array[i * 3 + 2] * array[i * 3 + 2])
          array[i * 3] = Math.cos(phases[i]) * r
          array[i * 3 + 2] = Math.sin(phases[i]) * r
        } else {
          // Rotate Vertically (Einstein Lensing Ring)
          const r = Math.sqrt(array[i * 3] * array[i * 3] + array[i * 3 + 1] * array[i * 3 + 1])
          array[i * 3] = Math.cos(phases[i]) * r
          array[i * 3 + 1] = Math.sin(phases[i]) * r
        }
      }

      posAttribute.needsUpdate = true
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry key={`accret-geom-${blackHoleMass}`} attach="geometry">
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        sizeAttenuation
        transparent
        opacity={0.88}
        vertexColors
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

// Visual Geodesic Ray Tracer Line inside R3F Canvas
function PhotonBeam({ path, animPercent }: { path: THREE.Vector3[]; animPercent: number }) {
  const lineGeometry = useMemo(() => {
    if (path.length < 2) return new THREE.BufferGeometry()
    const pts = path.map((p) => p.clone())
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [path])

  const currentPos = useMemo(() => {
    if (path.length === 0) return null
    const index = Math.min(
      path.length - 1,
      Math.floor(animPercent * (path.length - 1))
    )
    return path[index]
  }, [path, animPercent])

  return (
    <group>
      {/* Path line trail */}
      {path.length > 1 && (
        <line geometry={lineGeometry}>
          <lineBasicMaterial attach="material" color="#60a5fa" opacity={0.6} transparent linewidth={2} />
        </line>
      )}
      {/* Glowing active photon sphere */}
      {currentPos && (
        <mesh position={[currentPos.x, currentPos.y, currentPos.z]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>
      )}
    </group>
  )
}

// Relativistic Probe Falling animation inside R3F
function ProbeMarker({ Rs, r, active }: { Rs: number; r: number; active: boolean }) {
  if (!active) return null

  const fraction = Math.max(0, (r - Rs) / (4.2 - Rs))
  const color = new THREE.Color()
  color.setHSL(0.35 * fraction, 1.0, 0.45)

  const opacity = Math.max(0.0, Math.min(1.0, (r - Rs) / 0.4))

  return (
    <mesh position={[r, 0, 0]}>
      <sphereGeometry args={[0.07, 16, 16]} />
      <meshBasicMaterial color={color} opacity={opacity} transparent={opacity < 1.0} />
    </mesh>
  )
}

export default function BlackHoleSimulator() {
  const [mass, setMass] = useState<number>(10) // solar masses
  const [rotationSpeed, setRotationSpeed] = useState<number>(1)
  const [showLensing, setShowLensing] = useState<boolean>(true)

  // Photon Ray-Tracer States
  const [impactParameter, setImpactParameter] = useState<number>(2.0)
  const [photonPath, setPhotonPath] = useState<THREE.Vector3[]>([])
  const [photonAnim, setPhotonAnim] = useState<number>(0)
  const [photonStatus, setPhotonStatus] = useState<string>('Ready to launch photon.')
  const [isShooting, setIsShooting] = useState<boolean>(false)

  // Relativistic Probe States
  const [probeActive, setProbeActive] = useState<boolean>(false)
  const [probeR, setProbeR] = useState<number>(4.2)
  const [obsTime, setObsTime] = useState<number>(0)
  const [probeTime, setProbeTime] = useState<number>(0)
  const [dilationFactor, setDilationFactor] = useState<number>(1.0)

  // Refs for pure, clean requestAnimationFrame loop outside React state functional updaters
  const obsTimeRef = useRef(0)
  const probeTimeRef = useRef(0)
  const lastTimeRef = useRef(0)

  const resetProbe = () => {
    setProbeActive(false)
    setProbeR(4.2)
    setObsTime(0)
    setProbeTime(0)
    setDilationFactor(1.0)
    obsTimeRef.current = 0
    probeTimeRef.current = 0
  }

  const Rs = useMemo(() => 0.065 * mass, [mass])

  const shootPhoton = () => {
    setIsShooting(true)
    setPhotonAnim(0)

    const path = []
    let pos = new THREE.Vector3(-6, 0, impactParameter)
    let vel = new THREE.Vector3(1, 0, 0)
    const dt = 0.04
    let status = 'Escaped (Deflected)'

    for (let step = 0; step < 220; step++) {
      path.push(pos.clone())
      const r2 = pos.x * pos.x + pos.z * pos.z
      const r = Math.sqrt(r2)

      if (r < Rs) {
        status = 'Captured by Singularity!'
        path.push(new THREE.Vector3(0, 0, 0))
        break
      }

      if (r > 8.0) {
        status = 'Escaped deflection field.'
        break
      }

      const forceMag = (0.35 * Rs) / (r2 * r)
      const grFactor = 1.0 + (3.0 * (impactParameter * impactParameter)) / r2
      const accel = pos.clone().multiplyScalar(-forceMag * grFactor)

      vel.addScaledVector(accel, dt)
      vel.normalize()
      pos.addScaledVector(vel, dt)
    }

    setPhotonPath(path)
    setPhotonStatus(status)
  }

  useEffect(() => {
    if (!isShooting) return

    let frameId: number
    const start = performance.now()
    const duration = 1500

    const animate = (time: number) => {
      const elapsed = time - start
      const progress = Math.min(1.0, elapsed / duration)
      setPhotonAnim(progress)

      if (progress < 1.0) {
        frameId = requestAnimationFrame(animate)
      } else {
        setIsShooting(false)
      }
    }

    frameId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frameId)
  }, [isShooting, photonPath])

  const launchProbe = () => {
    obsTimeRef.current = 0
    probeTimeRef.current = 0
    setProbeActive(true)
    setProbeR(4.2)
    setObsTime(0)
    setProbeTime(0)
    setDilationFactor(1.0)
  }

  useEffect(() => {
    if (!probeActive) return

    let frameId: number
    lastTimeRef.current = performance.now()

    const step = (now: number) => {
      const deltaSec = (now - lastTimeRef.current) / 1000
      lastTimeRef.current = now

      const nextObs = obsTimeRef.current + deltaSec * 0.8
      obsTimeRef.current = nextObs

      const startR = 4.2
      const k = 0.55
      const currentR = Rs + (startR - Rs) * Math.exp(-k * nextObs)
      const dilation = Math.sqrt(Math.max(0, 1.0 - Rs / currentR))
      
      const nextProbeTime = probeTimeRef.current + deltaSec * 0.8 * dilation
      probeTimeRef.current = nextProbeTime

      // Update state outside the functional updater to avoid React side-effects
      setObsTime(nextObs)
      setProbeR(currentR)
      setDilationFactor(dilation)
      setProbeTime(nextProbeTime)

      if (currentR - Rs < 0.005) {
        setProbeActive(false)
        setDilationFactor(0.0)
      } else {
        frameId = requestAnimationFrame(step)
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [probeActive, Rs])

  const toggleFullscreen = () => {
    const el = document.getElementById('blackhole-canvas-container')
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
          <h2>🕳️ Black Hole Simulator</h2>
          <p>Observe event horizons, Keplerian accretion disks, and proper time dilation clocks.</p>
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

          <div style={{ margin: '8px 0 12px 0' }}>
            <NarrationControls text={`A black hole with a mass of ${mass} solar masses. Its Schwarzschild radius is ${(Rs * 45).toFixed(1)} kilometers, and the photon sphere forms at ${(Rs * 1.5 * 45).toFixed(1)} kilometers. At the event horizon, the escape velocity equals the speed of light, and the gravitational time dilation reaches infinity. Inside the event horizon, all paths in spacetime warp so that they lead only to the central singularity.`} />
          </div>

          {/* Sliders */}
          <div className="control-group">
            <label>Black Hole Mass ({mass} M_Sun)</label>
            <input
              type="range"
              min={4}
              max={35}
              step={1}
              value={mass}
              onChange={(e) => setMass(Number(e.target.value))}
              disabled={probeActive || isShooting}
            />
          </div>

          <div className="control-group">
            <label>Disk Rotation Speed ({rotationSpeed}x)</label>
            <input
              type="range"
              min={0.1}
              max={3.0}
              step={0.1}
              value={rotationSpeed}
              onChange={(e) => setRotationSpeed(Number(e.target.value))}
              disabled={probeActive}
            />
          </div>

          <div className="control-group" style={{ flexDirection: 'row', gap: '8px', alignItems: 'center' }}>
            <input
              type="checkbox"
              id="lensing-toggle"
              checked={showLensing}
              onChange={(e) => setShowLensing(e.target.checked)}
              style={{ width: 'auto', cursor: 'pointer' }}
            />
            <label htmlFor="lensing-toggle" style={{ cursor: 'pointer', margin: 0 }}>
              Show Gravitational Lensing
            </label>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(124,58,237,0.15)', margin: '16px 0' }} />

          {/* Photon Shooter Controls */}
          <div className="control-group">
            <label style={{ color: '#4f46e5', fontWeight: 'bold' }}>Geodesic Light Ray Shooter</label>
            <span style={{ fontSize: '0.78rem', color: '#6d5ce4' }}>
              Impact Parameter (b): {impactParameter.toFixed(2)} Rs
            </span>
            <input
              type="range"
              min={1.5}
              max={5.0}
              step={0.05}
              value={impactParameter}
              onChange={(e) => setImpactParameter(Number(e.target.value))}
              disabled={isShooting || probeActive}
            />
            <button
              className="reset-btn"
              onClick={shootPhoton}
              disabled={isShooting || probeActive}
              style={{ marginTop: '6px' }}
            >
              {isShooting ? 'Tracing Light Ray...' : 'Shoot Photon Light Ray ☄️'}
            </button>
            <span style={{ fontSize: '0.72rem', color: '#6b7280', textAlign: 'center' }}>
              Note: Orbits with b &lt; 2.60 Rs will be captured by the Event Horizon!
            </span>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid rgba(124,58,237,0.15)', margin: '16px 0' }} />

          {/* Time Dilation Sandbox */}
          <div className="control-group">
            <label style={{ color: '#4f46e5', fontWeight: 'bold' }}>Proper Time Dilation Probe</label>
            <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
              <button
                className="reset-btn"
                onClick={launchProbe}
                disabled={probeActive || isShooting}
                style={{ flex: 1 }}
              >
                Launch Probe 🛰️
              </button>
              <button
                className="reset-btn"
                onClick={resetProbe}
                disabled={!probeActive && probeR === 4.2}
                style={{ flex: 1, background: '#475569' }}
              >
                Reset
              </button>
            </div>
            
            <div className="metrics" style={{ marginTop: '10px', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', fontSize: '0.8rem' }}>
                <span>Probe Distance</span>
                <strong>{probeR.toFixed(3)} Rs</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', fontSize: '0.8rem' }}>
                <span>Far Observer Clock (t)</span>
                <strong>{obsTime.toFixed(2)} s</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', fontSize: '0.8rem' }}>
                <span>Proper Clock (t')</span>
                <strong>{probeTime.toFixed(2)} s</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', fontSize: '0.8rem' }}>
                <span>Dilation Factor (t'/t)</span>
                <strong style={{ color: '#ef4444' }}>
                  {dilationFactor > 0 ? (1 / dilationFactor).toFixed(1) : '∞'}x slower
                </strong>
              </div>
            </div>
          </div>

          {/* Metrics Panel */}
          <div className="metrics" style={{ marginTop: '8px' }}>
            <div style={{ display: 'block', padding: '14px', background: '#f8f6ff', borderRadius: '16px', border: '1px solid rgba(124,58,237,0.08)' }}>
              <h4 style={{ margin: '0 0 6px 0', color: '#4f46e5', fontSize: '0.9rem' }}>Showcase Metrics</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '6px', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Schwarzschild Radius (Rs)</span>
                  <strong>{(Rs * 45).toFixed(1)} km</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Photon Sphere Radius</span>
                  <strong>{(Rs * 1.5 * 45).toFixed(1)} km</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Escape Velocity @ Rs</span>
                  <strong style={{ color: '#ef4444' }}>c (299,792 km/s)</strong>
                </div>
                <p className="planet-fact-text" style={{ fontSize: '0.78rem', margin: '4px 0 0 0' }}>
                  <strong>Fact:</strong> Inside the Event Horizon ($r &lt; R_s$), all paths in spacetime warp so that they lead only to the central singularity.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Center Column: 3D canvas displaying showcase black hole */}
        <section className="canvas-panel" id="blackhole-canvas-container" style={{ minHeight: '640px', background: '#020108', position: 'relative' }}>
          <Canvas
            shadows
            camera={{ position: [0, 2.8, 5.8], fov: 50 }}
            gl={{
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.25
            }}
          >
            <color attach="background" args={['#020108']} />
            <ambientLight intensity={0.2} />

            {/* Deep Space Background Milky Way */}
            <SpaceSkybox />
            <SharpStarfield />

            {/* Solid Black Event Horizon sphere */}
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[Rs, 64, 64]} />
              <meshBasicMaterial color="#000000" />
            </mesh>

            {/* Faint Glowing boundary of Photon Sphere at 1.5 * Rs */}
            <mesh>
              <sphereGeometry args={[Rs * 1.5, 32, 32]} />
              <meshBasicMaterial color="#8b5cf6" transparent opacity={0.06} wireframe />
            </mesh>

            {/* Particle Keplerian Accretion Disk (Warped & Lensed) */}
            <ParticleAccretionDisk count={900} rotationSpeed={rotationSpeed} blackHoleMass={mass} Rs={Rs} />

            {/* Spacetime Curvature Funnel Grid */}
            <SpacetimeGrid Rs={Rs} />

            {/* Gravitational Lensing Halo Ring Visualizers */}
            {showLensing && (
              <group>
                <mesh rotation={[0, 0, 0]}>
                  <torusGeometry args={[Rs * 2.2, 0.04, 16, 100]} />
                  <meshBasicMaterial color="#ff3b00" opacity={0.35} transparent blending={THREE.AdditiveBlending} />
                </mesh>
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <torusGeometry args={[Rs * 2.2, 0.03, 16, 100]} />
                  <meshBasicMaterial color="#ff6200" opacity={0.2} transparent blending={THREE.AdditiveBlending} />
                </mesh>
              </group>
            )}

            {/* Geodesic Photon Beam Trail */}
            {photonPath.length > 0 && <PhotonBeam path={photonPath} animPercent={photonAnim} />}

            {/* Falling Probe Marker */}
            <ProbeMarker Rs={Rs} r={probeR} active={probeActive} />

            <OrbitControls enablePan={true} enableZoom={true} maxDistance={9} minDistance={2.0} />
          </Canvas>
        </section>

        <div className="right-column">
          <AITutor topic="blackholes" />
        </div>
      </div>
    </div>
  )
}
