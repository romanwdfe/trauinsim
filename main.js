
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const game = document.getElementById('game');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc7e8);
scene.fog = new THREE.Fog(0x9bc7e8, 100, 650);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 1500
);

const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = false;
game.appendChild(renderer.domElement);

// Licht
scene.add(new THREE.HemisphereLight(0xffffff, 0x607050, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-80, 120, 60);
scene.add(sun);

// Materialien
const materials = {
  grass: new THREE.MeshLambertMaterial({color: 0x527b43}),
  rail: new THREE.MeshStandardMaterial({color: 0x59636b, metalness: 0.7}),
  sleeper: new THREE.MeshLambertMaterial({color: 0x44372c}),
  red: new THREE.MeshStandardMaterial({color: 0xc52c36}),
  white: new THREE.MeshStandardMaterial({color: 0xe9e9e9}),
  black: new THREE.MeshStandardMaterial({color: 0x18232d}),
  window: new THREE.MeshStandardMaterial({
    color: 0x172d40, metalness: 0.4, roughness: 0.2
  })
};

// Boden
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(1200, 1200),
  materials.grass
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.15;
scene.add(ground);

// Schienen und Schwellen
for (const x of [-1.1, 1.1]) {
  const rail = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.16, 1200),
    materials.rail
  );
  rail.position.set(x, 0.1, -500);
  scene.add(rail);
}

const sleepers = new THREE.InstancedMesh(
  new THREE.BoxGeometry(3.2, 0.13, 0.35),
  materials.sleeper,
  1000
);

const dummy = new THREE.Object3D();

for (let i = 0; i < 1000; i++) {
  dummy.position.set(0, 0, 95 - i * 1.2);
  dummy.updateMatrix();
  sleepers.setMatrixAt(i, dummy.matrix);
}

scene.add(sleepers);

// Zug
const train = new THREE.Group();
scene.add(train);

function block(parent, x, y, z, sx, sy, sz, mat) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz), mat
  );
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// Talent 2 Grundform
block(train, 0, 2.05, 0, 3.1, 2.5, 15, materials.white);
block(train, 0, 3.1, 0, 3.05, 0.25, 14.8, materials.red);
block(train, 0, 1.45, 0, 3.15, 0.3, 14.9, materials.red);

// Frontpartie
block(train, 0, 1.85, 7.55, 2.9, 1.8, 0.45, materials.white);
block(train, 0, 1.3, 7.8, 2.6, 0.35, 0.1, materials.red);

// Frontfenster
block(train, 0, 2.65, 7.79, 2.2, 0.7, 0.06, materials.window);

// Seitenfenster
for (let z = -6; z < 7; z += 2.1) {
  block(train, -1.56, 2.6, z, 0.06, 0.7, 1.4, materials.window);
  block(train, 1.56, 2.6, z, 0.06, 0.7, 1.4, materials.window);
}

// Türen
for (const z of [-3.5, 3.5]) {
  block(train, -1.57, 2.0, z, 0.06, 1.6, 0.8, materials.red);
  block(train, 1.57, 2.0, z, 0.06, 1.6, 0.8, materials.red);
}

// Räder
for (const side of [-1, 1]) {
  for (const z of [-5, -1, 3, 6]) {
    const wheel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.2, 12),
      materials.black
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 1.5, 0.75, z);
    train.add(wheel);
  }
}

// Zug auf die Schiene setzen
train.position.set(0, 0, 0);

// Landschaft
const treeMat = new THREE.MeshLambertMaterial({color: 0x285b31});
const trunkMat = new THREE.MeshLambertMaterial({color: 0x62412b});

for (let i = 0; i < 150; i++) {
  const side = i % 2 === 0 ? 1 : -1;
  const z = -30 - Math.random() * 550;
  const x = side * (10 + Math.random() * 65);

  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.5, 3, 6),
    trunkMat
  );
  trunk.position.y = 1.5;
  tree.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(2.5, 7, 7),
    treeMat
  );
  leaves.position.y = 6;
  tree.add(leaves);

  tree.position.set(x, 0, z);
  scene.add(tree);
}

// Bahnhofsgebäude
function station(z, name) {
  const building = new THREE.Group();

  block(building, 0, 2, 0, 18, 4, 10, materials.white);
  block(building, 0, 4.2, 0, 19, 0.4, 11, materials.red);

  for (let x = -7; x <= 7; x += 3) {
    block(building, x, 2, 5.1, 1.8, 1.7, 0.08, materials.window);
  }

  building.position.set(15, 0, z);
  scene.add(building);

  const platform = new THREE.Mesh(
    new THREE.BoxGeometry(5, 0.5, 100),
    materials.white
  );
  platform.position.set(4, 0.1, z);
  scene.add(platform);
}

station(25, 'Zwickau Hbf');
station(-480, 'Leipzig Hbf');

// Führerstand
const cab = new THREE.Group();

block(cab, 0, -0.9, -1.4, 2.8, 0.35, 1.2, materials.black);
block(cab, 0, -1.15, -1.1, 2.7, 0.15, 0.8, materials.red);

const controls = new THREE.Group();
cab.add(controls);

for (let x = -0.8; x <= 0.8; x += 0.4) {
  block(controls, x, -0.55, -1.1, 0.2, 0.2, 0.2, materials.black);
}

cab.position.set(0, 2.2, 4.5);
train.add(cab);

// Kamera
let outside = false;
let lookAngle = 0;
let speed = 0;
let targetSpeed = 0;

const keys = {};

camera.position.set(0, 3.1, 1);
camera.rotation.order = 'YXZ';

function setCamera() {
  document.getElementById('camera').textContent =
    outside ? 'AUSSENKAMERA' : 'FÜHRERSTAND';

  if (outside) {
    camera.position.set(
      train.position.x + 10,
      train.position.y + 7,
      train.position.z + 15
    );
    camera.lookAt(train.position.x, 1.8, train.position.z);
  } else {
    camera.position.set(
      train.position.x,
      train.position.y + 3.1,
      train.position.z + 4.5
    );
    camera.rotation.set(0, lookAngle, 0);
  }
}

function reset() {
  speed = 0;
  targetSpeed = 0;
  train.position.z = 0;
}

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === 'c') outside = true;
  if (e.key.toLowerCase() === 'v') outside = false;
  if (e.key.toLowerCase() === 'r') reset();
});

window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
});

// Maussteuerung
renderer.domElement.addEventListener('click', () => {
  if (!outside) renderer.domElement.requestPointerLock();
});

document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === renderer.domElement && !outside) {
    lookAngle -= e.movementX * 0.002;
  }
});

// Kameraknöpfe
document.getElementById('outside').onclick = () => outside = true;
document.getElementById('inside').onclick = () => outside = false;
document.getElementById('reset').onclick = reset;

// Animation
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  if (keys['w']) targetSpeed = Math.min(120, targetSpeed + 30 * delta);
  if (keys['s']) targetSpeed = Math.max(0, targetSpeed - 50 * delta);

  if (!keys['w'] && !keys['s']) {
    targetSpeed = Math.max(0, targetSpeed - 3 * delta);
  }

  speed += (targetSpeed - speed) * Math.min(delta * 2, 1);

  train.position.z -= speed / 3.6 * delta;

  if (!outside) {
    if (keys['a']) lookAngle += delta;
    if (keys['d']) lookAngle -= delta;
  }

  setCamera();

  document.getElementById('speed').textContent =
    Math.round(speed);

  document.getElementById('direction').textContent =
    speed > 1 ? 'ZUG FÄHRT' : 'FAHRBEREIT';

  document.getElementById('station').textContent =
    train.position.z > -100 ? 'Zwickau Hbf' :
    train.position.z > -400 ? 'Strecke nach Leipzig' :
    'Leipzig Hbf';

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

document.getElementById('loading').style.display = 'none';

animate();

