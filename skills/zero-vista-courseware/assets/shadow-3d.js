import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// The base lesson owns the model and the clock. This view consumes its measurements.
const stage = document.getElementById("stage");
const section = document.getElementById("scene");
const toolbar = document.createElement("div");
toolbar.style.cssText = "display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:6px;padding:7px 14px;background:#f0f7f8";
const guide = document.createElement("span");
guide.style.cssText = "margin-right:auto;font-size:14px";
const canvas = document.createElement("canvas");
canvas.style.cssText = "width:100%;aspect-ratio:860/468;display:block";
canvas.setAttribute("role", "img");
const toggle = document.createElement("button");
const home = document.createElement("button");
const turn = document.createElement("button");
toggle.textContent = "三维观察";
home.textContent = "复位";
turn.textContent = "旋转 45°";
for (const button of [toggle, turn, home]) {
  button.style.cssText = "font-size:15px;padding:6px 10px";
  toolbar.append(button);
}
toolbar.prepend(guide);
stage.append(toolbar);

let model, view;
function switchView(active) {
  section.style.display = active ? "none" : "block";
  canvas.style.display = active ? "block" : "none";
  toggle.textContent = active ? "二维剖面" : "三维观察";
  guide.textContent = active ? "拖动旋转，每圈相隔 1 m" : "竖直剖面";
  home.hidden = turn.hidden = !active;
  if (active) view.resize();
}
function fallback() {
  switchView(false);
  toggle.disabled = true;
  toggle.textContent = "三维不可用，已用剖面";
  view?.dispose();
  view = null;
}
function setup(context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9eef2);
  const camera = new THREE.OrthographicCamera(-4, 4, 2.4, -2.4, 0.1, 40);
  camera.position.set(3.6, 4.6, 7.3);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.5, 0);
  controls.enablePan = false;
  controls.minZoom = 0.85;
  controls.maxZoom = 2.5;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.update();
  controls.saveState();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x96acb0, 2));
  const light = new THREE.DirectionalLight(0xfff6d7, 2.4);
  scene.add(light);
  function add(geometry, color, y, flat = false) {
    const material = flat ? new THREE.MeshBasicMaterial({ color }) : new THREE.MeshStandardMaterial({ color });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    scene.add(mesh);
    return mesh;
  }
  // World units are metres. Each ring is one metre farther from the pole.
  add(new THREE.CylinderGeometry(3.1, 3.1, 0.18, 96), 0x8bb9a2, -0.10);
  add(new THREE.CircleGeometry(3.08, 96), 0xfaf4de, -0.005, true).rotation.x = -Math.PI / 2;
  for (const r of [1, 2, 3]) {
    add(new THREE.RingGeometry(r - 0.012, r + 0.012, 128), 0x94ae99, 0, true).rotation.x = -Math.PI / 2;
  }
  add(new THREE.CylinderGeometry(0.042, 0.042, 1, 32), 0x133c46, 0.5);
  for (let i = 1; i < 10; i += 2) {
    add(new THREE.CylinderGeometry(0.043, 0.043, 0.1, 32), 0xfafafa, (i + 0.5) / 10);
  }
  const sun = add(new THREE.SphereGeometry(0.16, 32, 24), 0xffb21c, 0, true);
  const ray = add(new THREE.CylinderGeometry(0.019, 0.019, 1, 12), 0xe98b00, 0, true);
  const shadow = add(new THREE.BoxGeometry(1, 0.012, 0.10), 0x304f96, 0.008, true);
  const tip = add(new THREE.SphereGeometry(0.06), 0x304f96, 0.012, true);
  const axis = new THREE.Vector3(0, 1, 0);
  const draw = () => { if (canvas.clientWidth) renderer.render(scene, camera); };
  function update() {
    const { degree, length } = model;
    const a = degree * Math.PI / 180;
    const direction = new THREE.Vector3(-Math.cos(a), Math.sin(a), 0);
    light.position.copy(direction);
    sun.position.set(0, 1, 0).addScaledVector(direction, 1.24);
    const end = new THREE.Vector3(length, 0, 0);
    ray.quaternion.setFromUnitVectors(axis, direction);
    ray.scale.y = sun.position.distanceTo(end);
    ray.position.lerpVectors(sun.position, end, 0.5);
    shadow.scale.x = length;
    shadow.position.x = length / 2;
    tip.position.x = length;
    shadow.visible = tip.visible = length > 0;
    canvas.setAttribute("aria-label", degree + " 度，影长 " + length.toFixed(2) + " 米。每圈间隔一米，可拖动旋转视角。");
    draw();
  }
  function resize() {
    if (!canvas.clientWidth) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.right = 2.4 * w / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    update();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  controls.addEventListener("change", draw);
  home.onclick = () => controls.reset();
  turn.onclick = () => {
    camera.position.sub(controls.target).applyAxisAngle(axis, Math.PI / 4).add(controls.target);
    controls.update();
  };
  return {
    resize, update, reset: () => controls.reset(),
    dispose() {
      observer.disconnect();
      controls.dispose();
      for (const child of scene.children) {
        child.geometry?.dispose();
        child.material?.dispose();
      }
      renderer.dispose();
      home.onclick = turn.onclick = null;
    },
  };
}

switchView(false);
stage.prepend(canvas);
canvas.addEventListener("webglcontextlost", fallback);
toggle.onclick = () => {
  if (!view) {
    const context = canvas.getContext("webgl2", { antialias: true });
    if (!context) return fallback();
    try { view = setup(context); }
    catch (error) { console.error(error); return fallback(); }
  }
  switchView(canvas.style.display === "none");
};
document.addEventListener("lesson:render", event => {
  model = event.detail;
  if (canvas.clientWidth) view?.update();
});
document.addEventListener("lesson:reset", () => {
  switchView(false);
  view?.reset();
});
window.addEventListener("pagehide", event => { if (!event.persisted) view?.dispose(); });
