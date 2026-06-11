const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

const knowledgeBase = {
  friction: {
    explanation: 'Friction is a force that opposes relative motion between surfaces in contact. The formula is f = μ × N, where μ is the friction coefficient and N is the normal force.',
    responses: [
      {
        phrases: ['what is friction', 'define friction', 'explain friction'],
        answer: 'Friction is a force that opposes relative motion between surfaces in contact. It arises from microscopic irregularities and molecular bonds between the surfaces, creating resistance to motion.'
      },
      {
        keywords: ['coefficient', 'mu', 'μ'],
        answer: 'The coefficient of friction (μ) is a dimensionless value representing the ratio of friction force to normal force (f = μ × N). A higher μ means a rougher surface contact, causing greater resistance.'
      },
      {
        keywords: ['static', 'kinetic', 'sliding'],
        answer: 'Static friction resists the initiation of motion and is generally greater than kinetic friction, which acts on objects already sliding. This is because breaking the initial interlocking microscopic welds between stationary surfaces requires more force than keeping them moving.'
      },
      {
        keywords: ['normal force', 'normal', 'force'],
        answer: 'Normal force (N) is the perpendicular contact force exerted by a surface. On a horizontal flat surface, it equals the object\'s weight (N = m × g), which directly influences the friction force (f = μ × N).'
      }
    ]
  },
  gravity: {
    explanation: 'Gravity is the fundamental force of attraction between all masses. On Earth, gravitational acceleration is approximately 9.81 m/s².',
    responses: [
      {
        phrases: ['what is gravity', 'define gravity', 'explain gravity'],
        answer: 'Gravity is the force that attracts objects toward each other. According to General Relativity, gravity is the warping of spacetime caused by mass and energy, while Newton describes it as an attractive force: F = G × (M1 × M2) / r².'
      },
      {
        keywords: ['acceleration', 'gravitational acceleration', '9.81'],
        answer: 'Gravitational acceleration (g) is the acceleration of an object in free fall. On Earth, it is ~9.81 m/s². On other planets, it depends on the body\'s mass and radius: g = G × Mp / Rp².'
      },
      {
        keywords: ['free fall', 'falling', 'vacuum'],
        answer: 'Free fall is motion under the sole influence of gravity. In a vacuum, all objects accelerate at the exact same rate (g) regardless of their mass, as demonstrated by Galileo and Apollo 15\'s hammer-feather drop on the Moon.'
      },
      {
        keywords: ['orbit', 'orbital', 'centripetal'],
        answer: 'An orbit is a continuous state of free fall. A satellite moving forward with a high horizontal speed falls around the curve of the body, where gravity acts as the centripetal force holding it in place.'
      }
    ]
  },
  solar: {
    explanation: 'The Solar System consists of the Sun and the gravitationally bound celestial bodies that orbit it, including the eight planets and their moons.',
    responses: [
      {
        phrases: ['what is the solar system', 'define solar system', 'explain solar system', 'describe the solar system'],
        answer: 'The Solar System comprises the Sun (a G-type star) and everything orbiting it: 8 planets, dwarf planets like Pluto, asteroid belts, and comets, all bound by the Sun\'s massive gravity.'
      },
      {
        phrases: ['kepler\'s third law', 'kepler\'s 3rd', 'third law'],
        answer: 'Kepler\'s Third Law states that the square of a planet\'s orbital period (T²) is directly proportional to the cube of its semi-major axis (a³). For orbits around the Sun, T² / a³ ≈ 1.00 yr²/AU³.'
      },
      {
        keywords: ['eccentricity', 'ellipse', 'elliptical'],
        answer: 'Kepler\'s First Law proved planetary orbits are ellipses with the Sun at one focus. Eccentricity (e) measures how squashed the orbit is; e = 0 is a perfect circle, while values near 1 are highly elliptical.'
      },
      {
        keywords: ['speed', 'velocity', 'kepler\'s second'],
        answer: 'Kepler\'s Second Law dictates that a planet sweeps out equal areas in equal times. Consequently, planets travel fastest at perihelion (closest to the Sun) and slowest at aphelion (farthest from the Sun).'
      }
    ]
  },
  planets: {
    explanation: 'Planets are massive celestial bodies orbiting a star that are spherical due to gravity and have cleared their orbital neighborhoods.',
    responses: [
      {
        phrases: ['what is a planet', 'define planet', 'explain planets'],
        answer: 'A planet is a body that: (1) orbits a star, (2) is spherical due to its own gravity (hydrostatic equilibrium), and (3) has cleared its orbital path of other debris.'
      },
      {
        phrases: ['compare planets', 'terrestrial', 'gas giants', 'difference'],
        answer: 'Planets are split into rocky Terrestrials (Mercury, Venus, Earth, Mars) which are dense, rocky, and small, and Jovian Gas/Ice Giants (Jupiter, Saturn, Uranus, Neptune) which are large, low density, and possess thick atmospheres.'
      },
      {
        keywords: ['atmosphere', 'greenhouse', 'carbon dioxide'],
        answer: 'Atmospheres range from non-existent (Mercury) to dense runaway greenhouse structures (Venus, 96% CO2, trapping heat up to 462°C), moderate compositions (Earth\'s nitrogen/oxygen), and massive hydrogen/helium envelopes (Jupiter).'
      }
    ]
  },
  stars: {
    explanation: 'Stars are stellar engines of plasma powered by core nuclear fusion. They are classified from O (hottest, blue) to M (coolest, red).',
    responses: [
      {
        phrases: ['what is a star', 'define star', 'explain stars', 'stellar classification'],
        answer: 'Stars are spheres of plasma held by gravity and powered by nuclear fusion. They are classified by spectral type (O, B, A, F, G, K, M), where hot O stars are blue (>30,000K) and cool M stars are red (~3,000K).'
      },
      {
        keywords: ['lifespan', 'mass', 'burn'],
        answer: 'A star\'s lifespan is inversely proportional to its mass (τ ∝ M^-2.5). Even though massive stars have more hydrogen fuel, they burn it exponentially faster due to extreme core pressure, dying in millions of years compared to red dwarfs living trillions of years.'
      },
      {
        keywords: ['fusion', 'nuclear', 'p-p', 'cno'],
        answer: 'Main-sequence stars fuse hydrogen into helium. Low-mass stars like our Sun use the Proton-Proton chain, while hotter cores in massive stars (above 1.3 solar masses) fuse fuel via the carbon-catalyzed CNO cycle.'
      },
      {
        keywords: ['pulsar', 'neutron star', 'jets'],
        answer: 'A neutron star is an ultra-dense supernova remnant supported by neutron degeneracy pressure. Pulsars are magnetized rotating neutron stars emitting beams of electromagnetic radiation from their poles that sweep across our line of sight like a lighthouse.'
      }
    ]
  },
  blackholes: {
    explanation: 'Black holes are regions where gravity is so strong that nothing, not even light, can escape. Their boundary is the event horizon.',
    responses: [
      {
        phrases: ['what is a black hole', 'define black hole', 'explain black holes', 'singularity'],
        answer: 'A black hole is a region of spacetime with gravity so strong that not even light can escape. At the center lies the Singularity, a point of infinite density where classical physics breaks down.'
      },
      {
        phrases: ['event horizon', 'schwarzschild radius', 'schwarzschild'],
        answer: 'The Event Horizon is the boundary of no return. Its radius is the Schwarzschild Radius: Rs = 2GM / c² (approx 2.95 km per solar mass). Inside this radius, the escape velocity exceeds the speed of light.'
      },
      {
        keywords: ['lensing', 'light', 'geodesic'],
        answer: 'Gravitational Lensing occurs because a black hole\'s massive gravity bends the paths of light rays (geodesics) around it. This creates distorted double images, Einstein rings, or captures light rays into a photon sphere at 1.5Rs.'
      },
      {
        keywords: ['time dilation', 'dilation', 'probe', 'clock'],
        answer: 'Due to General Relativity, gravity slows time. A clock near a black hole ticks slower relative to a far observer: t\' = t × sqrt(1 - Rs/r). At the event horizon (r = Rs), time dilation becomes infinite; to an outside observer, a falling probe appears to freeze at the horizon, redshifting into invisibility.'
      }
    ]
  },
  satellites: {
    explanation: 'Satellites are objects that orbit a planet. Artificial satellites operate in circular or elliptical trajectories to support communications, GPS, weather, and science.',
    responses: [
      {
        phrases: ['what is a satellite', 'define satellite', 'explain satellites'],
        answer: 'A satellite is any body orbiting a planet. Artificial satellites are launched into specific orbits, balancing horizontal velocity with Earth\'s gravitational pull.'
      },
      {
        phrases: ['geostationary orbit', 'geo', 'geostationary'],
        answer: 'A Geostationary Orbit (GEO) is located at an altitude of exactly 35,786 km. At this altitude, the satellite\'s orbital period is exactly 24 hours, matching Earth\'s rotation, which keeps the satellite parked over a fixed spot on the equator.'
      },
      {
        keywords: ['iss', 'low earth orbit', 'leo'],
        answer: 'Low Earth Orbit (LEO) ranges from 160 to 2,000 km. The ISS orbits in LEO at ~400 km, flying at a speed of ~7.66 km/s and completing a full orbit every 92 minutes.'
      },
      {
        keywords: ['escape velocity', 'escape', 'trajectory'],
        answer: 'Escape velocity is the minimum speed required to break free from a body\'s gravitational influence without further propulsion: v_esc = sqrt(2GM / r). For Earth, it is 11.2 km/s. If a launch speed v < v_orbit, the path is sub-orbital; if v_orbit < v < v_esc, it is elliptical; if v >= v_esc, it is hyperbolic.'
      }
    ]
  },
  mercury: {
    explanation: 'Mercury is the closest planet to the Sun. It has a gravity of 3.7 m/s², no atmosphere, and no moons. Surface temperatures range from -173°C to 427°C.',
    responses: [
      {
        phrases: ['what is mercury', 'mercury facts'],
        answer: 'Mercury is the smallest planet in our Solar System and closest to the Sun. It has a massive metallic iron core and is heavily cratered.'
      }
    ]
  },
  venus: {
    explanation: 'Venus is the second planet from the Sun. It has a surface gravity of 8.87 m/s², no moons, and a crushing carbon dioxide atmosphere with runaway greenhouse temperatures of 462°C.',
    responses: [
      {
        phrases: ['what is venus', 'venus facts'],
        answer: 'Venus spins slowly backwards (retrograde) and is covered in reflective sulfuric acid clouds, making it the brightest object in our night sky besides the Moon.'
      }
    ]
  },
  earth: {
    explanation: 'Earth is the third planet from the Sun and the only known body to harbor life. It features a surface gravity of 9.81 m/s², 1 moon, and abundant liquid surface water.',
    responses: [
      {
        phrases: ['what is earth', 'earth facts', 'explain earth'],
        answer: 'Earth has a nitrogen-oxygen atmosphere, liquid water oceans, and a strong magnetic field generated by its convective molten core.'
      }
    ]
  },
  mars: {
    explanation: 'Mars is the fourth planet from the Sun. It has a gravity of 3.71 m/s², 2 moons (Phobos and Deimos), and a very thin CO2 atmosphere. It is known as the Red Planet.',
    responses: [
      {
        phrases: ['what is mars', 'mars facts', 'explain mars'],
        answer: 'Mars has iron oxide (rust) on its surface, giving it a reddish hue. It hosts Olympus Mons, the largest volcano in the Solar System, and evidence of past liquid water.'
      }
    ]
  },
  jupiter: {
    explanation: 'Jupiter is the largest planet in our Solar System. It has a gravity of 24.79 m/s², 95 moons, and a thick hydrogen-helium atmosphere with a famous storm called the Great Red Spot.',
    responses: [
      {
        phrases: ['what is jupiter', 'jupiter facts', 'explain jupiter'],
        answer: 'Jupiter is a gas giant with massive gravity, generating its magnetic field from metallic hydrogen. It is twice as massive as all other planets combined.'
      }
    ]
  },
  saturn: {
    explanation: 'Saturn is the second largest planet, renowned for its spectacular ring system. It has a gravity of 10.44 m/s² and 146 moons.',
    responses: [
      {
        phrases: ['what is saturn', 'saturn facts', 'explain saturn'],
        answer: 'Saturn has rings made of ice chunks and rock dust. It has a low density such that it would float on water if a large enough body of water existed.'
      }
    ]
  },
  uranus: {
    explanation: 'Uranus is an ice giant with a surface gravity of 8.69 m/s² and 28 moons. It is unique for its extreme 98-degree axial tilt, causing it to roll on its side.',
    responses: [
      {
        phrases: ['what is uranus', 'uranus facts', 'explain uranus'],
        answer: 'Uranus is a pale blue-green color due to methane gas absorbing red light. It orbits the Sun rolled over on its side.'
      }
    ]
  },
  neptune: {
    explanation: 'Neptune is the eighth and farthest planet from the Sun. It is an ice giant with a gravity of 11.15 m/s², 16 moons, and supersonic winds up to 2,100 km/h.',
    responses: [
      {
        phrases: ['what is neptune', 'neptune facts', 'explain neptune'],
        answer: 'Neptune is a dark blue ice giant with a structure similar to Uranus. It features extreme storm systems, including the historical Great Dark Spot.'
      }
    ]
  },
  red_dwarf: {
    explanation: 'Red Dwarfs are small, cool, main-sequence stars (spectral type M). They have temperatures of ~3,000 K, low mass (0.08 to 0.6 solar masses), and lifetimes of trillions of years because they fuse hydrogen extremely slowly.',
    responses: [
      { phrases: ['what is a red dwarf', 'red dwarf facts'], answer: 'Red dwarfs are the most common star type in the Milky Way. Proxima Centauri, our closest stellar neighbor, is a red dwarf.' }
    ]
  },
  yellow_dwarf: {
    explanation: 'Yellow Dwarfs (spectral type G) are medium-sized main-sequence stars, like our Sun. They have temperatures around 5,200 to 6,000 K, fuse hydrogen into helium in their cores, and live for about 10 billion years.',
    responses: [
      { phrases: ['what is a yellow dwarf', 'sun facts', 'tell me about the sun'], answer: 'Our Sun is a yellow dwarf star. It is currently in a stable middle-age phase, fusing about 600 million tons of hydrogen into helium every second.' }
    ]
  },
  red_giant: {
    explanation: 'Red Giants are late-stage evolved stars. When a star runs out of core hydrogen, its core contracts and heats up, causing the outer layers to expand massively (to 100x original size) and cool, turning orange-red (~3,500 K).',
    responses: [
      { phrases: ['what is a red giant', 'red giant facts'], answer: 'In about 5 billion years, our Sun will expand into a red giant, swallowing Mercury, Venus, and likely Earth, before shedding its layers as a planetary nebula.' }
    ]
  },
  blue_giant: {
    explanation: 'Blue Giants are hot, massive stars (spectral type O or B). They have temperatures of 10,000 to 30,000 K, massive luminosities (up to 20,000x Sun), and very short lifespans (tens of millions of years) because they burn fuel quickly.',
    responses: [
      { phrases: ['what is a blue giant', 'blue giant facts'], answer: 'Blue giants are extremely bright and energetic. Due to their high mass, they burn through hydrogen fuel at a voracious rate and end their lives in supernovas.' }
    ]
  },
  supergiant: {
    explanation: 'Supergiants (like Betelgeuse or Rigel) are the most massive and luminous stars, with sizes up to 1,000 times that of the Sun. They quickly fuse elements from helium to iron in concentric shells before collapsing into supernovas.',
    responses: [
      { phrases: ['what is a supergiant', 'supergiant facts'], answer: 'Supergiants are late-stage massive stars. They are so large that if placed at the center of our Solar System, they would expand past the orbit of Jupiter.' }
    ]
  },
  neutron_star: {
    explanation: 'A Neutron Star is the ultra-dense remnant left after a massive star supernova. Supported by neutron degeneracy pressure, it pack 1.4 solar masses into a sphere only 12 km in radius, spinning at extreme speeds.',
    responses: [
      { phrases: ['what is a neutron star', 'neutron star facts', 'pulsar'], answer: 'Neutron stars possess intense magnetic fields and rotate rapidly. If their magnetic poles emit beams of radiation that sweep across Earth, they are detected as pulsars.' }
    ]
  }
}

const topicMap = {
  'solar system': 'solar',
  solar: 'solar',
  planet: 'planets',
  planets: 'planets',
  star: 'stars',
  stars: 'stars',
  'black hole': 'blackholes',
  'black holes': 'blackholes',
  blackhole: 'blackholes',
  blackholes: 'blackholes',
  satellite: 'satellites',
  satellites: 'satellites',
  friction: 'friction',
  gravity: 'gravity',
  mercury: 'mercury',
  venus: 'venus',
  earth: 'earth',
  mars: 'mars',
  jupiter: 'jupiter',
  saturn: 'saturn',
  uranus: 'uranus',
  neptune: 'neptune',
  red_dwarf: 'red_dwarf',
  yellow_dwarf: 'yellow_dwarf',
  red_giant: 'red_giant',
  blue_giant: 'blue_giant',
  supergiant: 'supergiant',
  neutron_star: 'neutron_star'
}

function normalizeText(text) {
  return String(text).toLowerCase().trim().replace(/[?!.,]/g, '')
}

function matchesPhrase(normalized, phrase) {
  return normalized.includes(phrase)
}

function generateTopicReply(topicKey, message) {
  const normalized = normalizeText(message)
  const mappedTopic = topicMap[topicKey] || topicMap[normalizeText(topicKey)]
  
  // 1. Search for matches in the active topic's responses first
  const activeTopicData = knowledgeBase[mappedTopic]
  if (activeTopicData && activeTopicData.responses) {
    for (const response of activeTopicData.responses) {
      if (response.phrases && response.phrases.some((phrase) => matchesPhrase(normalized, phrase))) {
        return response.answer
      }
      if (response.keywords && response.keywords.some((keyword) => normalized.includes(keyword))) {
        return response.answer
      }
      if (response.allKeywords && response.allKeywords.every((keyword) => normalized.includes(keyword))) {
        return response.answer
      }
    }
  }

  // 2. If no match in active topic, search other topics' responses
  for (const [key, topicData] of Object.entries(knowledgeBase)) {
    if (key === mappedTopic) continue
    if (topicData.responses) {
      for (const response of topicData.responses) {
        if (response.phrases && response.phrases.some((phrase) => matchesPhrase(normalized, phrase))) {
          return response.answer
        }
        if (response.keywords && response.keywords.some((keyword) => normalized.includes(keyword))) {
          return response.answer
        }
        if (response.allKeywords && response.allKeywords.every((keyword) => normalized.includes(keyword))) {
          return response.answer
        }
      }
    }
  }

  // 3. Fallback to active topic explanation if available
  if (activeTopicData) {
    return activeTopicData.explanation
  }

  return 'I am still learning that topic. Please ask about Physics concepts available in the application.'
}

function generateDynamicQuiz(topic, difficulty) {
  const normalizedTopic = topicMap[topic] || topic.toLowerCase()
  const questionsList = []

  // Random number helper
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
  const randChoice = (arr) => arr[Math.floor(Math.random() * arr.length)]

  // Generate Friction Questions
  if (normalizedTopic === 'friction') {
    // Question 1: Numeric Applied Force
    const mass = randInt(3, 12)
    const mu = randChoice([0.2, 0.3, 0.4, 0.5])
    const normalForce = mass * 9.81
    const frictionForce = mu * normalForce
    const correctVal = parseFloat(frictionForce.toFixed(2))
    const distractors = [
      parseFloat((correctVal * 1.5).toFixed(2)),
      parseFloat((correctVal * 0.6).toFixed(2)),
      parseFloat((correctVal + mass).toFixed(2))
    ]
    const choices = [correctVal, ...distractors].sort((a, b) => a - b).map(v => `${v} N`)
    const answerIndex = choices.indexOf(`${correctVal} N`)

    questionsList.push({
      id: 'friction-dyn-1',
      question: `A crate of mass ${mass} kg is resting on a horizontal floor where the static friction coefficient is μ = ${mu}. What is the minimum horizontal force required to start sliding the crate? (Take g = 9.81 m/s²)`,
      choices,
      answerIndex,
      explanation: `Static friction resists the initiation of motion and is calculated as fs = μ × N, where the normal force N = mass × g. Therefore, fs = ${mu} × (${mass} kg × 9.81 m/s²) = ${correctVal} N.`,
      relatedConcept: 'Static Friction & Normal Force'
    })

    // Question 2: True/False Area
    questionsList.push({
      id: 'friction-dyn-2',
      question: 'True or False: The maximum frictional force between two solid dry surfaces depends directly on the total contact area of the surfaces.',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'Friction is independent of the apparent contact area. It depends only on the normal force holding the surfaces together and the roughness coefficient (μ) of the material surfaces.',
      relatedConcept: 'Amontons\' Laws of Friction'
    })

    // Question 3: Conceptual applied force
    questionsList.push({
      id: 'friction-dyn-3',
      question: 'A heavy box is pushed with a force of 15 N on concrete, but it remains completely at rest. What is the magnitude of the static friction force acting on it?',
      choices: ['0 N', '15 N', 'Greater than 15 N', 'Determined only by weight'],
      answerIndex: 1,
      explanation: 'Since the box remains at rest, the net horizontal force must be zero. Therefore, the static friction force must exactly balance the applied force, equaling 15 N.',
      relatedConcept: 'Static Equilibrium & Applied Force'
    })

    // Question 4: Normal Force Doubling
    questionsList.push({
      id: 'friction-dyn-4',
      question: 'If you double the mass of an object sliding on a horizontal track, what happens to the magnitude of the kinetic friction force?',
      choices: ['It is cut in half', 'It stays the same', 'It doubles', 'It quadruples'],
      answerIndex: 2,
      explanation: 'Friction force is directly proportional to normal force (fk = μ × N). Since normal force on a horizontal surface is mass × g, doubling the mass doubles the normal force, which directly doubles the friction force.',
      relatedConcept: 'Normal Force Dependency'
    })

    // Question 5: Static vs Kinetic
    questionsList.push({
      id: 'friction-dyn-5',
      question: 'Which of the following statements is generally true regarding static and kinetic friction coefficients?',
      choices: ['μ_static is greater than μ_kinetic', 'μ_static is less than μ_kinetic', 'Both coefficients are always equal', 'Kinetic friction is independent of μ'],
      answerIndex: 0,
      explanation: 'The coefficient of static friction is almost always greater than the coefficient of kinetic friction. It requires more force to break the microscopic interlocking bonds when an object is at rest than to keep it sliding.',
      relatedConcept: 'Static vs Kinetic Thresholds'
    })
  }

  // Generate Gravity Questions
  else if (normalizedTopic === 'gravity') {
    // Question 1: Mars drop time
    const height = randChoice([15, 25, 45, 60])
    const marsG = 3.71
    const time = Math.sqrt((2 * height) / marsG)
    const correctVal = parseFloat(time.toFixed(2))
    const choices = [
      `${correctVal} seconds`,
      `${parseFloat((correctVal * 1.5).toFixed(2))} seconds`,
      `${parseFloat((correctVal * 0.7).toFixed(2))} seconds`,
      `${parseFloat((correctVal + 1.2).toFixed(2))} seconds`
    ].sort()
    const answerIndex = choices.indexOf(`${correctVal} seconds`)

    questionsList.push({
      id: 'gravity-dyn-1',
      question: `An astronaut on Mars (g = 3.71 m/s²) drops a hammer from the edge of a cliff at a height of ${height} meters. Ignoring atmospheric drag, how long does it take to hit the ground?`,
      choices,
      answerIndex,
      explanation: `From kinematic equations, free fall displacement is d = 0.5 × g × t². Solving for time: t = sqrt(2d / g). Here, t = sqrt(2 × ${height} m / 3.71 m/s²) = ${correctVal} seconds.`,
      relatedConcept: 'Free Fall Kinematics'
    })

    // Question 2: True/False Mass acceleration
    questionsList.push({
      id: 'gravity-dyn-2',
      question: 'True or False: In a perfect vacuum chamber on Earth, a 5 kg bowling ball will hit the chamber floor faster than a 1 gram goose feather dropped simultaneously.',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'According to Galileo\'s law of falling bodies and the equivalence principle, gravity accelerates all masses at the exact same rate in a vacuum. Air resistance is the only force that slows the feather in atmosphere.',
      relatedConcept: 'Equivalence Principle'
    })

    // Question 3: Weight on Moon
    questionsList.push({
      id: 'gravity-dyn-3',
      question: 'If an astronaut weighs 600 N on Earth, what will be their approximate mass on the Moon, where gravity is 1/6th of Earth\'s? (Take Earth\'s g ≈ 10 m/s²)',
      choices: ['10 kg', '60 kg', '100 N', '360 kg'],
      answerIndex: 1,
      explanation: 'Mass is a fundamental property indicating the quantity of matter and does not change with location. The astronaut\'s mass is weight / g = 600 N / 10 m/s² = 60 kg, which remains 60 kg on the Moon, though weight drops to 100 N.',
      relatedConcept: 'Mass vs Weight'
    })

    // Question 4: Orbit Altitude Gravity strength
    questionsList.push({
      id: 'gravity-dyn-4',
      question: 'According to Newton\'s Law of Universal Gravitation, if the distance between two spherical masses is doubled, what happens to the gravitational force between them?',
      choices: ['It doubles', 'It is cut in half', 'It is cut to one-fourth', 'It quadruples'],
      answerIndex: 2,
      explanation: 'Gravity follows the inverse-square law: F = G × (M1 × M2) / r². Since distance (r) is squared in the denominator, doubling the distance reduces the force by a factor of 2² = 4.',
      relatedConcept: 'Inverse-Square Law'
    })

    // Question 5: Galileo speed
    questionsList.push({
      id: 'gravity-dyn-5',
      question: 'An object is dropped from rest on Earth (g = 9.81 m/s²). What is its velocity after falling for exactly 3 seconds in free fall (ignoring air drag)?',
      choices: ['9.81 m/s', '19.62 m/s', '29.43 m/s', '44.15 m/s'],
      answerIndex: 2,
      explanation: 'Velocity in free fall is computed as v = g × t. Here, v = 9.81 m/s² × 3 s = 29.43 m/s.',
      relatedConcept: 'Free Fall Velocity'
    })
  }

  // Generate Solar System Questions
  else if (normalizedTopic === 'solar') {
    // Question 1: Kepler's 3rd Law
    const au = randChoice([4, 9, 16])
    const period = Math.pow(au, 1.5)
    const correctVal = Math.round(period)
    const choices = [
      `${correctVal} Earth Years`,
      `${correctVal * 2} Earth Years`,
      `${Math.round(correctVal * 0.5)} Earth Years`,
      `${correctVal + 10} Earth Years`
    ].sort((a,b) => parseInt(a) - parseInt(b))
    const answerIndex = choices.indexOf(`${correctVal} Earth Years`)

    questionsList.push({
      id: 'solar-dyn-1',
      question: `A hypothetical dwarf planet is discovered orbiting the Sun at an average semi-major axis distance of ${au} AU. What is its orbital period in Earth years?`,
      choices,
      answerIndex,
      explanation: `By Kepler's Third Law, T² = a³ when period T is in years and distance a is in Astronomical Units (AU). Solving for T: T = a^(1.5). Thus, T = sqrt(${au}³) = ${correctVal} years.`,
      relatedConcept: 'Kepler\'s Third Law'
    })

    // Question 2: True/False Kepler 2nd
    questionsList.push({
      id: 'solar-dyn-2',
      question: 'True or False: A planet moving in an elliptical orbit travels at its fastest speed when it is at aphelion (farthest from the Sun).',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'By Kepler\'s Second Law (conservation of angular momentum), a planet sweeps equal areas in equal times. It moves fastest when closest to the Sun (perihelion) and slowest when farthest (aphelion).',
      relatedConcept: 'Kepler\'s Second Law'
    })

    // Question 3: Asteroid Belt Location
    questionsList.push({
      id: 'solar-dyn-3',
      question: 'Which planetary orbits border the Asteroid Belt, containing millions of minor rocky bodies?',
      choices: ['Earth and Mars', 'Mars and Jupiter', 'Jupiter and Saturn', 'Venus and Earth'],
      answerIndex: 1,
      explanation: 'The Main Asteroid Belt is situated in the vast gap between the orbits of the inner rocky planet Mars and the outer gas giant Jupiter.',
      relatedConcept: 'Solar System Layout'
    })

    // Question 4: Ring system
    questionsList.push({
      id: 'solar-dyn-4',
      question: 'Which of the outer gas giants is renowned for possessing the most complex, expansive, and visually prominent ring system?',
      choices: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
      answerIndex: 1,
      explanation: 'While all gas giants possess faint rings, Saturn is famous for its bright, massive, and intricate rings made primarily of reflective water-ice and rocky dust particles.',
      relatedConcept: 'Planetary Rings'
    })

    // Question 5: Kepler 1st Law shape
    questionsList.push({
      id: 'solar-dyn-5',
      question: 'Kepler\'s First Law states that all planets orbit the Sun in orbits of what shape, with the Sun situated at one of the foci?',
      choices: ['Perfect Circles', 'Ellipses', 'Parabolas', 'Hyperbolas'],
      answerIndex: 1,
      explanation: 'Kepler\'s First Law proved that planetary orbits are not perfect circles, but ellipses, with the Sun occupying one of the two mathematical focal points.',
      relatedConcept: 'Kepler\'s First Law'
    })
  }

  // Generate Planet Explorer Questions
  else if (normalizedTopic === 'planets') {
    // Question 1: Jupiter relative gravity
    const relMass = 320
    const relRadius = 11
    const relGrav = relMass / (relRadius * relRadius)
    const correctVal = parseFloat(relGrav.toFixed(2))
    const choices = [
      `${correctVal} g`,
      `${parseFloat((correctVal * 1.5).toFixed(2))} g`,
      `${parseFloat((correctVal * 0.4).toFixed(2))} g`,
      '1.00 g'
    ].sort()
    const answerIndex = choices.indexOf(`${correctVal} g`)

    questionsList.push({
      id: 'planets-dyn-1',
      question: `If a planet has approximately ${relMass} times Earth's mass and ${relRadius} times Earth's radius, what is its surface gravity relative to Earth's gravity (1.00 g)?`,
      choices,
      answerIndex,
      explanation: `Surface gravity is proportional to mass and inversely proportional to radius squared (g ∝ M / R²). Relative gravity = ${relMass} / (${relRadius}²) ≈ ${correctVal} times Earth's gravity.`,
      relatedConcept: 'Planetary Surface Gravity'
    })

    // Question 2: True/False Moons
    questionsList.push({
      id: 'planets-dyn-2',
      question: 'True or False: Every planet in the Solar System possesses at least one natural satellite (moon).',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'Mercury and Venus do not have any moons. Earth has 1, Mars has 2, and the outer gas giants have dozens of moons.',
      relatedConcept: 'Natural Satellites'
    })

    // Question 3: Red planet
    questionsList.push({
      id: 'planets-dyn-3',
      question: 'Which planet is known as the "Red Planet" due to iron oxide rust covering its dust-covered desert surface?',
      choices: ['Mercury', 'Venus', 'Mars', 'Jupiter'],
      answerIndex: 2,
      explanation: 'Mars is covered in iron oxide (rust) minerals, which reflect red light and give the planet its characteristic orange-red appearance.',
      relatedConcept: 'Mars Characteristics'
    })

    // Question 4: Greenhouse gas Venus
    questionsList.push({
      id: 'planets-dyn-4',
      question: 'Why is Venus hotter than Mercury, despite being nearly twice as far from the Sun?',
      choices: ['It has massive active volcanoes', 'A runaway greenhouse effect from dense CO₂', 'Its core generates heat', 'Frictional heat from solar wind'],
      answerIndex: 1,
      explanation: 'Venus is wrapped in a dense carbon dioxide atmosphere that traps solar radiation in a runaway greenhouse loop, maintaining surface temperatures at a melting 462°C.',
      relatedConcept: 'Atmospheric Greenhouse Effect'
    })

    // Question 5: Gas giant composition
    questionsList.push({
      id: 'planets-dyn-5',
      question: 'What are the two primary chemical elements that constitute the massive atmospheres of Jupiter and Saturn?',
      choices: ['Nitrogen and Oxygen', 'Carbon Dioxide and Methane', 'Hydrogen and Helium', 'Argon and Neon'],
      answerIndex: 2,
      explanation: 'Jupiter and Saturn are gas giants composed primarily of hydrogen (approx 90%) and helium (approx 10%), resembling the primordial nebula that formed the Sun.',
      relatedConcept: 'Gas Giant Compositions'
    })
  }

  // Generate Star Explorer Questions
  else if (normalizedTopic === 'stars') {
    // Question 1: Luminosity
    const m = randChoice([2, 3])
    const lum = Math.pow(m, 3.5)
    const correctVal = parseFloat(lum.toFixed(1))
    const choices = [
      `${correctVal} L_Sun`,
      `${parseFloat((correctVal * 1.8).toFixed(1))} L_Sun`,
      `${parseFloat((correctVal * 0.4).toFixed(1))} L_Sun`,
      '1.0 L_Sun'
    ].sort((a,b) => parseFloat(a) - parseFloat(b))
    const answerIndex = choices.indexOf(`${correctVal} L_Sun`)

    questionsList.push({
      id: 'stars-dyn-1',
      question: `Using the mass-luminosity relation for main-sequence stars (L ∝ M³.⁵), what is the approximate luminosity of a star with ${m} solar masses?`,
      choices,
      answerIndex,
      explanation: `Luminosity scales with mass to the power of 3.5. For a star of ${m} M_Sun: L = ${m}^(3.5) ≈ ${correctVal} L_Sun.`,
      relatedConcept: 'Mass-Luminosity Relation'
    })

    // Question 2: True/False Star Color
    questionsList.push({
      id: 'stars-dyn-2',
      question: 'True or False: According to Wien\'s displacement law, red stars are much hotter than blue stars.',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'Wien\'s Law dictates that higher temperatures correspond to shorter wavelengths (blue). Blue stars are hot (10,000K-35,000K), while red stars are cooler (2,500K-3,500K).',
      relatedConcept: 'Blackbody Radiative Colors'
    })

    // Question 3: Neutron star support
    questionsList.push({
      id: 'stars-dyn-3',
      question: 'What quantum mechanical pressure supports a Neutron Star against gravitational collapse into a black hole?',
      choices: ['Electron Degeneracy Pressure', 'Neutron Degeneracy Pressure', 'Gas Thermal Pressure', 'Radiation Pressure'],
      answerIndex: 1,
      explanation: 'Neutron stars are so dense that protons and electrons fuse into neutrons. Gravitational collapse is halted by neutron degeneracy pressure arising from the Pauli Exclusion Principle.',
      relatedConcept: 'Stellar Degeneracy'
    })

    // Question 4: Sun Classification
    questionsList.push({
      id: 'stars-dyn-4',
      question: 'What spectral type classification is our Sun assigned to under the Yerkes stellar system?',
      choices: ['O-type Blue Giant', 'G-type Yellow Dwarf', 'M-type Red Dwarf', 'A-type White Dwarf'],
      answerIndex: 1,
      explanation: 'Our Sun is classified as a G2V star, commonly called a G-type Yellow Dwarf, which fuses hydrogen into helium in its core.',
      relatedConcept: 'Stellar Classification'
    })

    // Question 5: Fusion core
    questionsList.push({
      id: 'stars-dyn-5',
      question: 'Which nuclear fusion pathway dominates in stars heavier than 1.3 solar masses, utilizing carbon as a catalyst?',
      choices: ['Proton-Proton (p-p) Chain', 'CNO (Carbon-Nitrogen-Oxygen) Cycle', 'Triple-Alpha Process', 'Silicon Burning Cycle'],
      answerIndex: 1,
      explanation: 'In hotter star cores (above 1.3 M_Sun), the CNO Cycle dominates because the higher temperatures allow carbon, nitrogen, and oxygen nuclei to act as catalysts for hydrogen fusion.',
      relatedConcept: 'Core Fusion Processes'
    })
  }

  // Generate Black Hole Questions
  else if (normalizedTopic === 'blackholes') {
    // Question 1: Schwarzschild Radius
    const m = randChoice([6, 12, 20])
    const radius = m * 2.95
    const correctVal = parseFloat(radius.toFixed(1))
    const choices = [
      `${correctVal} km`,
      `${parseFloat((correctVal * 1.5).toFixed(1))} km`,
      `${parseFloat((correctVal * 0.5).toFixed(1))} km`,
      `${m} km`
    ].sort((a,b) => parseFloat(a) - parseFloat(b))
    const answerIndex = choices.indexOf(`${correctVal} km`)

    questionsList.push({
      id: 'bh-dyn-1',
      question: `Calculate the Schwarzschild Radius (event horizon) of a stellar black hole containing a mass of ${m} solar masses. (Note: Rs ≈ 2.95 km per solar mass)`,
      choices,
      answerIndex,
      explanation: `The Schwarzschild radius formula is Rs = 2GM / c² ≈ 2.95 km × (M / M_Sun). For a ${m} M_Sun black hole: Rs = 2.95 × ${m} ≈ ${correctVal} km.`,
      relatedConcept: 'Schwarzschild Event Horizon'
    })

    // Question 2: True/False Sun replacement
    questionsList.push({
      id: 'bh-dyn-2',
      question: 'True or False: If our Sun collapsed into a black hole of the exact same mass (1.0 M_Sun), Earth would be pulled into the event horizon and destroyed.',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'Gravity is determined by mass and distance. Since the mass (1.0 M_Sun) and distance (1 AU) remain the same, Earth\'s orbit would remain completely stable and unchanged.',
      relatedConcept: 'Gravitational Fields'
    })

    // Question 3: Photon Sphere radius
    questionsList.push({
      id: 'bh-dyn-3',
      question: 'At what distance from a Schwarzschild black hole is gravity so strong that photons can orbit in unstable circular paths?',
      choices: ['1.0 Schwarzschild Radius (Rs)', '1.5 Schwarzschild Radius (Rs)', '3.0 Schwarzschild Radius (Rs)', 'Only at the Singularity'],
      answerIndex: 1,
      explanation: 'The Photon Sphere is located at 1.5 × Rs. At this radius, gravity can bend light rays into circular orbits, though the orbits are unstable.',
      relatedConcept: 'Photon Sphere Dynamics'
    })

    // Question 4: Time dilation
    questionsList.push({
      id: 'bh-dyn-4',
      question: 'As a probe falls towards a black hole\'s event horizon, what does an observer far away see happen to the probe\'s clock?',
      choices: ['It ticks faster', 'It ticks slower and freezes at Rs', 'It ticks at the same rate', 'It runs backwards'],
      answerIndex: 1,
      explanation: 'Due to gravitational time dilation (t\' = t × sqrt(1 - Rs/r)), a far observer sees the probe\'s clock tick slower and slower, approaching a complete stop at Rs, while the light becomes infinitely redshifted.',
      relatedConcept: 'Gravitational Time Dilation'
    })

    // Question 5: Gravitational Lensing
    questionsList.push({
      id: 'bh-dyn-5',
      question: 'What is the phenomenon called when the intense gravitational field of a black hole bends light from a background star, acting like a lens?',
      choices: ['Gravitational Redshift', 'Gravitational Lensing', 'Hawking Radiation', 'Frame Dragging'],
      answerIndex: 1,
      explanation: 'Gravitational Lensing occurs when a massive gravity source bends light passing near it, distorting and magnifying the images of objects situated behind it.',
      relatedConcept: 'Gravitational Lensing'
    })
  }

  // Generate Satellite Explorer Questions
  else if (normalizedTopic === 'satellites') {
    // Question 1: Kepler Orbit multiplier
    const rMult = randChoice([4, 9])
    const baseP = 1.5
    const period = baseP * Math.pow(rMult, 1.5)
    const correctVal = parseFloat(period.toFixed(1))
    const choices = [
      `${correctVal} hours`,
      `${parseFloat((correctVal * 1.5).toFixed(1))} hours`,
      `${parseFloat((correctVal * 0.5).toFixed(1))} hours`,
      '24.0 hours'
    ].sort((a,b) => parseFloat(a) - parseFloat(b))
    const answerIndex = choices.indexOf(`${correctVal} hours`)

    questionsList.push({
      id: 'sat-dyn-1',
      question: `A satellite in LEO (orbital radius r) has a period of 1.5 hours. If a second satellite is launched into a higher orbit with a radius of ${rMult}r, what is its orbital period?`,
      choices,
      answerIndex,
      explanation: `By Kepler's Third Law, T² ∝ r³, meaning period T ∝ r^(1.5). The new period is 1.5 hours × (${rMult})^(1.5) = 1.5 × ${Math.pow(rMult, 1.5)} = ${correctVal} hours.`,
      relatedConcept: 'Orbital Period Scaling'
    })

    // Question 2: True/False Geostationary pole
    questionsList.push({
      id: 'sat-dyn-2',
      question: 'True or False: A geostationary satellite (GEO) can be placed in a stable orbit directly over the Earth\'s South Pole.',
      choices: ['True', 'False'],
      answerIndex: 1,
      explanation: 'A geostationary orbit must lie directly over Earth\'s equator so that its orbital plane passes through Earth\'s center and matches the equator\'s rotational velocity vector.',
      relatedConcept: 'Geostationary Orbits'
    })

    // Question 3: Balance force
    questionsList.push({
      id: 'sat-dyn-3',
      question: 'A satellite remains in a stable circular orbit around Earth because what force provides the necessary centripetal force?',
      choices: ['Atmospheric Drag', 'Gravitational Attraction', 'Solar Radiation Pressure', 'Rocket Thrusters'],
      answerIndex: 1,
      explanation: 'Gravity is the centripetal force pulling the satellite towards Earth, balancing the satellite\'s forward velocity and creating a continuous state of falling around the curve of the planet.',
      relatedConcept: 'Centripetal Force & Gravity'
    })

    // Question 4: GEO altitude
    questionsList.push({
      id: 'sat-dyn-4',
      question: 'At what approximate altitude above Earth\'s surface does a satellite enter a Geostationary Orbit (GEO), matching Earth\'s 24-hour day?',
      choices: ['400 km', '2,000 km', '20,200 km', '35,786 km'],
      answerIndex: 3,
      explanation: 'GEO altitude is exactly 35,786 km. At this height, the period of a circular orbit matches Earth\'s sidereal rotation period (23 hours, 56 minutes, 4 seconds).',
      relatedConcept: 'GEO Presets'
    })

    // Question 5: ISS orbit
    questionsList.push({
      id: 'sat-dyn-5',
      question: 'In which orbit category is the International Space Station (ISS) situated, orbiting at an altitude of approximately 400 km?',
      choices: ['Low Earth Orbit (LEO)', 'Medium Earth Orbit (MEO)', 'Geostationary Earth Orbit (GEO)', 'Polar Orbit'],
      answerIndex: 0,
      explanation: 'The ISS orbits in Low Earth Orbit (LEO), which spans altitudes from 160 km to 2,000 km. It travels at 7.66 km/s, orbiting Earth every 92 minutes.',
      relatedConcept: 'LEO Classification'
    })
  }

  // Fallback / default
  else {
    return [
      {
        id: 'fallback-1',
        question: 'Which force pulls objects toward the center of mass of another celestial body?',
        choices: ['Gravity', 'Friction', 'Electromagnetism', 'Strong nuclear force'],
        answerIndex: 0,
        explanation: 'Gravity attracts mass.',
        relatedConcept: 'General Gravity'
      }
    ]
  }

  // Shuffle and pick 5 questions to generate a dynamic quiz
  return questionsList.sort(() => 0.5 - Math.random()).slice(0, 5)
}


let messageHistory = []

app.post('/api/ai/chat', (req, res) => {
  try {
    const { message, topic = 'friction' } = req.body

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' })
    }

    console.log('[AI Chat] request:', { topic, message })

    // Store user message
    messageHistory.push({ role: 'user', content: message, timestamp: new Date() })

    const normalized = normalizeText(message)
    let reply = ''

    if (normalized === 'hello' || normalized === 'hi') {
      reply = 'Hello! I am your Physics Tutor. How can I help you today?'
    } else {
      reply = generateTopicReply(topic, message)
    }

    // Store AI message
    messageHistory.push({ role: 'assistant', content: reply, timestamp: new Date() })

    // Keep last 20 messages to avoid memory bloat
    if (messageHistory.length > 20) {
      messageHistory = messageHistory.slice(-20)
    }

    res.json({ reply, history: messageHistory })
  } catch (error) {
    console.error('[AI Chat] error:', error)
    res.status(500).json({ error: 'AI chat failed to process the request.' })
  }
})

app.get('/api/ai/chat/history', (req, res) => {
  res.json({ history: messageHistory })
})

app.post('/api/ai/tts', (req, res) => {
  const { text, voice = 'en-US' } = req.body
  // Placeholder for Coqui TTS integration
  // For now, return a flag indicating TTS is ready (client will use Web Speech API)
  res.json({ status: 'ready', message: 'TTS is mocked. Ready for Coqui TTS integration.' })
})

app.get('/api/ai/explain', (req, res) => {
  const { topic = 'friction' } = req.query
  const normalizedTopic = normalizeText(topic)
  const mappedTopic = topicMap[normalizedTopic] || normalizedTopic
  const topicData = knowledgeBase[mappedTopic]
  const reply = topicData ? topicData.explanation : 'I am still learning that topic. Please ask about Physics concepts available in the application.'
  res.json({ reply })
})

app.get('/api/quiz/mock', (req, res) => {
  const topic = String(req.query.topic || 'friction').toLowerCase()
  const difficulty = String(req.query.difficulty || 'medium').toLowerCase()
  const quiz = generateDynamicQuiz(topic, difficulty)
  res.json({ quiz })
})

const port = process.env.PORT || 4000
app.listen(port, () => console.log(`Backend running on http://localhost:${port}`))
