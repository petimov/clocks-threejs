import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'


const scene = new THREE.Scene();

function CustomRing(thickness, color) {
  const material = new THREE.MeshPhongMaterial({
    color,
    side: THREE.DoubleSide
  });

  let ring = new THREE.Mesh(
    new THREE.RingGeometry(2, 2 + thickness, 70, 1, 0, Math.PI * 2),
    material
  );
  ring.position.set(0, 0, 0.25 * 0.5);

  let outerCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(2 + thickness, 2 + thickness, 0.25, 70, 1, true),
    material
  );
  outerCylinder.rotation.x = Math.PI * 0.5;

  let innerCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(2, 2, 0.25, 140, 1, true),
    material
  );
  innerCylinder.rotation.x = Math.PI * 0.5;

  let group = new THREE.Group();
  group.add(ring, outerCylinder, innerCylinder);

  return group;
}

let ring1 = CustomRing(0.65, "white");
ring1.scale.set(0.75, 0.75, 0.75);

let ring2 = CustomRing(0.35, new THREE.Color(0.25, 0.225, 0.215));
ring2.scale.set(1.05, 1.05, 1.05);
scene.add(ring2);

let ring3 = CustomRing(0.15, new THREE.Color(0.7, 0.7, 0.7));
ring3.scale.set(1.3, 1.3, 1.3);
scene.add(ring3);

// clock hands
function Line(height, width, depth, color) {
  const material = new THREE.MeshPhongMaterial({
    color,
    side: THREE.DoubleSide
  });

  let box = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );
  box.position.set(0, height / 2, 0);

  let topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.5, width * 0.5, depth, 10),
    material
  );
  topCap.rotation.x = Math.PI * 0.5;
  topCap.position.set(0, height, 0);

  let bottomCap = new THREE.Mesh(
    new THREE.CylinderGeometry(width * 0.5, width * 0.5, depth, 10),
    material
  );
  bottomCap.rotation.x = Math.PI * 0.5;
  bottomCap.position.set(0, 0, 0);

  let group = new THREE.Group();
  group.add(box, topCap, bottomCap);


  return group;
}

let hourLine = Line(0.55, 0.135, 0.07, "white");
scene.add(hourLine);

let minutesLine = Line(0.8, 0.135, 0.07, new THREE.Color(0.5, 0.5, 0.5));
scene.add(minutesLine);

let secondsLine = Line(1, 0.075, 0.07, new THREE.Color(0.2, 0.2, 0.2));
scene.add(secondsLine);


const camera = new THREE.PerspectiveCamera(10, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 0, 25);

const canvas = document.querySelector('canvas.threejs');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

// init light
const light = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(light);

const pointLight = new THREE.PointLight(0xff0000, 1, 100);
pointLight.position.set(50, 50, 50);
scene.add(pointLight);


scene.add(ring1);



window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
})

function rotateLine(line, angle, topTranslation, depthTranslation) {
  line.position.set(0, 0, 0);
  line.rotation.set(0, 0, 0);

  line.rotation.z = -angle;

  line.position.y = topTranslation;
  line.position.z = depthTranslation;
}

const renderloop = () => {
  renderer.render(scene, camera);
  window.requestAnimationFrame(renderloop);
  controls.update();

  let date = new Date();

  let hourAngle = (date.getHours() % 12) / 12 * Math.PI * 2;
  let minutesAngle = date.getMinutes() / 60 * Math.PI * 2;
  let secondsAngle = (date.getSeconds() + date.getMilliseconds() / 1000) / 60 * Math.PI * 2;

  rotateLine(hourLine, hourAngle, 0, 0);
  rotateLine(minutesLine, minutesAngle, 0, -0.1);
  rotateLine(secondsLine, secondsAngle, 0, 0.1);
}

renderloop();

renderer.setSize(innerWidth, innerHeight);
renderer.setClearColor(0xffffff, 0);
renderer.render(scene, camera);