import React, { useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import AITutor from '../AITutor'
import NarrationControls from '../NarrationControls'

interface SatellitePreset {
  id: string
  name: string
  altitude: number // km
  purpose: string
  application: string
  realWorld: string
}

const presets: SatellitePreset[] = [
  {
    id: 'iss',
    name: 'International Space Station (ISS)',
    altitude: 400,
    purpose: 'Low Earth Orbit (LEO) scientific research laboratory.',
    application: 'Microgravity experiments, Earth observation, space biology, technology development.',
    realWorld: 'Orbits Earth ~16 times a day. Co-operated by NASA, Roscosmos, ESA, JAXA, and CSA.'
  },
  {
    id: 'gps',
    name: 'GPS Navigation Satellite',
    altitude: 20200,
    purpose: 'Medium Earth Orbit (MEO) geolocation and timing broadcast.',
    application: 'Military and civilian positioning, navigation, sync clocks for banking and networks.',
    realWorld: 'Part of a constellation of 24+ satellites ensuring at least 4 are visible from anywhere on Earth.'
  },
  {
    id: 'comms',
    name: 'Communication Satellite',
    altitude: 35786,
    purpose: 'Geostationary Orbit (GEO) high-bandwidth signal relay.',
    application: 'Satellite TV, satellite telephones, global broadband internet, remote emergency comms.',
    realWorld: 'GEO satellites match Earth\'s rotation exactly, appearing stationary over one point on the Equator.'
  },
  {
    id: 'weather',
    name: 'GOES Weather Satellite',
    altitude: 35786,
    purpose: 'Geostationary Orbit (GEO) meteorological mapping.',
    application: 'Severe storm tracking, hurricane forecasting, atmospheric temperature profiling.',
    realWorld: 'Monitors weather patterns over massive continental zones continuously for meteorological services.'
  }
]

// Constants for orbital mechanics calculations
const EARTH_RADIUS = 6371 // km
const EARTH_GM = 398600.44 // km^3/s^2 (Standard gravitational parameter μ)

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

  drawNebula(140, 80, 140, 'rgba(124, 58, 237, 0.14)')
  drawNebula(360, 160, 170, 'rgba(79, 70, 229, 0.11)')
  drawNebula(256, 120, 100, 'rgba(236, 72, 153, 0.08)')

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

// Procedural Canvas Texture Generator for Earth / Clouds
function generateProceduralTexture(type: string): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!

  if (type === 'earth') {
    ctx.fillStyle = '#0f4c81'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#2d6a4f'
    for (let i = 0; i < 7; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 32 + 16, 0, Math.PI * 2)
      ctx.fill()
    }
  } else {
    // clouds
    ctx.fillStyle = 'rgba(0, 0, 0, 0)'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#ffffff'
    for (let i = 0; i < 15; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 20 + 8, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function CompoundSatellite({
  type,
  angle,
  radiusValue,
  speedMultiplier,
  rotationSpeed
}: {
  type: string
  angle: number
  radiusValue: number
  speedMultiplier: number
  rotationSpeed: number
}) {
  const groupRef = useRef<THREE.Group>(null)
  const panelsRef1 = useRef<THREE.Group>(null)
  const panelsRef2 = useRef<THREE.Group>(null)
  const phaseRef = useRef(angle)

  useFrame((state, delta) => {
    if (groupRef.current) {
      const orbitalSpeedRad = Math.sqrt(EARTH_GM / Math.pow(radiusValue * (EARTH_RADIUS / 1.2), 3))
      phaseRef.current += delta * orbitalSpeedRad * speedMultiplier * 1600
      
      const x = Math.cos(phaseRef.current) * radiusValue
      const z = Math.sin(phaseRef.current) * radiusValue
      groupRef.current.position.set(x, 0, z)

      // Orient satellite along its orbit path
      groupRef.current.rotation.y = -phaseRef.current + Math.PI / 2
    }

    // Rotate solar panel assemblies slowly for solar tracking look
    const panelRotation = state.clock.getElapsedTime() * 0.12
    if (panelsRef1.current) panelsRef1.current.rotation.x = panelRotation
    if (panelsRef2.current) panelsRef2.current.rotation.x = panelRotation
  })

  // Render different detailed models based on satellite preset ID
  const renderSatelliteModel = () => {
    if (type === 'iss') {
      return (
        <group>
          {/* ISS Main Truss */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 1.1, 8]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.25} />
          </mesh>

          {/* Core habitable nodes (Destiny, Kibo, Columbus, Zvezda) */}
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 0.2, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
          </mesh>
          <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.16, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
          </mesh>
          <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.045, 0.045, 0.16, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.048, 0.048, 0.18, 12]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.2} />
          </mesh>

          {/* Left Wing Solar Panels Group (4 distinct panels) */}
          <group ref={panelsRef1} position={[-0.45, 0, 0]}>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
          </group>

          {/* Right Wing Solar Panels Group (4 distinct panels) */}
          <group ref={panelsRef2} position={[0.45, 0, 0]}>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.1, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.16, 0.005, 0.07]} />
              <meshStandardMaterial color="#1e3a8a" roughness={0.25} metalness={0.6} />
            </mesh>
          </group>
        </group>
      )
    }

    if (type === 'gps') {
      return (
        <group>
          {/* GPS Main body wrapped in golden foil */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.12, 0.12, 0.12]} />
            <meshStandardMaterial color="#eab308" metalness={0.95} roughness={0.06} />
          </mesh>

          {/* Helical antenna & feed spikes */}
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.08, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
          <mesh position={[0.035, 0.07, 0.035]} rotation={[0.15, 0, -0.15]}>
            <cylinderGeometry args={[0.006, 0.006, 0.06, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>
          <mesh position={[-0.035, 0.07, -0.035]} rotation={[-0.15, 0, 0.15]}>
            <cylinderGeometry args={[0.006, 0.006, 0.06, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} />
          </mesh>

          {/* Double solar array wings */}
          <group ref={panelsRef1}>
            <mesh position={[-0.34, 0, 0]}>
              <boxGeometry args={[0.36, 0.005, 0.07]} />
              <meshStandardMaterial color="#2563eb" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0.34, 0, 0]}>
              <boxGeometry args={[0.36, 0.005, 0.07]} />
              <meshStandardMaterial color="#2563eb" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.01, 0.01, 0.68, 8]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          </group>
        </group>
      )
    }

    if (type === 'comms') {
      return (
        <group>
          {/* Comm cylinder body wrapped in gold foil */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.065, 0.065, 0.16, 12]} />
            <meshStandardMaterial color="#eab308" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* Parabolic receiver dish */}
          <mesh position={[0, 0.12, 0]} rotation={[0.35, 0, 0.15]}>
            <coneGeometry args={[0.13, 0.06, 24, 1, true]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} side={THREE.DoubleSide} />
          </mesh>

          {/* Single large solar wing */}
          <group ref={panelsRef1}>
            <mesh position={[-0.32, 0, 0]}>
              <boxGeometry args={[0.42, 0.005, 0.11]} />
              <meshStandardMaterial color="#1e40af" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[-0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          </group>
        </group>
      )
    }

    if (type === 'weather') {
      return (
        <group>
          {/* Weather spacecraft body (Silver / Blue panels) */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.08, 0.08, 0.18, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.09, 0]}>
            <cylinderGeometry args={[0.085, 0.085, 0.02, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>

          {/* Weather scanning camera mirror lens */}
          <mesh position={[0, 0.05, 0.075]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.02, 16]} />
            <meshStandardMaterial color="#0b0f19" roughness={0.03} metalness={0.97} />
          </mesh>

          {/* Instrumentation Magnetometer Boom stick */}
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.22, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, -0.26, 0]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.8} />
          </mesh>

          {/* Single solar array wing */}
          <group ref={panelsRef1}>
            <mesh position={[0.34, 0, 0]}>
              <boxGeometry args={[0.4, 0.005, 0.1]} />
              <meshStandardMaterial color="#1e40af" metalness={0.6} roughness={0.25} />
            </mesh>
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.01, 0.01, 0.28, 8]} />
              <meshStandardMaterial color="#475569" />
            </mesh>
          </group>
        </group>
      )
    }

    // Default Fallback custom probe
    return (
      <group>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.2, 12]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.15} />
        </mesh>
        <mesh position={[-0.24, 0, 0]}>
          <boxGeometry args={[0.26, 0.005, 0.1]} />
          <meshStandardMaterial color="#2563eb" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0.24, 0, 0]}>
          <boxGeometry args={[0.26, 0.005, 0.1]} />
          <meshStandardMaterial color="#2563eb" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.01, 0.01, 0.5, 8]} />
          <meshStandardMaterial color="#475569" />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <coneGeometry args={[0.06, 0.05, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.15} />
        </mesh>
      </group>
    )
  }

  return <group ref={groupRef}>{renderSatelliteModel()}</group>
}

function RotatingEarth() {
  const earthRef = useRef<THREE.Mesh>(null)
  const cloudsRef = useRef<THREE.Mesh>(null)
  const [texture, setTexture] = useState<THREE.Texture>(() => generateProceduralTexture('earth'))
  const [cloudsTex, setCloudsTex] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    let isMounted = true
    const loader = new THREE.TextureLoader()

    // Initialize with procedural fallback texture immediately to prevent white Earth state
    const fallbackTex = generateProceduralTexture('earth')
    setTexture(fallbackTex)

    const loadTextureWithFallback = (localPath: string, remoteUrlStr: string | undefined, onSuccess: (tex: THREE.Texture) => void) => {
      fetch(localPath, { method: 'HEAD' })
        .then((res) => {
          if (res.ok && res.headers.get('content-type')?.includes('image')) {
            loader.load(
              localPath,
              (tex) => {
                if (isMounted) {
                  tex.wrapS = THREE.RepeatWrapping
                  tex.wrapT = THREE.RepeatWrapping
                  tex.needsUpdate = true
                  onSuccess(tex)
                }
              },
              undefined,
              () => loadRemote()
            )
          } else {
            loadRemote()
          }
        })
        .catch(() => loadRemote())

      function loadRemote() {
        if (remoteUrlStr) {
          fetch(remoteUrlStr, { method: 'HEAD' })
            .then((res) => {
              if (res.ok) {
                loader.load(
                  remoteUrlStr,
                  (tex) => {
                    if (isMounted) {
                      tex.wrapS = THREE.RepeatWrapping
                      tex.wrapT = THREE.RepeatWrapping
                      tex.needsUpdate = true
                      onSuccess(tex)
                    }
                  },
                  undefined,
                  () => {}
                )
              }
            })
            .catch(() => {})
        }
      }
    }

    // Load main earth texture
    loadTextureWithFallback(
      '/textures/earth_map.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
      (tex) => {
        if (isMounted) {
          fallbackTex.dispose()
          setTexture(tex)
        }
      }
    )

    // Load clouds texture
    loadTextureWithFallback(
      '/textures/earth_clouds.png',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png',
      (tex) => {
        if (isMounted) setCloudsTex(tex)
      }
    )

    return () => {
      isMounted = false
    }
  }, [])

  useFrame((state, delta) => {
    if (earthRef.current) {
      earthRef.current.rotation.y += delta * 0.02
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.025
    }
  })

  return (
    <group>
      {/* Earth Sphere */}
      <mesh ref={earthRef} castShadow receiveShadow>
        <sphereGeometry args={[1.2, 64, 64]} />
        <meshStandardMaterial
          map={texture || undefined}
          color={texture ? '#ffffff' : '#3b82f6'}
          roughness={0.45}
          metalness={0.1}
        />
      </mesh>

      {/* Earth Cloud Layer */}
      {cloudsTex && (
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.212, 64, 64]} />
          <meshStandardMaterial
            map={cloudsTex}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Atmospheric glow ring overlay */}
      <mesh>
        <sphereGeometry args={[1.24, 64, 64]} />
        <meshBasicMaterial
          color="#60a5fa"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

export default function SatelliteExplorer() {
  const [selectedPreset, setSelectedPreset] = useState<SatellitePreset>(presets[0])
  const [customAltitude, setCustomAltitude] = useState<number>(presets[0].altitude)
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1)
  const [showLEOMines, setShowLEOMines] = useState<boolean>(true)

  const handlePresetSelect = (p: SatellitePreset) => {
    setSelectedPreset(p)
    setCustomAltitude(p.altitude)
  }

  const handleAltitudeChange = (alt: number) => {
    setCustomAltitude(alt)
    const match = presets.find((p) => p.altitude === alt)
    if (match) {
      setSelectedPreset(match)
    } else {
      setSelectedPreset({
        id: 'custom',
        name: 'Custom Orbit Satellite',
        altitude: alt,
        purpose: 'User-defined custom altitude orbit evaluation.',
        application: 'Experimental physics sandbox checking Keplerian speeds.',
        realWorld: `Orbits Earth at a custom user-defined altitude of ${alt} km.`
      })
    }
  }

  const r = EARTH_RADIUS + customAltitude
  
  const velocityKms = useMemo(() => Math.sqrt(EARTH_GM / r), [r])
  const velocityKmh = useMemo(() => velocityKms * 3600, [velocityKms])

  const periodSeconds = useMemo(() => 2 * Math.PI * Math.sqrt(Math.pow(r, 3) / EARTH_GM), [r])
  const periodHours = useMemo(() => periodSeconds / 3600, [periodSeconds])
  const periodMinutes = useMemo(() => (periodSeconds % 3600) / 60, [periodSeconds])

  const visualRadius = useMemo(() => {
    const scaleFactor = 1.2 * (r / EARTH_RADIUS)
    if (scaleFactor > 3.5) {
      return 3.5 + Math.log10(scaleFactor - 2.5) * 1.5
    }
    return scaleFactor
  }, [r])
  const toggleFullscreen = () => {
    const el = document.getElementById('satellite-canvas-container')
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
          <h2>🛰️ Satellite Explorer</h2>
          <p>Launch satellites into circular orbits, adjust altitudes, and calculate Keplerian orbital periods.</p>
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

          {/* Preset Selector */}
          <div className="control-group">
            <label>Satellite Presets</label>
            <div className="planet-btn-grid" style={{ gridTemplateColumns: '1fr', gap: '6px' }}>
              {presets.map((p) => (
                <button
                  key={p.id}
                  className={`planet-card-btn ${selectedPreset.id === p.id ? 'active' : ''}`}
                  onClick={() => handlePresetSelect(p)}
                  style={{ textAlign: 'left', fontSize: '0.8rem', padding: '8px 12px' }}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          {/* Altitude Slider */}
          <div className="control-group">
            <label>Orbit Altitude ({customAltitude.toLocaleString()} km)</label>
            <input
              type="range"
              min={200}
              max={36000}
              step={100}
              value={customAltitude}
              onChange={(e) => handleAltitudeChange(Number(e.target.value))}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: '#6b7280' }}>
              <span>LEO (200 km)</span>
              <span>GEO (36,000 km)</span>
            </div>
          </div>

          <div className="control-group">
            <label>Simulation Speed ({speedMultiplier === 0 ? 'Paused' : `${speedMultiplier}x`})</label>
            <input
              type="range"
              min={0}
              max={5}
              step={0.2}
              value={speedMultiplier}
              onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
            />
          </div>

          <div className="control-group" style={{ flexDirection: 'row', gap: '8px', alignItems: 'center' }}>
            <input
              type="checkbox"
              id="show-leo-check"
              checked={showLEOMines}
              onChange={(e) => setShowLEOMines(e.target.checked)}
              style={{ width: 'auto', cursor: 'pointer' }}
            />
            <label htmlFor="show-leo-check" style={{ cursor: 'pointer', margin: 0, fontSize: '0.9rem' }}>
              Show Orbit Boundaries
            </label>
          </div>

          {/* Orbital Mechanics Solver Outputs */}
          <div className="metrics" style={{ marginTop: '10px' }}>
            <div style={{ display: 'block', padding: '14px', background: '#f8f6ff', borderRadius: '16px', border: '1px solid rgba(124,58,237,0.08)' }}>
              <h4 style={{ margin: '0 0 8px 0', color: '#4f46e5', fontSize: '0.9rem' }}>Orbital Solver Metrics</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '6px', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Total Orbit Radius (r)</span>
                  <strong>{Math.round(r).toLocaleString()} km</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Orbital Speed (v)</span>
                  <strong>{velocityKms.toFixed(2)} km/s</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Speed in km/h</span>
                  <strong>{Math.round(velocityKmh).toLocaleString()} km/h</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Orbital Period (T)</span>
                  <strong style={{ color: '#10b981' }}>
                    {periodHours >= 1 ? `${Math.floor(periodHours)}h ` : ''}
                    {Math.round(periodMinutes)}m
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Preset details card info */}
          <div className="kepler-box" style={{ marginTop: '8px' }}>
            <h5 style={{ fontSize: '0.82rem', margin: '0 0 4px 0', color: '#1e1b4b' }}>
              Preset Info: {selectedPreset.name}
            </h5>
            
            <div style={{ margin: '8px 0' }}>
              <NarrationControls text={`${selectedPreset.name} is a satellite orbiting at an altitude of ${customAltitude} kilometers, with an orbital speed of ${velocityKms.toFixed(2)} kilometers per second and an orbital period of ${periodHours >= 1 ? `${Math.floor(periodHours)} hours and ` : ''}${Math.round(periodMinutes)} minutes. Purpose: ${selectedPreset.purpose} Application: ${selectedPreset.application} Real-world detail: ${selectedPreset.realWorld}`} />
            </div>

            <div style={{ fontSize: '0.78rem', display: 'flex', flexDirection: 'column', gap: '4px', color: '#3b3171' }}>
              <span><strong>Purpose:</strong> {selectedPreset.purpose}</span>
              <span><strong>Application:</strong> {selectedPreset.application}</span>
              <span style={{ color: '#4f46e5' }}><strong>Real-world:</strong> {selectedPreset.realWorld}</span>
            </div>
          </div>
        </aside>

        {/* Center Column: 3D canvas displaying Earth and orbit satellite */}
        <section className="canvas-panel" id="satellite-canvas-container" style={{ minHeight: '640px', background: '#020108', position: 'relative' }}>
          <Canvas
            shadows
            camera={{ position: [0, 2, 6.5], fov: 50 }}
            gl={{
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.2
            }}
          >
            <color attach="background" args={['#020108']} />
            <ambientLight intensity={0.25} />
            <directionalLight
              position={[5, 3, 5]}
              intensity={1.5}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-bias={-0.0005}
            />

            {/* Space Skybox and starfield */}
            <SpaceSkybox />
            <SharpStarfield />

            {/* Earth model in the center */}
            <group rotation={[0, 0, 0.4]}>
              <RotatingEarth />
            </group>

            {/* Orbits representation guidelines LEO/MEO/GEO */}
            {showLEOMines && (
              <group>
                {/* LEO ring */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[1.27, 1.29, 64]} />
                  <meshBasicMaterial color="#3b82f6" transparent opacity={0.15} side={THREE.DoubleSide} />
                </mesh>
                {/* MEO ring */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[2.0, 2.02, 64]} />
                  <meshBasicMaterial color="#a78bfa" transparent opacity={0.15} side={THREE.DoubleSide} />
                </mesh>
                {/* GEO ring */}
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[3.0, 3.02, 64]} />
                  <meshBasicMaterial color="#10b981" transparent opacity={0.15} side={THREE.DoubleSide} />
                </mesh>
              </group>
            )}

            {/* Custom active satellite rendering */}
            <CompoundSatellite
              type={selectedPreset.id}
              angle={0.0}
              radiusValue={visualRadius}
              speedMultiplier={speedMultiplier}
              rotationSpeed={0.08 + (EARTH_RADIUS / r) * 0.05}
            />

            <OrbitControls enablePan={true} enableZoom={true} maxDistance={9} minDistance={2.0} />
          </Canvas>
        </section>

        <div className="right-column">
          <AITutor topic="satellites" />
        </div>
      </div>
    </div>
  )
}
