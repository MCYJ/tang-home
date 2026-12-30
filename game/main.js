import { interiorRenderer } from "./interior.js";
import {
  modalActive,
  questFrame,
  showBag,
  closeModal,
  drawGift,
  glowing,
} from "./quest.js";
import { inspect } from "./inspection.js";
import { initDoors, updateDoors } from "./doors.js";
import * as T from "three";
import { scene } from "./art.js";
import { cutaway } from "./home.js";
import { start, move, roomAt } from "./layout.js";
import { player, marker, animate } from "./player.js";
const renderer = new T.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
document.body.appendChild(renderer.domElement);
const modelCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 70);
scene.background = new T.Color(0xe9c4a6);
const sun = new T.DirectionalLight(0xffead2, 2.05);
sun.position.set(-3, 10, 6);
sun.target.position.set(3.5, 0, 3);
scene.add(sun, sun.target, new T.HemisphereLight(0xfff7ef, 0xffdbce, 1.93));
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -7,
  right: 7,
  top: 6,
  bottom: -6,
  near: 0.1,
  far: 26,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.015;
sun.shadow.bias = -0.00025;
sun.shadow.radius = 3;
const ground = new T.Mesh(
  new T.PlaneGeometry(100, 100),
  new T.MeshStandardMaterial({ color: 0xdeaf8c }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.31;
ground.receiveShadow = true;
scene.add(ground);
player.position.set(start[0], 0, start[1]);
player.rotation.y = 0.34;
const eye = new T.PerspectiveCamera(70, 1, 0.025, 26);
const interior = interiorRenderer(renderer, eye);
let camera = eye,
  first = true,
  azimuth = innerWidth < innerHeight ? 0.93 : 1.1,
  tilt = -0.197,
  look = null;
const view = document.querySelector("#view");
function switchView() {
  first = !first;
  if (overview) map.click();
}
view.onclick = switchView;
const keys = new Set(),
  map = document.querySelector("#map"),
  room = document.querySelector("#room"),
  pad = document.querySelector("#pad");
let overview = false,
  zoom = 0,
  stick = null,
  sx = 0,
  sy = 0;
map.onclick = () => {
  overview = !overview;
  map.classList.toggle("on", overview);
  map.setAttribute("aria-pressed", overview);
};
let heading = 0.47,
  goal = 0.47;
const turn = document.querySelector("#turn");
turn.onclick = () => {
  if (overview) map.click();
  if (first) azimuth += Math.PI / 2;
  else goal += Math.PI / 2;
};
onkeydown = (e) => {
  if (e.code === "Escape") {
    closeModal();
    return;
  }
  if (e.code === "KeyB" && !e.repeat && !modalActive()) {
    showBag();
    return;
  }
  if (modalActive()) return;
  if (e.code === "KeyV" && !e.repeat) switchView();
  if (e.code === "KeyM" && !e.repeat) map.click();
  if (e.code === "KeyR" && !e.repeat) turn.click();
  keys.add(e.code);
};
onkeyup = (e) => keys.delete(e.code);
function release() {
  stick = null;
  sx = sy = 0;
  pad.removeAttribute("style");
  pad.firstElementChild.style.transform = "";
}
onblur = () => {
  look = null;
  keys.clear();
  release();
};
const canvas = renderer.domElement;
initDoors(player, () => camera, canvas);
canvas.onpointerdown = (e) => {
  if (
    first &&
    !overview &&
    (e.pointerType === "mouse" || e.clientX > innerWidth * 0.45)
  ) {
    canvas.setPointerCapture(e.pointerId);
    look = e;
    return;
  }
  if (stick) return;
  canvas.setPointerCapture(e.pointerId);
  stick = e;
  pad.style.cssText =
    "display:block;left:" +
    (e.clientX - 60) +
    "px;top:" +
    (e.clientY - 60) +
    "px";
};
canvas.onpointermove = (e) => {
  if (look?.pointerId === e.pointerId) {
    const sensitivity = 3.15 / Math.max(450, Math.min(innerHeight, innerWidth));
    azimuth -= (e.clientX - look.clientX) * sensitivity;
    tilt = T.MathUtils.clamp(
      tilt - (e.clientY - look.clientY) * sensitivity,
      -1.43,
      1.33,
    );
    look = e;
    return;
  }
  if (stick?.pointerId !== e.pointerId) return;
  let x = e.clientX - stick.clientX,
    y = e.clientY - stick.clientY,
    k = Math.max(44, Math.hypot(x, y));
  sx = x / k;
  sy = y / k;
  pad.firstElementChild.style.transform =
    "translate(" + sx * 42 + "px," + sy * 42 + "px)";
};
canvas.onlostpointercapture = (e) => {
  if (stick?.pointerId === e.pointerId) release();
  if (look?.pointerId === e.pointerId) look = null;
};
const sound = document.querySelector("#sound");
let audio;
sound.onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    let beat = 0;
    const note = () => {
      if (audio.state !== "running") return;
      const scale = [
        64, 67, 71, 74, 72, 71, 67, 62, 60, 64, 67, 71, 69, 67, 64, 59, 57, 60,
        64, 67, 69, 72, 71, 67, 62, 66, 69, 72, 71, 69, 66, 62,
      ];
      const t = audio.currentTime;
      for (const midi of [
        scale[beat % 32],
        ...(beat % 4 ? [] : [[48, 43, 45, 43][((beat / 8) | 0) % 4]]),
      ]) {
        const a = audio.createOscillator(),
          v = audio.createGain();
        a.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        v.gain.setValueAtTime(0, t);
        v.gain.linearRampToValueAtTime(0.065, t + 0.025);
        v.gain.exponentialRampToValueAtTime(0.0001, t + 1.68);
        a.connect(v).connect(audio.destination);
        a.start();
        a.stop(t + 1.7);
      }
      beat++;
    };
    note();
    setInterval(note, 350);
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  const on = audio.state === "running";
  sound.classList.toggle("on", on);
  sound.setAttribute("aria-pressed", on);
  document.querySelector("#mute").style.display = on ? "none" : "";
};
onresize = () => renderer.setSize(innerWidth, innerHeight);
onresize();
const clock = new T.Clock();
const held = (...codes) => Number(codes.some((c) => keys.has(c)));
let lastActivity = 0,
  stride = 0;
function wake() {
  lastActivity = performance.now();
}
for (const event of [
  "pointerdown",
  "pointerup",
  "keydown",
  "resize",
  "focus",
  "visibilitychange",
  "webglcontextrestored",
])
  window.addEventListener(event, wake);
function frame() {
  const dt = Math.min(clock.getDelta(), 0.065);
  const inside = first && !overview;
  if (modalActive()) {
    keys.clear();
    look = null;
    if (stick) release();
    drawGift(renderer, dt);
    wake();
    return;
  }
  if (keys.size || stick || look || !inside || glowing()) wake();
  if (inside && performance.now() - lastActivity > 1550 && lastActivity !== 0)
    return;
  if (first) zoom = overview ? 1 : 0;
  camera = inside ? eye : modelCamera;
  player.visible = marker.visible = !inside;
  document.body.classList.toggle("inside", inside);
  view.setAttribute("aria-pressed", String(inside));
  if (inside) {
    azimuth += (held("KeyJ") - held("KeyL")) * dt * 1.85;
    tilt = T.MathUtils.clamp(
      tilt + (held("KeyI") - held("KeyK")) * dt * 1.35,
      -1.43,
      1.33,
    );
  }
  zoom += ((overview ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 8));
  heading = T.MathUtils.damp(heading, goal, 10, dt);
  if (Math.abs(heading - goal) < 0.0001) {
    heading = goal = goal % (Math.PI * 2);
  }
  const signed = Math.atan2(Math.sin(heading), Math.cos(heading));
  const yaw = inside ? azimuth : signed * (1 - zoom),
    pitch = 0.68 + zoom * 0.57,
    c = Math.cos(yaw),
    s = Math.sin(yaw);
  const u = held("KeyD", "ArrowRight") - held("KeyA", "ArrowLeft") + sx,
    v = held("KeyS", "ArrowDown") - held("KeyW", "ArrowUp") + sy;
  const dx = u * c + v * s,
    dz = v * c - u * s;
  const p = player.position,
    k =
      (held("ShiftLeft", "ShiftRight") ? 3.1 : 1.72) /
      Math.max(1, Math.hypot(dx, dz));
  if (dx || dz) {
    move(p, dx * k * dt, dz * k * dt);
    const delta = Math.atan2(dx, dz) - player.rotation.y;
    player.rotation.y +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(1, dt * 19);
  }
  animate(dt, clock.elapsedTime, k * Math.hypot(dx, dz));
  const label = roomAt(p.x, p.z);
  if (room.textContent !== label) room.textContent = label;
  cutaway(p.x, p.z, zoom > 0.5, s, c, inside);
  const selected = updateDoors(p, dt, zoom > 0.5, s, c, inside);
  questFrame(p, overview, inside, s, c, selected);
  sun.visible = ground.visible = !inside;
  renderer.shadowMap.enabled = !inside;
  if (inside) {
    eye.aspect = innerWidth / innerHeight;
    eye.fov = T.MathUtils.clamp(77 - 12 * (eye.aspect - 1), 59, 88);
    if (dx || dz) stride += dt * 8;
    eye.position.set(p.x, 1.54 + Math.sin(stride) * 0.009, p.z);
    eye.rotation.set(tilt, azimuth, 0, "YXZ");
    eye.updateProjectionMatrix();
    interior.draw();
  } else {
    interior.hide();
    const aspect = innerWidth / innerHeight,
      h =
        T.MathUtils.lerp(
          Math.max(5.15, 3.75 / aspect),
          Math.max(8.6, 11.9 / aspect),
          zoom,
        ) / 2;
    Object.assign(camera, {
      left: -aspect * h,
      right: aspect * h,
      top: h,
      bottom: -h,
    });
    camera.updateProjectionMatrix();
    const target = new T.Vector3(p.x, 1.02, p.z).lerp(
      new T.Vector3(3.625, 0.64, 3.25),
      zoom,
    );
    camera.position
      .set(s * Math.cos(pitch), Math.sin(pitch), c * Math.cos(pitch))
      .multiplyScalar(20)
      .add(target);
    camera.lookAt(target);
    marker.quaternion.copy(camera.quaternion);
    renderer.render(scene, camera);
  }
  inspect(renderer, overview ? null : selected);
}
renderer.setAnimationLoop(frame);
setTimeout(wake, 0);
if (import.meta.env.DEV)
  window.pose = (a, t) => {
    azimuth = a;
    tilt = t;
    wake();
  };
