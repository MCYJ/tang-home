import { locked, progress } from "./progress.js";
import { notify, modalActive, hitItem } from "./quest.js";
import { fabric } from "./surfaces.js";
import { nearbyStorage, toggleStorage, updateStorage } from "./storage.js";
import * as T from "three";
import { group, box, ball, scene, batch } from "./art.js";
import {
  doors,
  nearbyDoors,
  toggleDoor,
  inSweep,
  stepDoors,
} from "./layout.js";
const controls = document.querySelector("#action");
const text = controls.querySelector("span");
const ray = new T.Raycaster();
const models = doors.map((d) => {
  const frame = group(scene, d.x, 0, d.z);
  frame.rotation.y = d.side ? -Math.PI / 2 : 0;
  const panel = group(frame),
    w = d.length;
  const color = d.front ? 0x495b6d : 0xfaf4e6;
  if (d.curtain) {
    const cloth = new T.PlaneGeometry(w, 2.369, 112, 26),
      p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / w + 0.5,
        v = p.getY(i) / 2.369 + 0.5;
      const a = u * 14 * Math.PI + 0.27 * Math.sin(v * 4 + u * 3);
      p.setXYZ(
        i,
        u * w,
        2.369 * v + 0.025 + 0.01 * Math.sin(a) * (1 - v),
        0.048 * Math.cos(a) + 0.007 * Math.sin(2 * a),
      );
    }
    cloth.computeVertexNormals();
    panel.add(new T.Mesh(cloth, fabric(0x68686e)));
  } else if (d.slide) {
    box(panel, w / 2, 1.112, 0, w - 0.048, 2.18, 0.031, 0x232637);
    for (const x of [0.041, w - 0.041])
      box(panel, x, 1.114, 0, 0.076, 2.22, 0.068, color);
    for (const y of [0.064, 2.193])
      box(panel, w / 2, y, 0, w, 0.11, 0.072, color);
    for (const s of [-1, 1])
      box(
        panel,
        d.slide > 0 ? 0.123 : w - 0.123,
        1.05,
        s * 0.054,
        0.029,
        0.34,
        0.05,
        0x454251,
      );
  } else {
    box(panel, w / 2, 1.113, 0, w - 0.025, 2.208, 0.072, color, 0.021);
    for (const side of [-1, 1]) {
      const metal = d.front ? 0xe8b869 : 0x887669;
      for (const x of [0.125, w - 0.125])
        box(panel, x, 0.984, side * 0.042, 0.025, 1.571, 0.021, color);
      const arc = new T.Mesh(
        new T.TorusGeometry(w * 0.5 - 0.125, 0.012, 8, 44, Math.PI),
        new T.MeshStandardMaterial({ color }),
      );
      arc.position.set(w / 2, 1.769, side * 0.042);
      panel.add(arc);
      for (const y of [0.198])
        box(panel, w / 2, y, side * 0.042, w - 0.225, 0.028, 0.026, color);
      box(panel, w - 0.132, 0.962, side * 0.057, 0.079, 0.162, 0.035, metal);
      ball(panel, w - 0.132, 0.968, side * 0.087, 0.031, 0.034, 0.057, metal);
      box(panel, w - 0.205, 0.968, side * 0.132, 0.184, 0.037, 0.038, metal);
    }
  }
  batch(panel);
  const mesh = panel.children[0];
  mesh.material.transparent = true;
  mesh.material.side = d.curtain ? T.DoubleSide : T.FrontSide;
  return { d, frame, panel, mesh };
});
const cycle = document.querySelector("#cycle");
let choice,
  manualAt,
  blockedUntil = 0;
let gaze = null;
function options(p) {
  const facing = (d) => {
    if (!gaze) return true;
    const dx = d.x + (d.mesh || d.side ? 0 : d.length / 2) - p.x;
    const dz = d.z + (!d.mesh && d.side ? d.length / 2 : 0) - p.z;
    return -(gaze.s * dx + gaze.c * dz) > Math.hypot(dx, dz) * 0.14;
  };

  const door = nearbyDoors(p, facing),
    list = nearbyStorage(p).filter(facing);
  list.unshift(...door);
  if (
    !list.includes(choice) ||
    !manualAt ||
    Math.hypot(p.x - manualAt.x, p.z - manualAt.z) > 0.28
  ) {
    choice = list[0];
    manualAt = null;
    blockedUntil = 0;
  }
  return list;
}
function choose(item, p) {
  choice = item;
  manualAt = { x: p.x, z: p.z };
  blockedUntil = 0;
}
export function initDoors(player, camera, canvas) {
  function interact() {
    if (modalActive()) return;
    const p = player.position;
    options(p);
    if (!choice) return;
    if (!choice.mesh) {
      if (locked(choice) && !progress.key) {
        notify("작은방이 잠겨 있어요. 주방 서랍에서 열쇠를 찾아보세요.");
        return;
      }
      const unlocking = locked(choice);
      if (toggleDoor(choice, p) && unlocking)
        notify("열쇠로 작은방을 열었어요.");
      return;
    }
    if (choice.progress !== Number(choice.open)) return;
    if (!toggleStorage(choice, p)) {
      choose(choice, p);
      blockedUntil = performance.now() + 1550;
    } else choose(choice, p);
  }
  controls.onclick = interact;
  cycle.onclick = () => {
    const p = player.position,
      list = options(p);
    if (list.length) choose(list[(list.indexOf(choice) + 1) % list.length], p);
  };
  window.addEventListener("keydown", (e) => {
    if (modalActive()) return;
    if (e.code === "KeyQ" && !e.repeat) cycle.click();
    if (e.code === "KeyE" && !e.repeat) interact();
  });
  let start;
  canvas.addEventListener("pointerdown", (e) => (start = e));
  canvas.addEventListener("pointerup", (e) => {
    if (
      start?.pointerId !== e.pointerId ||
      Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 9
    )
      return;
    const list = options(player.position);

    ray.setFromCamera(
      new T.Vector2(
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      ),
      camera(),
    );
    if (hitItem(ray, list)) return;
    const targets = list.map(
      (d) => d.mesh || models.find((m) => m.d === d).mesh,
    );
    const hit = ray.intersectObjects(targets, false)[0];
    if (hit) {
      choose(list[targets.indexOf(hit.object)], player.position);
      interact();
    }
  });
}
export function updateDoors(p, dt, overview, s, c, inside) {
  gaze = inside ? { s, c } : null;
  stepDoors(dt);
  const list = options(p),
    active = choice;
  cycle.hidden = list.length < 2;
  if (!cycle.hidden) {
    const index = list.indexOf(choice) + 1 + "/" + list.length;
    if (cycle.lastElementChild.textContent !== index)
      cycle.lastElementChild.textContent = index;
  }
  updateStorage(p, dt, active, s, c, overview, inside);
  controls.hidden = !active;
  if (active) {
    const blocked = active.mesh
      ? performance.now() < blockedUntil
      : inSweep(active, p.x, p.z);
    const moving = active.progress !== Number(active.open);
    controls.disabled = blocked || moving;
    const label =
      active.name +
      " · " +
      (locked(active)
        ? progress.key
          ? "열쇠로 열기"
          : "잠김"
        : moving
          ? active.open
            ? "여는 중"
            : "닫는 중"
          : blocked
            ? "한 걸음 물러나기"
            : active.curtain
              ? active.open
                ? "치기"
                : "걷기"
              : active.mesh
                ? active.open
                  ? "닫기"
                  : "열기"
                : active.open
                  ? "문 닫기"
                  : "문 열기");
    if (text.textContent !== label) text.textContent = label;
  }
  for (const { d, panel, mesh } of models) {
    const t = d.progress * d.progress * (3 - 2 * d.progress);
    if (d.curtain) {
      panel.scale.x = 1 - 0.825 * t;
      panel.position.x = d.name === "주방 커튼" ? d.length * 0.825 * t : 0;
    } else if (d.slide) {
      panel.position.x = d.slide * t * (d.length - 0.02);
      panel.position.z = -0.105 * t;
    } else panel.rotation.y = (d.front ? 1 : -1) * Math.PI * 0.5 * t;
    const near = d === active;
    const front =
      !inside && (d.side ? (d.x - p.x) * s > 0 : (d.z - p.z) * c > 0);
    const opacity = overview
      ? 1
      : near
        ? front
          ? 0.62
          : 1
        : front
          ? 0.24
          : 0.92;
    mesh.material.opacity = T.MathUtils.damp(
      mesh.material.opacity,
      opacity,
      14,
      dt,
    );
    mesh.material.color.lerp(
      new T.Color(near ? 0xdb9763 : 0xffffff),
      1 - Math.exp(-dt * 13),
    );
    if (inside) mesh.material.opacity = 1;
    mesh.castShadow = !front || near;
    panel.scale.y = overview ? 0.13 : front && !near ? 0.16 : 1;
  }
  return active;
}
