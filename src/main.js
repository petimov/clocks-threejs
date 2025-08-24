import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { scroll } from "motion";
import Lenis from 'lenis';

const lenis = new Lenis();

function raf(time) {
  lenis.raf(time);
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// Keyboard navigation handler
const handleKeyPress = (e) => {
  const scrollAmount = 100;

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      lenis.scrollTo(lenis.scroll + scrollAmount, { lock: false });
      break;
    case 'ArrowUp':
      e.preventDefault();
      lenis.scrollTo(lenis.scroll - scrollAmount, { lock: false });
      break;
    case 'PageDown':
      e.preventDefault();
      lenis.scrollTo(lenis.scroll + window.innerHeight, { lock: false });
      break;
    case 'PageUp':
      e.preventDefault();
      lenis.scrollTo(lenis.scroll - window.innerHeight, { lock: false });
      break;
    case 'Home':
      e.preventDefault();
      lenis.scrollTo(0, { lock: false });
      break;
    case 'End':
      e.preventDefault();
      lenis.scrollTo(document.body.scrollHeight, { lock: false });
      break;
    case ' ': // Space bar
      e.preventDefault();
      if (e.shiftKey) {
        lenis.scrollTo(lenis.scroll - window.innerHeight, { lock: false });
      } else {
        lenis.scrollTo(lenis.scroll + window.innerHeight, { lock: false });
      }
      break;
  }
};

window.addEventListener('keydown', handleKeyPress, { passive: false });

// TEXTURE FUNCTIONS - DEFINED FIRST
function createFallbackEnvMap() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(1, '#888888')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return new THREE.CanvasTexture(canvas)
}

function createBrushedMetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');

  // FILL WITH BASE METAL COLOR FIRST - this prevents black areas
  context.fillStyle = 'rgb(200, 200, 200)'; // Medium gray base
  context.fillRect(0, 0, 512, 512);

  // Then add brushed metal strokes on top
  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const length = 25 + Math.random() * 35;
    const brightness = 230 + Math.random() * 25; // Bright strokes

    context.strokeStyle = `rgb(${brightness}, ${brightness}, ${brightness})`;
    context.lineWidth = 1 + Math.random() * 1.5;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + length, y + (Math.random() - 0.5) * 6);
    context.stroke();
  }

  return new THREE.CanvasTexture(canvas)
}

// INITIALIZE SCENE AND TEXTURES
const scene = new THREE.Scene()
let envMap = createFallbackEnvMap()
const brushedMetal = createBrushedMetalTexture()

// GEOMETRY FUNCTIONS
function CustomRing(thickness, color, roughness = 0.3) {
  const material = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    metalness: 0.9,
    roughness: roughness,
    map: brushedMetal,
    envMap: envMap,
    envMapIntensity: 0.8
  });

  // Front ring (at the front surface)
  let frontRing = new THREE.Mesh(
    new THREE.RingGeometry(2, 2 + thickness, 70, 1),
    material
  );
  frontRing.position.set(0, 0, 0.25 / 2); // Position at front surface

  // Back ring (at the back surface)  
  let backRing = new THREE.Mesh(
    new THREE.RingGeometry(2, 2 + thickness, 70, 1),
    material
  );
  backRing.position.set(0, 0, -0.25 / 2); // Position at back surface
  backRing.rotation.x = Math.PI; // Flip to face outward

  // Outer cylinder wall (connect front and back rings)
  let outerCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(2 + thickness, 2 + thickness, 0.25, 70, 1, true),
    material
  );
  outerCylinder.rotation.x = Math.PI * 0.5;
  outerCylinder.position.z = 0; // Center in Z

  // Inner cylinder wall (connect front and back rings)
  let innerCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(2, 2, 0.25, 140, 1, true),
    material
  );
  innerCylinder.rotation.x = Math.PI * 0.5;
  innerCylinder.position.z = 0; // Center in Z

  let group = new THREE.Group();
  group.add(frontRing, backRing, outerCylinder, innerCylinder);

  return group;
}

function Line(height, width, depth, color, roughness = 0.2) {
  const material = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    metalness: 0.95,
    roughness: roughness,
    map: brushedMetal,
    envMap: envMap,
    envMapIntensity: 0.7
  })

  let box = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  )
  box.position.set(0, height / 2, 0)

  let topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.5, width * 0.5, depth, 10),
    material
  )
  topCap.rotation.x = Math.PI * 0.5
  topCap.position.set(0, height, 0)

  let bottomCap = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.5, width * 0.5, depth, 10),
    material
  )
  bottomCap.rotation.x = Math.PI * 0.5
  bottomCap.position.set(0, 0, 0)

  let group = new THREE.Group()
  group.add(box, topCap, bottomCap)

  return group
}

function rotateLine(line, angle, radius, depthTranslation) {
  line.position.set(0, 0, 0)
  line.rotation.set(0, 0, 0)
  line.rotation.z = -angle
  line.position.x = Math.sin(angle) * radius
  line.position.y = Math.cos(angle) * radius
  line.position.z = depthTranslation
}

function clockLines() {
  let group = new THREE.Group()
  for (let i = 0; i < 12; i++) {
    let line = Line(0.1, 0.075, 0.025, new THREE.Color(0.65, 0.65, 0.65))
    rotateLine(line, i / 12 * Math.PI * 2, 1.7, 0.1)
    group.add(line)
  }
  return group
}

// CREATE CLOCK COMPONENTS
let ring1 = CustomRing(0.65, "white", 0.2)
ring1.scale.set(0.75, 0.75, 0.75)
scene.add(ring1)

let ring2 = CustomRing(0.35, new THREE.Color(0.25, 0.225, 0.215), 0.6)
ring2.scale.set(1.05, 1.05, 1.05)
scene.add(ring2)

let ring3 = CustomRing(0.15, new THREE.Color(0.7, 0.7, 0.7), 0.4)
ring3.scale.set(1.3, 1.3, 1.3)
scene.add(ring3)

let hourLine = Line(0.55, 0.135, 0.07, "white", 0.1)
scene.add(hourLine)

let minutesLine = Line(0.8, 0.135, 0.07, new THREE.Color(0.5, 0.5, 0.5), 0.15)
scene.add(minutesLine)

let secondsLine = Line(1, 0.075, 0.07, new THREE.Color(0.2, 0.2, 0.2), 0.1)
scene.add(secondsLine)

let cLines = clockLines()
ring1.add(cLines)

// SETUP RENDERER, CAMERA, CONTROLS
const camera = new THREE.PerspectiveCamera(15, window.innerWidth / window.innerHeight, 0.1, 200)
camera.position.set(0, 0, 25)

const canvas = document.querySelector('canvas.threejs')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const controls = new OrbitControls(camera, canvas)
controls.enableZoom = false;
controls.enableDamping = true;

// IMPROVED LIGHTING - Added front light
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8) // Increased ambient light
scene.add(ambientLight)

// Front light - directly illuminates the clock face
const frontLight = new THREE.DirectionalLight(0xffffff, .3)
frontLight.position.set(-2.1, 0, 10) // Positioned in front of the clock
scene.add(frontLight)

// Key light - main directional light
const keyLight = new THREE.DirectionalLight(0xffffff, 0.8)
keyLight.position.set(5, 8, 5)
scene.add(keyLight)

// Fill light - softer light from the side
const fillLight = new THREE.DirectionalLight(0xffffff, 0.5)
fillLight.position.set(-5, 3, -5)
scene.add(fillLight)

// Rim light - backlight to create edge highlights
const rimLight = new THREE.DirectionalLight(0xffffff, 0.4)
rimLight.position.set(-3, -2, -3)
scene.add(rimLight)

// Add a point light near the front for additional illumination
const pointLight = new THREE.PointLight(0xffffff, 0.6, 20)
pointLight.position.set(1.4, .5, 8)
scene.add(pointLight)

function updateAllMaterials() {
  scene.traverse((object) => {
    if (object.isMesh && object.material) {
      object.material.envMap = envMap
      object.material.envMapIntensity = 1.2
      object.material.needsUpdate = true
    }
  })
}

// FRAMER

let scrollProgress = 0;
scroll((progress) => {
  scrollProgress = progress;
});

function animate() {
  requestAnimationFrame(animate);
  controls.update();

  const rotation = scrollProgress * Math.PI * 2;
  ring1.rotation.y = rotation * 0.2;
  ring2.rotation.y = rotation * 0.3;
  ring2.rotation.x = rotation * 0.1;
  ring3.rotation.y = -rotation * 0.2;


}
animate();


// MOUSE INTERACTION
let mouseX = 0
let mouseY = 0
window.addEventListener("mousemove", (e) => {
  mouseX = (e.clientX / window.innerWidth) * 2 - 1
  mouseY = -(e.clientY / window.innerHeight) * 2 + 1
})

// WINDOW RESIZE
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

// RENDER LOOP
const renderloop = () => {
  renderer.render(scene, camera)
  window.requestAnimationFrame(renderloop)
  controls.update()

  let date = new Date()
  let hourAngle = (date.getHours() % 12) / 12 * Math.PI * 2
  let minutesAngle = date.getMinutes() / 60 * Math.PI * 2
  let secondsAngle = (date.getSeconds() + date.getMilliseconds() / 1000) / 60 * Math.PI * 2

  rotateLine(hourLine, hourAngle, 0, 0)
  rotateLine(minutesLine, minutesAngle, 0, -0.1)
  rotateLine(secondsLine, secondsAngle, 0, 0.1)

  if (ring1 && ring2 && ring3) {
    ring1.rotation.x = mouseY * 0.03
    ring1.rotation.y = mouseX * 0.03
    ring2.rotation.x = mouseY * 0.02
    ring2.rotation.y = mouseX * 0.02
    ring3.rotation.x = -mouseY * 0.025
    ring3.rotation.y = -mouseX * 0.025
  }
}

// INITIAL RENDER
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setClearColor(0xffffff, 0)
updateAllMaterials() // Call this to update materials with environment map
renderloop()