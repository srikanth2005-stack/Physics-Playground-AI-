import React, { useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Stars } from '@react-three/drei'
import * as THREE from 'three'
import AITutor from '../AITutor'
import NarrationControls from '../NarrationControls'

interface PlanetData {
  id: string
  name: string
  color: string
  gravity: string
  gravityValue: number // m/s2
  temp: string
  atmosphere: string
  moons: number
  distance: string // AU
  mass: number // relative to Earth
  radius: number // relative to Earth
  escapeVelocity: string // km/s
  facts: string
  textureUrl: string
  proceduralType: 'earth' | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'mercury' | 'venus' | 'neptune' | 'uranus'
}

const planets: PlanetData[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    color: '#a1a1aa',
    gravity: '3.70 m/s²',
    gravityValue: 3.70,
    temp: '-173°C to 427°C',
    atmosphere: 'Ultra-thin exosphere (O, Na, H)',
    moons: 0,
    distance: '0.39 AU',
    mass: 0.055,
    radius: 0.383,
    escapeVelocity: '4.25 km/s',
    facts: 'Smallest planet in the Solar System, heavily cratered, with a massive liquid iron core taking up 75% of its radius.',
    textureUrl: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg', // mercury fallback map
    proceduralType: 'mercury'
  },
  {
    id: 'venus',
    name: 'Venus',
    color: '#fbbf24',
    gravity: '8.87 m/s²',
    gravityValue: 8.87,
    temp: '462°C',
    atmosphere: 'Dense CO₂ (96.5%) & Nitrogen (3.5%)',
    moons: 0,
    distance: '0.72 AU',
    mass: 0.815,
    radius: 0.949,
    escapeVelocity: '10.36 km/s',
    facts: 'Spins backwards (retrograde) compared to other planets. Its dense greenhouse atmosphere makes it hotter than Mercury.',
    textureUrl: '',
    proceduralType: 'venus'
  },
  {
    id: 'earth',
    name: 'Earth',
    color: '#3b82f6',
    gravity: '9.81 m/s²',
    gravityValue: 9.81,
    temp: '15°C',
    atmosphere: 'Nitrogen (78%), Oxygen (21%), Argon',
    moons: 1,
    distance: '1.00 AU',
    mass: 1.000,
    radius: 1.000,
    escapeVelocity: '11.19 km/s',
    facts: 'The only known planet in the universe with abundant liquid water and complex organic life. Protected by a strong magnetosphere.',
    textureUrl: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg',
    proceduralType: 'earth'
  },
  {
    id: 'mars',
    name: 'Mars',
    color: '#ef4444',
    gravity: '3.71 m/s²',
    gravityValue: 3.71,
    temp: '-62°C',
    atmosphere: 'Thin CO₂ (95.3%) & Nitrogen (1.9%)',
    moons: 2,
    distance: '1.52 AU',
    mass: 0.107,
    radius: 0.532,
    escapeVelocity: '5.03 km/s',
    facts: 'Known as the Red Planet due to iron oxide rust. Home to Olympus Mons, the largest volcano in the Solar System.',
    textureUrl: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/mars_1k_color.jpg',
    proceduralType: 'mars'
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    color: '#f59e0b',
    gravity: '24.79 m/s²',
    gravityValue: 24.79,
    temp: '-108°C',
    atmosphere: 'Hydrogen (89.8%), Helium (10.2%)',
    moons: 95,
    distance: '5.20 AU',
    mass: 317.8,
    radius: 11.21,
    escapeVelocity: '59.54 km/s',
    facts: 'The largest gas giant, twice as massive as all other planets combined. Raging storms include the centuries-old Great Red Spot.',
    textureUrl: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/jupiter_1k_color.jpg',
    proceduralType: 'jupiter'
  },
  {
    id: 'saturn',
    name: 'Saturn',
    color: '#fcd34d',
    gravity: '10.44 m/s²',
    gravityValue: 10.44,
    temp: '-139°C',
    atmosphere: 'Hydrogen (96.3%), Helium (3.25%)',
    moons: 146,
    distance: '9.58 AU',
    mass: 95.2,
    radius: 9.45,
    escapeVelocity: '35.49 km/s',
    facts: 'A low-density gas giant surrounded by a spectacular and expansive ring system composed of water-ice particles and rocky debris.',
    textureUrl: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/saturn_1k_color.jpg',
    proceduralType: 'saturn'
  },
  {
    id: 'uranus',
    name: 'Uranus',
    color: '#22d3ee',
    gravity: '8.69 m/s²',
    gravityValue: 8.69,
    temp: '-197°C',
    atmosphere: 'Hydrogen (82.5%), Helium (15.2%), Methane',
    moons: 28,
    distance: '19.20 AU',
    mass: 14.5,
    radius: 4.01,
    escapeVelocity: '21.29 km/s',
    facts: 'An ice giant with a unique 97.8-degree axial tilt, causing it to roll on its side as it orbits the Sun. Methane gives it a cyan glow.',
    textureUrl: '',
    proceduralType: 'uranus'
  },
  {
    id: 'neptune',
    name: 'Neptune',
    color: '#6366f1',
    gravity: '11.15 m/s²',
    gravityValue: 11.15,
    temp: '-201°C',
    atmosphere: 'Hydrogen (80%), Helium (19%), Methane',
    moons: 16,
    distance: '30.05 AU',
    mass: 17.1,
    radius: 3.88,
    escapeVelocity: '23.50 km/s',
    facts: 'The windiest planet in our solar system, with wind speeds exceeding 2,100 km/h. Its deep blue atmosphere hosts dark storm spots.',
    textureUrl: '',
    proceduralType: 'neptune'
  }
]

// Procedural Canvas Texture Generator
function generateProceduralTexture(type: string): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!

  if (type === 'earth') {
    ctx.fillStyle = '#0f4c81'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#2d6a4f'
    for (let i = 0; i < 8; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 60 + 30, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (type === 'mars') {
    ctx.fillStyle = '#b7410e'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#ffffff' // polar caps
    ctx.fillRect(0, 0, 512, 12)
    ctx.fillRect(0, 244, 512, 12)
    ctx.fillStyle = 'rgba(74, 25, 6, 0.25)'
    for (let i = 0; i < 15; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 40 + 20, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (type === 'jupiter') {
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = (y / 8) % 2 === 0 ? '#d4a373' : '#a68a64'
      ctx.fillRect(0, y, 512, 8)
    }
    ctx.fillStyle = '#9b2226' // Great Red Spot
    ctx.beginPath()
    ctx.ellipse(360, 160, 26, 16, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (type === 'saturn') {
    for (let y = 0; y < 256; y += 12) {
      ctx.fillStyle = (y / 12) % 2 === 0 ? '#e6ccb2' : '#ede0d4'
      ctx.fillRect(0, y, 512, 12)
    }
  } else if (type === 'venus') {
    ctx.fillStyle = '#e9c46a'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = 'rgba(231, 111, 81, 0.15)'
    for (let i = 0; i < 20; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 80 + 30, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (type === 'neptune') {
    ctx.fillStyle = '#264653'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = '#2a9d8f'
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 70 + 40, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (type === 'uranus') {
    ctx.fillStyle = '#a8dadc'
    ctx.fillRect(0, 0, 512, 256)
  } else {
    // Mercury / Moon
    ctx.fillStyle = '#6c757d'
    ctx.fillRect(0, 0, 512, 256)
    ctx.fillStyle = 'rgba(0,0,0,0.15)'
    for (let i = 0; i < 35; i++) {
      ctx.beginPath()
      ctx.arc(Math.random() * 512, Math.random() * 256, Math.random() * 18 + 6, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

// Procedural Saturn Rings Square Texture Generator
function generateProceduralSaturnRingsSquare(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, 512, 512)

  const cx = 256
  const cy = 256

  for (let r = 110; r < 245; r++) {
    let opacity = 0.55 + Math.sin(r * 0.22) * 0.35
    if (r >= 170 && r <= 182) opacity = 0.0 // Cassini Division
    if (r > 225) opacity *= (245 - r) / 20 // fade outer
    if (r < 125) opacity *= (r - 110) / 15 // fade inner

    ctx.strokeStyle = `rgba(188, 172, 137, ${opacity * 0.8})`
    ctx.lineWidth = 1.6
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

// Procedural Deep Space Nebula Texture Generator
function generateDeepSpaceNebulaTexture(): THREE.Texture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#020108'
  ctx.fillRect(0, 0, 1024, 512)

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

  drawNebula(250, 180, 260, 'rgba(124, 58, 237, 0.15)') // deep violet
  drawNebula(750, 320, 320, 'rgba(79, 70, 229, 0.12)')  // neon indigo
  drawNebula(512, 120, 180, 'rgba(236, 72, 153, 0.08)')  // cosmic pink
  drawNebula(900, 140, 160, 'rgba(6, 182, 212, 0.06)')   // stellar cyan

  // Star points removed from texture drawing to prevent blurriness; Drei Stars are used instead.

  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
}

function SpaceSkybox() {
  const skyboxTexture = useMemo(() => generateDeepSpaceNebulaTexture(), [])
  return (
    <mesh>
      <sphereGeometry args={[70, 32, 32]} />
      <meshBasicMaterial map={skyboxTexture} side={THREE.BackSide} />
    </mesh>
  )
}

function SharpStarfield({ count = 1800 }) {
  const [positions] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 50 + Math.random() * 20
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

function RotatingPlanet({ p }: { p: PlanetData }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const cloudsRef = useRef<THREE.Mesh>(null)
  const [texture, setTexture] = useState<THREE.Texture>(() => generateProceduralTexture(p.proceduralType))
  const [normalTex, setNormalTex] = useState<THREE.Texture | null>(null)
  const [specularTex, setSpecularTex] = useState<THREE.Texture | null>(null)
  const [cloudsTex, setCloudsTex] = useState<THREE.Texture | null>(null)

  // Saturn rings texture
  const ringsTexture = useMemo(() => generateProceduralSaturnRingsSquare(), [])

  useEffect(() => {
    let isMounted = true
    const loader = new THREE.TextureLoader()

    // Initialize with procedural fallback instantly to prevent white planet state
    const fallbackTex = generateProceduralTexture(p.proceduralType)
    setTexture(fallbackTex)

    const localUrl = `/textures/${p.id}_map.jpg`
    const remoteUrl = p.textureUrl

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

    // Load Earth spec / normal / clouds maps
    if (p.id === 'earth') {
      const localNormal = '/textures/earth_normal.jpg'
      const remoteNormal = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_normal_2048.jpg'
      loadTextureWithFallback(localNormal, remoteNormal, (tex) => {
        if (isMounted) setNormalTex(tex)
      })

      const localSpecular = '/textures/earth_specular.jpg'
      const remoteSpecular = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg'
      loadTextureWithFallback(localSpecular, remoteSpecular, (tex) => {
        if (isMounted) setSpecularTex(tex)
      })

      const localClouds = '/textures/earth_clouds.png'
      const remoteClouds = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png'
      loadTextureWithFallback(localClouds, remoteClouds, (tex) => {
        if (isMounted) setCloudsTex(tex)
      })
    } else {
      setNormalTex(null)
      setSpecularTex(null)
      setCloudsTex(null)
    }

    return () => {
      isMounted = false
    }
  }, [p])

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.12
    }
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.15
    }
  })

  return (
    <group>
      {/* Planetary Sphere */}
      <mesh ref={meshRef} castShadow receiveShadow>
        <sphereGeometry args={[1.5, 64, 64]} />
        <meshStandardMaterial
          map={texture || undefined}
          color={texture ? '#ffffff' : p.color}
          normalMap={normalTex || undefined}
          normalScale={normalTex ? new THREE.Vector2(0.85, 0.85) : undefined}
          roughnessMap={specularTex || undefined}
          roughness={p.id === 'earth' ? 0.45 : 0.8}
          metalness={p.id === 'earth' ? 0.1 : 0.05}
        />

        {/* Saturn's Realistic transparent rings */}
        {p.id === 'saturn' && (
          <mesh rotation={[-Math.PI / 2.2, 0.1, 0]} castShadow receiveShadow>
            <planeGeometry args={[7.2, 7.2]} />
            <meshStandardMaterial
              map={ringsTexture}
              transparent
              side={THREE.DoubleSide}
              roughness={0.7}
              metalness={0.1}
            />
          </mesh>
        )}
      </mesh>

      {/* Earth Cloud Layer */}
      {p.id === 'earth' && cloudsTex && (
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.512, 64, 64]} />
          <meshStandardMaterial
            map={cloudsTex}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Earth atmospheric scattering glow */}
      {p.id === 'earth' && (
        <mesh>
          <sphereGeometry args={[1.54, 64, 64]} />
          <meshStandardMaterial
            color="#60a5fa"
            transparent
            opacity={0.16}
            blending={THREE.AdditiveBlending}
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}

export default function PlanetExplorer() {
  const [selectedId, setSelectedId] = useState<string>('earth')
  const selected = planets.find((p) => p.id === selectedId) || planets[2] // default to Earth

  const toggleFullscreen = () => {
    const el = document.getElementById('planet-canvas-container')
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
          <h2>🌍 Planet Explorer</h2>
          <p>Examine physical compositions, atmospheric profiles, and gravitational calculations of solar system planets.</p>
        </div>
        <button className="fullscreen-action-btn" onClick={toggleFullscreen}>
          ⛶ Fullscreen
        </button>
      </header>

      <div className="simulation-shell">
        <aside className="control-panel">
          <div className="panel-header">
            <h3>Select a Planet</h3>
          </div>

          {/* Grid Selector */}
          <div className="planet-btn-grid">
            {planets.map((p) => (
              <button
                key={p.id}
                className={`planet-card-btn ${selected.id === p.id ? 'active' : ''}`}
                onClick={() => setSelectedId(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>

        {/* Planet Fact File */}
        <div className="metrics" style={{ marginTop: '12px' }}>
          <div style={{ display: 'block', padding: '14px', background: '#f8f6ff', borderRadius: '16px', border: '1px solid rgba(124,58,237,0.08)' }}>
            <h4 style={{ margin: '0 0 8px 0', color: '#4f46e5', fontSize: '1rem' }}>
              {selected.name} Fact Sheet
            </h4>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Surface Gravity</span>
                <strong>{selected.gravity}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Average Temp</span>
                <strong>{selected.temp}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Orbit Distance</span>
                <strong>{selected.distance}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4' }}>Moons</span>
                <strong>{selected.moons}</strong>
              </div>
              <div style={{ display: 'block', borderBottom: '1px solid #f3f0ff', paddingBottom: '4px' }}>
                <span style={{ color: '#6d5ce4', display: 'block', marginBottom: '2px' }}>Atmosphere</span>
                <strong>{selected.atmosphere}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Key Fun Fact */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '10px' }}>
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#1e1b4b' }}>Audio Narration</label>
          <NarrationControls text={`${selected.name} has a surface gravity of ${selected.gravity}, average temperature of ${selected.temp}, and orbit distance of ${selected.distance}. ${selected.facts}`} />
          
          <label style={{ fontSize: '0.85rem', fontWeight: 'bold', color: '#1e1b4b', marginTop: '8px' }}>Key Characteristics</label>
          <p className="planet-fact-text">{selected.facts}</p>
        </div>

        {/* Physics Calculation Section */}
        <div className="kepler-box" style={{ marginTop: '4px' }}>
          <h5 style={{ fontSize: '0.88rem', margin: '0 0 6px 0' }}>Surface Gravity & Escape Velocity</h5>
          <p style={{ fontSize: '0.8rem', color: '#3b3171' }}>
            Gravity is determined by g = G × Mp / Rp² and escape velocity by v_esc = sqrt(2 × G × Mp / Rp).
          </p>
          <div className="kepler-math" style={{ marginTop: '8px', fontSize: '0.82rem' }}>
            <span>Relative Mass: {selected.mass} M_Earth</span>
            <span>Relative Radius: {selected.radius} R_Earth</span>
            <span style={{ color: '#10b981', borderTop: '1px dashed rgba(124,58,237,0.3)', paddingTop: '4px', marginTop: '4px' }}>
              Calculated Gravity: {selected.gravityValue.toFixed(2)} m/s²
            </span>
            <span style={{ color: '#4f46e5' }}>
              Escape Velocity: {selected.escapeVelocity}
            </span>
          </div>
        </div>
      </aside>

        <section className="canvas-panel" id="planet-canvas-container" style={{ minHeight: '640px', background: '#020108', position: 'relative' }}>
          <Canvas
            shadows
            camera={{ position: [0, 0, 4.2], fov: 52 }}
            gl={{
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.15
            }}
          >
            <color attach="background" args={['#020108']} />
            <ambientLight intensity={0.25} />
            
            {/* Main illuminating directional sun-light with shadow capabilities */}
            <directionalLight
              position={[5, 2.5, 5]}
              intensity={1.2}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
              shadow-bias={-0.0005}
            />
            <directionalLight position={[-5, -2.5, -5]} intensity={0.2} />

            {/* Deep Space Background Milky Way */}
            <SpaceSkybox />
            <SharpStarfield />

            <RotatingPlanet p={selected} />

            <OrbitControls enablePan={true} enableZoom={true} maxDistance={7.5} minDistance={2.2} />
          </Canvas>
        </section>

        <div className="right-column">
          <AITutor topic={selected.id} />
        </div>
      </div>
    </div>
  )
}
