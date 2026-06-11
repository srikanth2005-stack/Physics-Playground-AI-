# Local Texture Assets for Physics Playground

To enable high-resolution visual textures offline, please download the following texture maps and save them in this folder with the exact filenames listed below.

## Recommended Texture Sources
You can download these textures from open repositories, such as:
- **Solar System Scope:** https://www.solarsystemscope.com/textures/
- **Three.js Examples:** https://github.com/mrdoob/three.js/tree/dev/examples/textures/planets

## Required Files

Place the files in this directory (`frontend/public/textures/`):

1. **Mercury Map:** `mercury_map.jpg` (or Moon map as fallback)
2. **Venus Map:** `venus_map.jpg`
3. **Earth Day Map:** `earth_map.jpg`
4. **Earth Clouds Map:** `earth_clouds.png`
5. **Earth Normal Map:** `earth_normal.jpg`
6. **Earth Specular Map:** `earth_specular.jpg`
7. **Mars Map:** `mars_map.jpg`
8. **Jupiter Map:** `jupiter_map.jpg`
9. **Saturn Map:** `saturn_map.jpg`
10. **Saturn Rings Map:** `saturn_rings.png`
11. **Sun Map:** `sun_map.jpg`

## Offline Fallback
If any of these local assets are missing or cannot be resolved, the application will automatically render programmatically generated procedural high-fidelity PBR textures on the fly.
