import * as THREE from './Three JS/build/three.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';

const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const thirdPersonCamera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
thirdPersonCamera.position.set(0, 1, -9);

const controls = new OrbitControls(thirdPersonCamera, renderer.domElement);
controls.target.set(0, 0, 13);
controls.update();

const scenicCamera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
scenicCamera.position.set(0, 1, 10);
scenicCamera.lookAt(0, 0, -13);

let activeCamera = thirdPersonCamera;
let isThirdPerson = true;

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    isThirdPerson = !isThirdPerson;
    if (isThirdPerson) {
      activeCamera = thirdPersonCamera;
      controls.enabled = true;
    } else {
      activeCamera = scenicCamera;
      controls.enabled = false;
    }
  }
});

window.addEventListener('resize', () => {
  const width = window.innerWidth;
  const height = window.innerHeight;

  thirdPersonCamera.aspect = width / height;
  thirdPersonCamera.updateProjectionMatrix();

  scenicCamera.aspect = width / height;
  scenicCamera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

const sunLight = new THREE.PointLight('#fff698', 2, 400, 1);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.position.set(0, 0, -13);

const ambientLight = new THREE.AmbientLight(new THREE.Color('rgb(255, 243, 231)'), 0.7);
scene.add(ambientLight);

const textureLoader = new THREE.TextureLoader();
const gltfLoader = new GLTFLoader();
const fontLoader = new FontLoader();
const cubeTextureLoader = new THREE.CubeTextureLoader();

const skyboxTexture = cubeTextureLoader.load([
  './assets/sky/px.png',
  './assets/sky/nx.png',
  './assets/sky/py.png',
  './assets/sky/ny.png',
  './assets/sky/pz.png',
  './assets/sky/nz.png',
]);
scene.background = skyboxTexture;

const seaNormalMap = textureLoader.load('./assets/textures/water.jpg');
seaNormalMap.wrapS = THREE.RepeatWrapping;
seaNormalMap.wrapT = THREE.RepeatWrapping;
seaNormalMap.repeat.set(2, 2);

const seaGeometry = new THREE.PlaneGeometry(35, 35);
const seaMaterial = new THREE.MeshLambertMaterial({
  color: '#10518d',
  normalMap: seaNormalMap,
});
const sea = new THREE.Mesh(seaGeometry, seaMaterial);
sea.rotation.x = -Math.PI / 2;
sea.position.set(0, -1.6, 0);
sea.receiveShadow = true;
scene.add(sea);

gltfLoader.load('./assets/objects/island.glb', (gltf) => {
  const island = gltf.scene;
  island.scale.set(8, 8, 8);
  island.position.set(0, -2, 0);
  island.rotation.x = THREE.MathUtils.degToRad(-3.8);

  island.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  scene.add(island);
});

const blanketMap = textureLoader.load('./assets/textures/picnic_blanket.jpg');
blanketMap.wrapS = THREE.RepeatWrapping;
blanketMap.wrapT = THREE.RepeatWrapping;
blanketMap.repeat.set(3, 5);

const blanketGeometry = new THREE.PlaneGeometry(5, 5);
const blanketMaterial = new THREE.MeshLambertMaterial({
  color: '#f1b8ae',
  map: blanketMap,
});
const blanket = new THREE.Mesh(blanketGeometry, blanketMaterial);
blanket.rotation.x = -Math.PI / 2;
blanket.position.set(0, -1.1, 3);
blanket.receiveShadow = true;
blanket.castShadow = true;
scene.add(blanket);

const buttonGroup = new THREE.Group();

const caseGeometry = new THREE.CylinderGeometry(0.2, 0.2, 0.15, 20);
const caseMaterial = new THREE.MeshLambertMaterial({ color: '#353535' });
const buttonCase = new THREE.Mesh(caseGeometry, caseMaterial);
buttonCase.position.set(2, -1, 1);
buttonCase.receiveShadow = true;
buttonCase.castShadow = true;

const actuatorGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.25, 20);
const actuatorMaterial = new THREE.MeshLambertMaterial({ color: '#bb1e1e' });
const buttonActuator = new THREE.Mesh(actuatorGeometry, actuatorMaterial);
buttonActuator.position.set(2, -1, 1);
buttonActuator.receiveShadow = true;
buttonActuator.castShadow = true;

buttonGroup.add(buttonCase, buttonActuator);
scene.add(buttonGroup);

let croissantModel = null;
let sourBreadModel = null;
let showingCroissant = true;

gltfLoader.load('./assets/objects/bread_one.glb', (gltf) => {
  croissantModel = gltf.scene;
  croissantModel.scale.set(8, 8, 8);
  croissantModel.position.set(8.5, -3, 5);
  croissantModel.visible = true;

  croissantModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  scene.add(croissantModel);
});

gltfLoader.load('./assets/objects/bread_two.glb', (gltf) => {
  sourBreadModel = gltf.scene;
  sourBreadModel.scale.set(3, 3, 3);
  sourBreadModel.position.set(0, -2, 3);
  sourBreadModel.visible = false;

  sourBreadModel.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  scene.add(sourBreadModel);
});

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, activeCamera);
  const intersects = raycaster.intersectObjects(buttonGroup.children, true);

  if (intersects.length > 0 && croissantModel && sourBreadModel) {
    showingCroissant = !showingCroissant;
    croissantModel.visible = showingCroissant;
    sourBreadModel.visible = !showingCroissant;
  }
});

const woodNormalMap = textureLoader.load('./assets/textures/wood.jpg');
woodNormalMap.wrapS = THREE.RepeatWrapping;
woodNormalMap.wrapT = THREE.RepeatWrapping;
woodNormalMap.repeat.set(1, 1);

const boardGeometry = new THREE.BoxGeometry(3.4, 2, 0.2);
const boardMaterial = new THREE.MeshLambertMaterial({
  color: '#a77a40',
  normalMap: woodNormalMap,
});
const board = new THREE.Mesh(boardGeometry, boardMaterial);
board.position.set(3, 1, -2);
board.rotation.y = THREE.MathUtils.degToRad(-25);
board.receiveShadow = true;
board.castShadow = true;
scene.add(board);

const stickGeometry = new THREE.CylinderGeometry(0.1, 0.1, 3, 20);
const stickMaterial = new THREE.MeshLambertMaterial({
  color: '#a77a40',
  normalMap: woodNormalMap,
});
const stick = new THREE.Mesh(stickGeometry, stickMaterial);
stick.position.set(3, 0, -2);
stick.receiveShadow = true;
stick.castShadow = true;
scene.add(stick);

fontLoader.load('./assets/font/font.json', (font) => {
  const textGeometry = new TextGeometry("Alvist, Daniel,\n& Constan Picnic", {
    font: font,
    size: 0.28,
    height: 0.05,
  });

  const textMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const textMesh = new THREE.Mesh(textGeometry, textMaterial);
  textMesh.position.set(1.8, 1, -2.5);
  textMesh.rotation.y = THREE.MathUtils.degToRad(-25);
  textMesh.castShadow = true;
  textMesh.receiveShadow = true;
  scene.add(textMesh);
});

const dolphinPivot = new THREE.Object3D();
dolphinPivot.position.set(0, -2, -10);
dolphinPivot.rotation.order = 'YXZ';
dolphinPivot.rotation.y = THREE.MathUtils.degToRad(90);
scene.add(dolphinPivot);

gltfLoader.load('./assets/objects/dolphin.glb', (gltf) => {
  const dolphin = gltf.scene;
  dolphin.scale.set(20, 20, 20);
  dolphin.position.set(0, 3, 0);

  dolphin.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });

  dolphinPivot.add(dolphin);
});

const sunPivot = new THREE.Object3D();
sunPivot.position.set(0, 0, 0);
scene.add(sunPivot);

const sunTexture = textureLoader.load('./assets/textures/sun.jpg');
const sunGeometry = new THREE.SphereGeometry(1, 32, 32);
const sunMaterial = new THREE.MeshStandardMaterial({
  map: sunTexture,
  emissive: '#f5a180',
  emissiveMap: sunTexture,
  emissiveIntensity: 1,
});
const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
sunMesh.position.set(0, 0, -13);

sunPivot.add(sunMesh);
sunPivot.add(sunLight);

function animate() {
  requestAnimationFrame(animate);

  dolphinPivot.rotation.x -= 0.015;
  sunMesh.rotation.x += 0.01;
  sunPivot.rotation.x += 0.0008;

  if (isThirdPerson) {
    controls.update();
  }

  renderer.render(scene, activeCamera);
}

animate();