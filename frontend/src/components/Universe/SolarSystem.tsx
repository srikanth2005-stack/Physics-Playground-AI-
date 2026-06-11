import React, { useMemo, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import AITutor from '../AITutor'
import NarrationControls from '../NarrationControls'

interface PlanetData {
  name: string
  color: string
  size: number
  distanceVisual: number
  distanceRealistic: number
  speed: number
  mass: number
  radius: number
  semiMajorAxis: number // AU
  period: number // Years
  velocity: number // km/s
  moons: number
  temp: string
  type: string
}

const planetDataList: PlanetData[] = [
  {
    name: 'Mercury',
    color: '#a1a1aa',
    size: 0.15,
    distanceVisual: 2.2,
    distanceRealistic: 1.8,
    speed: 0.04,
    mass: 0.055,
    radius: 0.383,
    semiMajorAxis: 0.387,
    period: 0.241,
    velocity: 47.36,
    moons: 0,
    temp: '167°C',
    type: 'Terrestrial'
  },
  {
    name: 'Venus',
    color: '#fbbf24',
    size: 0.25,
    distanceVisual: 3.0,
    distanceRealistic: 2.8,
    speed: 0.03,
    mass: 0.815,
    radius: 0.949,
    semiMajorAxis: 0.723,
    period: 0.615,
    velocity: 35.02,
    moons: 0,
    temp: '464°C',
    type: 'Terrestrial'
  },
  {
    name: 'Earth',
    color: '#3b82f6',
    size: 0.28,
    distanceVisual: 3.8,
    distanceRealistic: 3.8,
    speed: 0.025,
    mass: 1.000,
    radius: 1.000,
    semiMajorAxis: 1.000,
    period: 1.000,
    velocity: 29.78,
    moons: 1,
    temp: '15°C',
    type: 'Terrestrial'
  },
  {
    name: 'Mars',
    color: '#ef4444',
    size: 0.20,
    distanceVisual: 4.6,
    distanceRealistic: 4.8,
    speed: 0.02,
    mass: 0.107,
    radius: 0.532,
    semiMajorAxis: 1.524,
    period: 1.881,
    velocity: 24.07,
    moons: 2,
    temp: '-62°C',
    type: 'Terrestrial'
  },
  {
    name: 'Jupiter',
    color: '#f59e0b',
    size: 0.65,
    distanceVisual: 6.0,
    distanceRealistic: 6.8,
    speed: 0.012,
    mass: 317.8,
    radius: 11.21,
    semiMajorAxis: 5.203,
    period: 11.86,
    velocity: 13.07,
    moons: 95,
    temp: '-108°C',
    type: 'Gas Giant'
  },
  {
    name: 'Saturn',
    color: '#fcd34d',
    size: 0.55,
    distanceVisual: 7.4,
    distanceRealistic: 9.0,
    speed: 0.009,
    mass: 95.2,
    radius: 9.45,
    semiMajorAxis: 9.582,
    period: 29.46,
    velocity: 9.68,
    moons: 146,
    temp: '-139°C',
    type: 'Gas Giant'
  },
  {
    name: 'Uranus',
    color: '#22d3ee',
    size: 0.40,
    distanceVisual: 8.8,
    distanceRealistic: 11.2,
    speed: 0.006,
    mass: 14.5,
    radius: 4.01,
    semiMajorAxis: 19.20,
    period: 84.01,
    velocity: 6.80,
    moons: 28,
    temp: '-197°C',
    type: 'Ice Giant'
  },
  {
    name: 'Neptune',
    color: '#6366f1',
    size: 0.38,
    distanceVisual: 10.2,
    distanceRealistic: 13.5,
    speed: 0.005,
    mass: 17.1,
    radius: 3.88,
    semiMajorAxis: 30.05,
    period: 164.8,
    velocity: 5.43,
    moons: 16,
    temp: '-201°C',
    type: 'Ice Giant'
  }
]

const textureUrls: Record<string, string> = {
  Mercury: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg',
  Venus: '',
  Earth: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
  Mars: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mars_1k_color.jpg',
  Jupiter: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/jupiter_1k_color.jpg',
  Saturn: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturn_1k_color.jpg',
  Uranus: '',
  Neptune: ''
}

// Procedural Canvas Texture Generator
function generateProceduralTexture(type: string): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const ctx = canvas.getContext('2d')!

  const lowerType = type.toLowerCase()

  if (lowerType === 'earth') {
    ctx.fillStyle = '#0f4c81'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#2d6a4f'
    for (let i = 0; i < 6; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 30 + 15, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (lowerType === 'mars') {
    ctx.fillStyle = '#b7410e'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 256, 6)
    ctx.fillRect(0, 122, 256, 6)
    ctx.fillStyle = 'rgba(74, 25, 6, 0.25)'
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 20 + 10, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (lowerType === 'jupiter') {
    for (let y = 0; y < 128; y += 4) {
      ctx.fillStyle = (y / 4) % 2 === 0 ? '#d4a373' : '#a68a64'
      ctx.fillRect(0, y, 256, 4)
    }
    ctx.fillStyle = '#9b2226' // Great Red Spot
    ctx.beginPath()
    ctx.ellipse(180, 80, 13, 8, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (lowerType === 'saturn') {
    for (let y = 0; y < 128; y += 6) {
      ctx.fillStyle = (y / 6) % 2 === 0 ? '#e6ccb2' : '#ede0d4'
      ctx.fillRect(0, y, 256, 6)
    }
  } else if (lowerType === 'venus') {
    ctx.fillStyle = '#e9c46a'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = 'rgba(231, 111, 81, 0.15)'
    for (let i = 0; i < 10; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 40 + 15, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (lowerType === 'neptune') {
    ctx.fillStyle = '#264653'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#2a9d8f'
    for (let i = 0; i < 4; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 35 + 20, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (lowerType === 'uranus') {
    ctx.fillStyle = '#a8dadc'
    ctx.fillRect(0, 0, 256, 128)
  } else {
    // Mercury / Moon
    ctx.fillStyle = '#6c757d'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = 'rgba(0,0,0,0.15)'
    for (let i = 0; i < 15; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 9 + 3, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function generateProceduralSaturnRingsSquare(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 256, 256)

  const cx = 128
  const cy = 128

  for (let r = 55; r < 122; r++) {
    let opacity = 0.55 + Math.sin(r * 0.22) * 0.35
    if (r >= 85 && r <= 91) opacity = 0.0 // Cassini Division
    if (r > 112) opacity *= (122 - r) / 10
    if (r < 62) opacity *= (r - 55) / 7

    ctx.strokeStyle = `rgba(188, 172, 137, ${opacity * 0.8})`
    ctx.lineWidth = 1.0
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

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

  drawNebula(125, 90, 130, 'rgba(124, 58, 237, 0.15)')
  drawNebula(375, 160, 160, 'rgba(79, 70, 229, 0.12)')
  drawNebula(256, 60, 90, 'rgba(236, 72, 153, 0.08)')

  // Star points removed from texture drawing to prevent blurriness; Drei Stars are used instead.

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function SpaceSkybox() {
  const skyboxTexture = useMemo(() => generateDeepSpaceNebulaTexture(), [])
  return (
    <mesh>
      <sphereGeometry args={[45, 32, 32]} />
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

function GlowingSun({ onClick }: { onClick: (e: any) => void }) {
  const coreRef = useRef<THREE.Mesh>(null)
  const coronaRef = useRef<THREE.Mesh>(null)
  const [texture, setTexture] = useState<THREE.Texture | null>(null)

  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    
    const grad = ctx.createLinearGradient(0, 0, 256, 128)
    grad.addColorStop(0, '#ffbb00')
    grad.addColorStop(0.5, '#ff4400')
    grad.addColorStop(1, '#ff7700')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 128)
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
    for (let i = 0; i < 40; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 256, Math.random() * 128, Math.random() * 6 + 2, 0, Math.PI * 2)
      ctx.fill()
    }
    
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    setTexture(tex)
  }, [])

  useFrame((state, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.05
    }
    if (coronaRef.current) {
      coronaRef.current.rotation.y -= delta * 0.03
      coronaRef.current.rotation.z += delta * 0.015
      const scale = 1.05 + Math.sin(state.clock.getElapsedTime() * 2) * 0.02
      coronaRef.current.scale.set(scale, scale, scale)
    }
    if (texture) {
      texture.offset.x += delta * 0.02
      texture.offset.y += delta * 0.01
    }
  })

  return (
    <group onClick={onClick}>
      {/* Sun Core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.9, 64, 64]} />
        <meshBasicMaterial map={texture || undefined} color="#ffaa00" />
      </mesh>
      
      {/* Sun Corona Shell */}
      <mesh ref={coronaRef}>
        <sphereGeometry args={[0.94, 32, 32]} />
        <meshBasicMaterial
          color="#ff5500"
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      
      {/* Sun Outer Glow */}
      <mesh>
        <sphereGeometry args={[1.15, 32, 32]} />
        <meshBasicMaterial
          color="#ffd66b"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

interface PlanetProps {
  p: PlanetData
  index: number
  speedMultiplier: number
  scaleMode: 'visual' | 'realistic'
  showOrbits: boolean
  onSelect: (p: PlanetData) => void
  isSelected: boolean
  positionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>
}

function Planet({
  p,
  index,
  speedMultiplier,
  scaleMode,
  showOrbits,
  onSelect,
  isSelected,
  positionsRef
}: PlanetProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const cloudsRef = useRef<THREE.Mesh>(null)
  const phaseRef = useRef(index * 1.5)

  const [texture, setTexture] = useState<THREE.Texture>(() => generateProceduralTexture(p.name))
  const [cloudsTex, setCloudsTex] = useState<THREE.Texture | null>(null)

  const ringsTexture = useMemo(() => generateProceduralSaturnRingsSquare(), [])

  useEffect(() => {
    let isMounted = true
    const loader = new THREE.TextureLoader()

    // Initialize with procedural fallback texture immediately to prevent white planet state
    const fallbackTex = generateProceduralTexture(p.name)
    setTexture(fallbackTex)

    const localUrl = `/textures/${p.name.toLowerCase()}_map.jpg`
    const remoteUrl = textureUrls[p.name]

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

    // Load main planet texture
    loadTextureWithFallback(localUrl, remoteUrl, (tex) => {
      if (isMounted) {
        fallbackTex.dispose()
        setTexture(tex)
      }
    })

    // Load Earth clouds if needed
    if (p.name === 'Earth') {
      const localClouds = '/textures/earth_clouds.png'
      const remoteClouds = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png'
      loadTextureWithFallback(localClouds, remoteClouds, (tex) => {
        if (isMounted) setCloudsTex(tex)
      })
    } else {
      setCloudsTex(null)
    }

    return () => {
      isMounted = false
    }
  }, [p.name])

  useFrame((state, delta) => {
    phaseRef.current += delta * speedMultiplier * p.speed * 0.8
    const distance = scaleMode === 'visual' ? p.distanceVisual : p.distanceRealistic
    const x = Math.cos(phaseRef.current) * distance
    const z = Math.sin(phaseRef.current) * distance

    if (meshRef.current) {
      meshRef.current.position.set(x, 0, z)
      meshRef.current.rotation.y += 0.01 * speedMultiplier

      if (positionsRef.current) {
        if (!positionsRef.current[p.name]) {
          positionsRef.current[p.name] = new THREE.Vector3()
        }
        positionsRef.current[p.name].set(x, 0, z)
      }
    }

    if (cloudsRef.current) {
      cloudsRef.current.position.set(x, 0, z)
      cloudsRef.current.rotation.y += 0.012 * speedMultiplier
    }
  })

  const distance = scaleMode === 'visual' ? p.distanceVisual : p.distanceRealistic

  return (
    <group>
      {/* Orbit path ring */}
      {showOrbits && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[distance - 0.015, distance + 0.015, 64]} />
          <meshBasicMaterial color="#7c3aed" opacity={0.15} transparent side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Planet Mesh */}
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          onSelect(p)
        }}
      >
        <sphereGeometry args={[p.size, 32, 32]} />
        <meshStandardMaterial
          map={texture || undefined}
          color={texture ? '#ffffff' : p.color}
          roughness={p.name === 'Earth' ? 0.45 : 0.75}
          metalness={p.name === 'Earth' ? 0.1 : 0.05}
        />

        {/* Saturn's Ring */}
        {p.name === 'Saturn' && (
          <mesh rotation={[-Math.PI / 2.2, 0.1, 0]} castShadow receiveShadow>
            <planeGeometry args={[p.size * 4.6, p.size * 4.6]} />
            <meshStandardMaterial
              map={ringsTexture}
              transparent
              side={THREE.DoubleSide}
              roughness={0.7}
              metalness={0.1}
            />
          </mesh>
        )}

        {/* Selection wireframe ring */}
        {isSelected && (
          <mesh>
            <sphereGeometry args={[p.size * 1.35, 16, 16]} />
            <meshBasicMaterial color="#4f46e5" wireframe transparent opacity={0.4} />
          </mesh>
        )}
      </mesh>

      {/* Earth Cloud Layer */}
      {p.name === 'Earth' && cloudsTex && (
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[p.size * 1.015, 32, 32]} />
          <meshStandardMaterial
            map={cloudsTex}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Earth atmosphere glow */}
      {p.name === 'Earth' && (
        <mesh position={meshRef.current ? meshRef.current.position : [0, 0, 0]}>
          <sphereGeometry args={[p.size * 1.04, 32, 32]} />
          <meshBasicMaterial
            color="#60a5fa"
            transparent
            opacity={0.12}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

function CameraTracker({
  selectedPlanet,
  positionsRef,
  controlsRef,
  trackMode
}: {
  selectedPlanet: string | null
  positionsRef: React.MutableRefObject<Record<string, THREE.Vector3>>
  controlsRef: React.RefObject<any>
  trackMode: boolean
}) {
  useFrame(() => {
    if (controlsRef.current) {
      if (trackMode && selectedPlanet && positionsRef.current[selectedPlanet]) {
        const targetPos = positionsRef.current[selectedPlanet]
        controlsRef.current.target.lerp(targetPos, 0.08)
        controlsRef.current.update()
      } else if (!trackMode || !selectedPlanet) {
        controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 0.08)
        controlsRef.current.update()
      }
    }
  })
  return null
}

export default function SolarSystem() {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null)
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1)
  const [scaleMode, setScaleMode] = useState<'visual' | 'realistic'>('visual')
  const [showOrbits, setShowOrbits] = useState<boolean>(true)
  const [trackMode, setTrackMode] = useState<boolean>(true)

  const positionsRef = useRef<Record<string, THREE.Vector3>>({})
  const controlsRef = useRef<any>(null)

  // Kepler calculations for selected planet
  const keplerCalculation = useMemo(() => {
    if (!selectedPlanet) return null
    const a = selectedPlanet.semiMajorAxis
    const T = selectedPlanet.period
    const a3 = Math.pow(a, 3)
    const T2 = Math.pow(T, 2)
    const ratio = T2 / a3
    return { a3, T2, ratio }
  }, [selectedPlanet])

  const toggleFullscreen = () => {
    const el = document.getElementById('solarsystem-canvas-container')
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
          <h2>🪐 Solar System Explorer</h2>
          <p>Observe planetary paths, compare sizing scales, and verify Kepler's Third Law ($T^2 / a^3 = 1$).</p>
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
            <label>Simulation Speed ({speedMultiplier === 0 ? 'Paused' : `${speedMultiplier}x`})</label>
            <input
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={speedMultiplier}
              onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
            />
          </div>

          <div className="control-group">
            <label>Scale Mode</label>
            <select value={scaleMode} onChange={(e) => setScaleMode(e.target.value as any)}>
              <option value="visual">Visual Fit (Enhanced Visibility)</option>
              <option value="realistic">Realistic Ratio (Logarithmic AU)</option>
            </select>
          </div>

          <div className="control-group" style={{ flexDirection: 'row', gap: '8px', alignItems: 'center' }}>
            <input
              type="checkbox"
              id="show-orbits-check"
              checked={showOrbits}
              onChange={(e) => setShowOrbits(e.target.checked)}
              style={{ width: 'auto', cursor: 'pointer' }}
            />
            <label htmlFor="show-orbits-check" style={{ cursor: 'pointer', margin: 0, fontSize: '0.9rem' }}>
              Show Orbit Lines
            </label>
          </div>

          {selectedPlanet && (
            <div className="control-group" style={{ flexDirection: 'row', gap: '8px', alignItems: 'center' }}>
              <input
                type="checkbox"
                id="track-planet-check"
                checked={trackMode}
                onChange={(e) => setTrackMode(e.target.checked)}
                style={{ width: 'auto', cursor: 'pointer' }}
              />
              <label htmlFor="track-planet-check" style={{ cursor: 'pointer', margin: 0, fontSize: '0.9rem' }}>
                Track Selected Planet
                {trackMode && <span className="tracking-badge">Active</span>}
              </label>
            </div>
          )}

          {/* Selected Body Information */}
          <div style={{ marginTop: '12px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#1e1b4b' }}>Audio Narration</label>
            <NarrationControls text={selectedPlanet ? `${selectedPlanet.name} is a ${selectedPlanet.type} planet. It has a mass of ${selectedPlanet.mass} Earth masses, radius of ${selectedPlanet.radius} Earth radii, and orbital distance of ${selectedPlanet.semiMajorAxis} Astronomical Units, with an orbit period of ${selectedPlanet.period} Earth years, and average temperature of ${selectedPlanet.temp}.` : "The Solar System is a gravitationally bound system consisting of the Sun and the objects that orbit it, including the eight major planets."} />
          </div>

          <div className="metrics" style={{ marginTop: '12px' }}>
            {selectedPlanet ? (
              <>
                <div style={{ display: 'block', padding: '14px', background: '#f8f6ff', borderRadius: '16px', border: '1px solid rgba(124,58,237,0.08)' }}>
                  <h4 style={{ margin: '0 0 8px 0', color: '#4f46e5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1rem' }}>
                    <span>{selectedPlanet.name}</span>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 'normal' }}>({selectedPlanet.type})</span>
                  </h4>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 8px', fontSize: '0.85rem' }}>
                    <div>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Mass</span>
                      <strong>{selectedPlanet.mass} M_Earth</strong>
                    </div>
                    <div>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Radius</span>
                      <strong>{selectedPlanet.radius} R_Earth</strong>
                    </div>
                    <div>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Orbit Distance</span>
                      <strong>{selectedPlanet.semiMajorAxis} AU</strong>
                    </div>
                    <div>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Orbit Period</span>
                      <strong>{selectedPlanet.period} Years</strong>
                    </div>
                    <div style={{ gridColumn: 'span 2' }}>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Avg Orbit Velocity</span>
                      <strong>{selectedPlanet.velocity} km/s</strong>
                    </div>
                    <div>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Moons</span>
                      <strong>{selectedPlanet.moons}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#6d5ce4', display: 'block', fontSize: '0.72rem' }}>Avg Temp</span>
                      <strong>{selectedPlanet.temp}</strong>
                    </div>
                  </div>
                </div>

                {/* Kepler Third Law Verification */}
                {keplerCalculation && (
                  <div className="kepler-box">
                    <h5>Kepler's Third Law</h5>
                    <p>Calculates Keplerian constant ratio (T² / a³):</p>
                    <div className="kepler-math">
                      <span>a³ = ({selectedPlanet.semiMajorAxis} AU)³ = {keplerCalculation.a3.toFixed(4)} AU³</span>
                      <span>T² = ({selectedPlanet.period} yr)² = {keplerCalculation.T2.toFixed(4)} yr²</span>
                      <span style={{ color: '#10b981', borderTop: '1px dashed rgba(124,58,237,0.3)', paddingTop: '4px', marginTop: '4px' }}>
                        T² / a³ = {keplerCalculation.ratio.toFixed(4)} (≈ 1.00)
                      </span>
                    </div>
                  </div>
                )}

                <button
                  className="reset-btn"
                  style={{ marginTop: '12px', padding: '8px 12px', fontSize: '0.85rem' }}
                  onClick={() => {
                    setSelectedPlanet(null)
                    setTrackMode(false)
                  }}
                >
                  Clear Selection
                </button>
              </>
            ) : (
              <div style={{ display: 'block', padding: '16px', background: '#f4efff', borderRadius: '12px', textAlign: 'center' }}>
                <span style={{ color: '#6d5ce4', fontSize: '0.85rem', fontWeight: 600 }}>No Planet Selected</span>
                <p style={{ margin: '8px 0 0 0', fontSize: '0.8rem', color: '#4b5563', lineHeight: '1.4' }}>
                  Click on any planet sphere in the 3D space to focus the camera, load metrics, and calculate orbital coefficients.
                </p>
              </div>
            )}
          </div>
        </aside>

        {/* Center Column: 3D Canvas */}
        <section className="canvas-panel" id="solarsystem-canvas-container" style={{ minHeight: '640px', background: '#020108', position: 'relative' }}>
          <Canvas
            shadows
            camera={{ position: [0, 8, 14], fov: 45 }}
            gl={{
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.25
            }}
          >
            <color attach="background" args={['#020108']} />
            <ambientLight intensity={0.25} />
            
            {/* Glowing Sun at center casting soft shadows */}
            <pointLight
              position={[0, 0, 0]}
              intensity={2.0}
              distance={40}
              decay={1.2}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-bias={-0.0005}
            />
            <directionalLight position={[0, 5, 0]} intensity={0.1} />

            {/* Glowing Custom Sun Core and Corona */}
            <GlowingSun onClick={(e) => {
              e.stopPropagation()
              setSelectedPlanet(null)
            }} />

            {/* Deep Space Background Milky Way */}
            <SpaceSkybox />
            <SharpStarfield />

            {/* Render Planets */}
            {planetDataList.map((p, i) => (
              <Planet
                key={p.name}
                p={p}
                index={i}
                speedMultiplier={speedMultiplier}
                scaleMode={scaleMode}
                showOrbits={showOrbits}
                onSelect={setSelectedPlanet}
                isSelected={selectedPlanet?.name === p.name}
                positionsRef={positionsRef}
              />
            ))}

            {/* Smooth Camera Tracker */}
            <CameraTracker
              selectedPlanet={selectedPlanet?.name || null}
              positionsRef={positionsRef}
              controlsRef={controlsRef}
              trackMode={trackMode}
            />

            <OrbitControls
              ref={controlsRef}
              enablePan={true}
              enableZoom={true}
              maxDistance={30}
              minDistance={2}
            />
          </Canvas>
        </section>

        <div className="right-column">
          <AITutor topic={selectedPlanet ? selectedPlanet.name : 'solar system'} />
        </div>
      </div>
    </div>
  )
}
