import React, { useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import AITutor from '../AITutor'
import NarrationControls from '../NarrationControls'

interface StarData {
  id: string
  name: string
  color: string
  temp: string
  tempVal: number // K
  tempPercent: number // position on spectral gradient (0 to 100)
  radius: string
  radiusValue: number // relative radius (R_Sun)
  mass: string
  luminosity: string
  lifespan: string
  process: string
  facts: string
}

const starDataList: StarData[] = [
  {
    id: 'red_dwarf',
    name: 'Red Dwarf',
    color: '#ff3c00',
    temp: '3,000 K',
    tempVal: 3000,
    tempPercent: 8,
    radius: '0.15 R_Sun',
    radiusValue: 0.15,
    mass: '0.12 M_Sun',
    luminosity: '0.0015 L_Sun',
    lifespan: '1 to 10 Trillion Years',
    process: 'p-p Chain (Slow)',
    facts: 'The most common star type in the Milky Way. Proxima Centauri is a red dwarf. Fuses hydrogen extremely slowly, yielding immense lifespans.'
  },
  {
    id: 'yellow_dwarf',
    name: 'Yellow Dwarf (Sun)',
    color: '#ffaa00',
    temp: '5,778 K',
    tempVal: 5778,
    tempPercent: 38,
    radius: '1.0 R_Sun',
    radiusValue: 1.0,
    mass: '1.0 M_Sun',
    luminosity: '1.0 L_Sun',
    lifespan: '10 Billion Years',
    process: 'p-p Chain (Moderate)',
    facts: 'Our Sun. Stable middle-aged main sequence star fusing hydrogen into helium while maintaining hydrostatic equilibrium.'
  },
  {
    id: 'red_giant',
    name: 'Red Giant',
    color: '#ff5500',
    temp: '3,500 K',
    tempVal: 3500,
    tempPercent: 12,
    radius: '40.0 R_Sun',
    radiusValue: 40.0,
    mass: '1.5 M_Sun',
    luminosity: '150 L_Sun',
    lifespan: '100 Million Years',
    process: 'Hydrogen Shell & Helium Core Fusion',
    facts: 'Late-stage evolved star. Outer layers expand and cool while the core contracts. In 5B years our Sun will expand into a Red Giant.'
  },
  {
    id: 'blue_giant',
    name: 'Blue Giant',
    color: '#00b0ff',
    temp: '25,000 K',
    tempVal: 25000,
    tempPercent: 78,
    radius: '8.0 R_Sun',
    radiusValue: 8.0,
    mass: '18.0 M_Sun',
    luminosity: '20,000 L_Sun',
    lifespan: '20 Million Years',
    process: 'CNO Cycle Fusion (Rapid)',
    facts: 'Massive, extremely hot star. Burns through core hydrogen fuel at a voracious rate and ends rapidly in a supernova.'
  },
  {
    id: 'supergiant',
    name: 'Supergiant',
    color: '#ff2200',
    temp: '3,600 K',
    tempVal: 3600,
    tempPercent: 15,
    radius: '850.0 R_Sun',
    radiusValue: 850.0,
    mass: '15.0 M_Sun',
    luminosity: '100,000 L_Sun',
    lifespan: '10 Million Years',
    process: 'Concentric Multi-shell Fusion',
    facts: 'Largest stars by volume. Fuses progressively heavier elements (helium, carbon, neon, oxygen, silicon) until forming a core of iron.'
  },
  {
    id: 'neutron_star',
    name: 'Neutron Star',
    color: '#e0f2fe',
    temp: '1,000,000 K',
    tempVal: 1000000,
    tempPercent: 95,
    radius: '0.000017 R_Sun (~12 km)',
    radiusValue: 0.000017,
    mass: '1.4 M_Sun',
    luminosity: '0.00001 L_Sun',
    lifespan: 'Cooling over Billions of Years',
    process: 'No Fusion (Supported by Neutron Degeneracy)',
    facts: 'Ultra-dense collapsed stellar remnant. Fuses no fuel; stays stable against gravity via quantum neutron degeneracy pressure.'
  }
]

// Procedural texture generators for stellar space visual look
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

  drawNebula(100, 100, 140, 'rgba(139, 92, 246, 0.14)') // violet
  drawNebula(400, 180, 170, 'rgba(79, 70, 229, 0.12)')  // indigo
  drawNebula(256, 120, 100, 'rgba(219, 39, 119, 0.08)') // pink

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

function generateStellarPlasmaTexture(type: string, color: string): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  if (type === 'yellow_dwarf') {
    ctx.fillStyle = '#ff6200'
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 45; i++) {
      const grad = ctx.createRadialGradient(
        Math.random() * 512, Math.random() * 256, 2,
        Math.random() * 512, Math.random() * 256, Math.random() * 60 + 20
      )
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.2, '#ffea00')
      grad.addColorStop(0.6, '#ff9100')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 60 + 20, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (type === 'red_dwarf' || type === 'red_giant' || type === 'supergiant') {
    ctx.fillStyle = '#2b0000'
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 40; i++) {
      const grad = ctx.createRadialGradient(
        Math.random() * 512, Math.random() * 256, 2,
        Math.random() * 512, Math.random() * 256, Math.random() * 80 + 30
      )
      grad.addColorStop(0, '#ff4500')
      grad.addColorStop(0.4, '#b91c1c')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 80 + 30, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (type === 'blue_giant') {
    ctx.fillStyle = '#1d4ed8'
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 45; i++) {
      const grad = ctx.createRadialGradient(
        Math.random() * 512, Math.random() * 256, 2,
        Math.random() * 512, Math.random() * 256, Math.random() * 70 + 20
      )
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.3, '#93c5fd')
      grad.addColorStop(0.7, '#2563eb')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 70 + 20, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    ctx.fillStyle = '#0f172a'
    ctx.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 30; i++) {
      const grad = ctx.createRadialGradient(
        Math.random() * 512, Math.random() * 256, 1,
        Math.random() * 512, Math.random() * 256, Math.random() * 30 + 10
      )
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.5, '#e0f2fe')
      grad.addColorStop(1, 'transparent')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 30 + 10, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function RotatingJets() {
  const ref = useRef<THREE.Group>(null)
  const magneticRef1 = useRef<THREE.Mesh>(null)
  const magneticRef2 = useRef<THREE.Mesh>(null)

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 18.0 // extremely rapid pulsar spin
      ref.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 4.0) * 0.15 // precession wobble
    }
    if (magneticRef1.current) {
      magneticRef1.current.rotation.x += delta * 0.5
      magneticRef1.current.rotation.y += delta * 0.2
    }
    if (magneticRef2.current) {
      magneticRef2.current.rotation.x -= delta * 0.4
      magneticRef2.current.rotation.z += delta * 0.3
    }
  })

  return (
    <group ref={ref}>
      {/* North Pulsar Beam (Double Layered) */}
      <group position={[0, 2.5, 0]}>
        {/* White core beam */}
        <mesh>
          <cylinderGeometry args={[0.015, 0.05, 4.2, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
        {/* Glowing blue sheath */}
        <mesh>
          <cylinderGeometry args={[0.04, 0.24, 4.2, 16]} />
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.45} blending={THREE.AdditiveBlending} />
        </mesh>
        {/* Terminal Flare */}
        <mesh position={[0, 2.1, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.45, 0.8, 16]} />
          <meshBasicMaterial color="#93c5fd" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      {/* South Pulsar Beam (Double Layered) */}
      <group position={[0, -2.5, 0]}>
        {/* White core beam */}
        <mesh>
          <cylinderGeometry args={[0.05, 0.015, 4.2, 16]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.9} />
        </mesh>
        {/* Glowing blue sheath */}
        <mesh>
          <cylinderGeometry args={[0.24, 0.04, 4.2, 16]} />
          <meshBasicMaterial color="#60a5fa" transparent opacity={0.45} blending={THREE.AdditiveBlending} />
        </mesh>
        {/* Terminal Flare */}
        <mesh position={[0, -2.1, 0]}>
          <coneGeometry args={[0.45, 0.8, 16]} />
          <meshBasicMaterial color="#93c5fd" transparent opacity={0.35} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      {/* Electric Magnetic field rings around the pulsar */}
      <mesh ref={magneticRef1} rotation={[0.4, 0, 0.2]}>
        <torusGeometry args={[0.7, 0.012, 8, 48]} />
        <meshBasicMaterial color="#00d2ff" transparent opacity={0.3} wireframe blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh ref={magneticRef2} rotation={[-0.3, 0.4, -0.4]}>
        <torusGeometry args={[0.9, 0.01, 8, 48]} />
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.2} wireframe blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

function GlowingStar({ color, name, type }: { color: string; name: string; type: string }) {
  const coreRef = useRef<THREE.Mesh>(null)
  const coronaRef = useRef<THREE.Mesh>(null)
  const [plasmaTexture, setPlasmaTexture] = useState<THREE.Texture | null>(null)

  const isNeutron = name.toLowerCase() === 'neutron star'

  useEffect(() => {
    if (!isNeutron) {
      const tex = generateStellarPlasmaTexture(type, color)
      setPlasmaTexture(tex)
    } else {
      setPlasmaTexture(null)
    }
  }, [color, isNeutron, type])

  useFrame((state, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.06
    }
    if (coronaRef.current) {
      coronaRef.current.rotation.y -= delta * 0.04
      coronaRef.current.rotation.z += delta * 0.015
      const elapsed = state.clock.getElapsedTime()
      const scale = 1.045 + Math.sin(elapsed * 2.5) * 0.025
      coronaRef.current.scale.set(scale, scale, scale)
    }
    if (plasmaTexture) {
      plasmaTexture.offset.x += delta * 0.015
      plasmaTexture.offset.y += delta * 0.01
    }
  })

  return (
    <group>
      {/* Core Star Sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[isNeutron ? 0.32 : 1.3, 64, 64]} />
        {isNeutron ? (
          <meshStandardMaterial
            color="#ffffff"
            emissive="#e0f2fe"
            emissiveIntensity={3.5}
            roughness={0.1}
            metalness={0.9}
          />
        ) : (
          <meshStandardMaterial
            map={plasmaTexture || undefined}
            color={color}
            emissive={color}
            emissiveIntensity={1.8}
            roughness={0.25}
            metalness={0.15}
          />
        )}
      </mesh>

      {/* Rotating outer corona/plasma shell */}
      {!isNeutron && (
        <mesh ref={coronaRef}>
          <sphereGeometry args={[1.31, 32, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.2}
            transparent
            opacity={0.35}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Star Atmospheric Glow */}
      {!isNeutron && (
        <mesh>
          <sphereGeometry args={[1.45, 32, 32]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={2.5}
            transparent
            opacity={0.18}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Render pulsar jets for Neutron Star */}
      {isNeutron && <RotatingJets />}
    </group>
  )
}

export default function StarExplorer() {
  const [selectedId, setSelectedId] = useState<string>('yellow_dwarf')
  const selected = starDataList.find((s) => s.id === selectedId) || starDataList[1] // defaults to Yellow Dwarf

  const getLogBarPercent = (radius: number) => {
    const minLog = Math.log10(0.000017)
    const maxLog = Math.log10(850.0)
    const percent = ((Math.log10(radius) - minLog) / (maxLog - minLog)) * 100
    return Math.min(100, Math.max(3, percent))
  }

  const toggleFullscreen = () => {
    const el = document.getElementById('star-canvas-container')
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
          <h2>☀️ Star Explorer</h2>
          <p>Examine temperatures, logs of sizes, fusion processes, and magnetic field lines of stars.</p>
        </div>
        <button className="fullscreen-action-btn" onClick={toggleFullscreen}>
          ⛶ Fullscreen
        </button>
      </header>

      <div className="simulation-shell">
        <aside className="control-panel">
          <div className="panel-header">
            <h3>Select a Star Type</h3>
          </div>

          {/* Selector buttons list */}
          <div className="planet-btn-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
            {starDataList.map((s) => (
              <button
                key={s.id}
                className={`planet-card-btn ${selected.id === s.id ? 'active' : ''}`}
                onClick={() => setSelectedId(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>

        {/* Star Properties Sheet */}
        <div className="metrics" style={{ marginTop: '8px' }}>
          <div style={{ display: 'block', padding: '14px', background: '#f8f6ff', borderRadius: '16px', border: '1px solid rgba(124,58,237,0.08)' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#4f46e5', fontSize: '1rem' }}>
              {selected.name} Parameters
            </h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Surface Temp</span>
                <strong>{selected.temp}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Radius (R_Sun)</span>
                <strong>{selected.radius}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Mass (M_Sun)</span>
                <strong>{selected.mass}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Luminosity (L_Sun)</span>
                <strong>{selected.luminosity}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Estimated Lifespan</span>
                <strong>{selected.lifespan}</strong>
              </div>
              <div style={{ display: 'block', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4', display: 'block', marginBottom: '2px' }}>Stellar Core Process</span>
                <strong>{selected.process}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Fun Facts Text */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#1e1b4b' }}>Audio Narration</label>
          <NarrationControls text={`${selected.name} has a surface temperature of ${selected.temp}, relative radius of ${selected.radius}, mass of ${selected.mass}, and luminosity of ${selected.luminosity}. It has an estimated lifespan of ${selected.lifespan}. ${selected.facts}`} />
          
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#1e1b4b', marginTop: '8px' }}>Key Characteristics</label>
          <p className="planet-fact-text" style={{ margin: '4px 0' }}>{selected.facts}</p>
        </div>

        {/* Visual Temperature Comparison */}
        <div className="temp-bar-container">
          <label style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#1e1b4b' }}>
            Spectral Class Temperature (K)
          </label>
          <div className="temp-gradient-bar">
            <div
              className="temp-marker-pin"
              style={{ left: `${selected.tempPercent}%` }}
              title={`Selected Star: ${selected.temp}`}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#6b7280' }}>
            <span>3,000 K (Class M)</span>
            <span>40,000+ K (Class O)</span>
          </div>
        </div>

        {/* Visual Size Comparison (Logarithmic) */}
        <div className="size-comp-container">
          <label style={{ fontSize: '0.82rem', fontWeight: 'bold', color: '#1e1b4b' }}>
            Visual Sizing (Logarithmic R_Sun)
          </label>
          <div className="metrics" style={{ padding: '10px', background: '#fcfbff', borderRadius: '12px', border: '1px solid rgba(124,58,237,0.04)' }}>
            {starDataList.map((s) => {
              const active = s.id === selected.id
              return (
                <div key={s.id} className="size-comp-row" style={{ opacity: active ? 1 : 0.45 }}>
                  <span className="size-comp-label" style={{ fontWeight: active ? 'bold' : 'normal' }}>
                    {s.name}
                  </span>
                  <div className="size-comp-bar-bg">
                    <div
                      className="size-comp-bar-fill"
                      style={{
                        width: `${getLogBarPercent(s.radiusValue)}%`,
                        background: active ? '#4f46e5' : '#818cf8'
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </aside>

      {/* Right Column: 3D canvas displaying spinning glowing star */}
      <section className="canvas-panel" id="star-canvas-container" style={{ minHeight: '640px', background: '#020108', position: 'relative' }}>
        <Canvas
          shadows
          camera={{ position: [0, 0, 4], fov: 50 }}
          gl={{
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.2
          }}
        >
          <color attach="background" args={['#020108']} />
          <ambientLight intensity={0.2} />
          <pointLight position={[0, 0, 0]} intensity={selected.id === 'neutron_star' ? 1.0 : 2.2} distance={50} decay={0.8} />

          {/* Deep Space Background Milky Way */}
          <SpaceSkybox />
          <SharpStarfield />

          <GlowingStar color={selected.color} name={selected.name} type={selected.id} />

          <OrbitControls enablePan={true} enableZoom={true} maxDistance={6} minDistance={2.2} />
        </Canvas>
      </section>

      <div className="right-column">
        <AITutor topic={selected.id} />
      </div>
    </div>
  </div>
  )
}
