import { locked, progress } from "./progress.js";
// Metres, with +z toward the bedrooms. Bounds are shared by floors and navigation.
export const rooms = [
  ["거실", 0, 0, 4, 3.1],
  ["주방", 4, 0, 7.4, 3.1],
  ["복도", 3.85, 3.1, 6, 4.45],
  ["복도", 6, 3.1, 7.4, 3.7],
  ["안방", 0, 3.1, 3.85, 6.5],
  ["화장실", 3.85, 4.45, 5.65, 6.5],
  ["작은방", 6, 3.7, 8.9, 6.5],
  ["현관", 7.4, 2.3, 8.9, 3.7],
  ["다용도실", 7.4, 1, 8.9, 2.3],
  ["베란다", -1.65, 0, 0, 3.25],
  ["베란다", -1.3, 3.25, 0, 6.5],
];
export const roomAt = (x, z) =>
  rooms.find(([, a, b, c, d]) => x >= a && z >= b && x <= c && z <= d)?.[0];
export const walls = [
  [-1.65, 0, 7.4, 0],
  [-1.65, 0, -1.65, 3.25, "glass"],
  [-1.65, 3.25, -1.3, 3.25],
  [-1.3, 3.25, -1.3, 6.5, "glass"],
  [-1.3, 6.5, 5.65, 6.5],
  [0, 0, 0, 1.75, "glass"],
  [0, 2.79, 0, 3.1, "glass"],
  [0, 3.1, 0, 6.5, "bedWindow"],
  [0, 3.1, 3.85, 3.1],
  [3.85, 3.1, 3.85, 3.24],
  [3.85, 4.23, 3.85, 6.5],
  [3.85, 4.45, 4, 4.45],
  [4.95, 4.45, 6, 4.45],
  [5.65, 4.45, 5.65, 6.5],
  [6, 3.7, 6, 6.5],
  [6, 6.5, 8.9, 6.5],
  [6, 3.7, 6.12, 3.7],
  [7.09, 3.7, 8.9, 3.7],
  [8.9, 1, 8.9, 2.72],
  [8.9, 3.61, 8.9, 4.3],
  [8.9, 4.3, 8.9, 6, "glass"],
  [8.9, 6, 8.9, 6.5],
  [7.4, 0, 7.4, 1.23],
  [7.4, 2.13, 7.4, 2.755],
  [7.4, 1, 8.9, 1],
  [7.4, 2.3, 8.9, 2.3],
];
export const start = [3.82, 2.16];
export const radius = 0.19;
export const obstacles = walls.map(([a, b, c, d]) => [
  a - 0.055,
  b - 0.055,
  c + 0.055,
  d + 0.055,
]);
export function block(x, z, w, d) {
  obstacles.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
}
block(8.9, 3.165, 0.11, 0.89);
export const clearanceChecks = [];
export function valid(x, z) {
  return (
    roomAt(x, z) !== undefined &&
    !clearanceChecks.some((check) => check(x, z)) &&
    !doors.some((d) => blockedByDoor(d, x, z)) &&
    !obstacles.some(
      ([a, b, c, d]) =>
        Math.max(a - x, 0, x - c) ** 2 + Math.max(b - z, 0, z - d) ** 2 <
        radius ** 2,
    )
  );
}
export function move(pos, dx, dz) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.045);
  for (let i = 0; i < n; i++) {
    if (valid(pos.x + dx / n, pos.z)) pos.x += dx / n;
    if (valid(pos.x, pos.z + dz / n)) pos.z += dz / n;
  }
}

// Local u runs along the closed leaf. v points into the room it swings into.
export const doors = [
  { name: "안방", x: 3.85, z: 3.24, length: 0.99, side: true },
  { name: "화장실", x: 4, z: 4.45, length: 0.95 },
  { name: "작은방", x: 6.12, z: 3.7, length: 0.97 },
  { name: "거실 베란다", x: 0, z: 1.75, length: 1.04, side: true, slide: -1 },
  {
    name: "현관 커튼",
    x: 7.4,
    z: 2.755,
    length: 0.945,
    side: true,
    slide: -1,
    curtain: true,
  },
  {
    name: "주방 커튼",
    x: 7.4,
    z: 1.23,
    length: 0.9,
    side: true,
    slide: -1,
    curtain: true,
  },
  { name: "현관", x: 8.815, z: 2.72, length: 0.89, side: true, front: true },
].map((d) => ({ ...d, open: false, progress: 0 }));
function local(d, x, z) {
  return d.side
    ? [z - d.z, (d.x - x) * (d.front ? -1 : 1)]
    : [x - d.x, z - d.z];
}
export function nearestDoor(p, facing) {
  return nearbyDoors(p, facing)[0];
}
export function nearbyDoors({ x, z }, facing = () => true) {
  const choices = [];
  for (const d of doors) {
    const [u, v] = local(d, x, z);
    if (!facing(d)) continue;
    if (u < -0.055 || u > d.length + 0.055) continue;
    const r = Math.hypot(u - d.length / 2, v);
    if (r < (v > 0 && !d.slide ? 1.37 : 1.04)) choices.push({ d, r });
  }
  return choices.sort((a, b) => a.r - b.r).map((o) => o.d);
}
function touches(u, v, length) {
  return Math.hypot(Math.max(-u, 0, u - length), v) < radius + 0.039;
}
export function inSweep(d, x, z) {
  const [u, v] = local(d, x, z);
  return (
    touches(u, v, d.length) ||
    (!d.slide &&
      (touches(v, u, d.length) ||
        (u >= 0 && v >= 0 && Math.hypot(u, v) < d.length + radius + 0.04)))
  );
}
export function blockedByDoor(d, x, z) {
  const [u, v] = local(d, x, z);
  if (d.progress !== Number(d.open)) return inSweep(d, x, z);
  return d.open ? !d.slide && touches(v, u, d.length) : touches(u, v, d.length);
}
export function toggleDoor(d, p) {
  if (!d || d.progress !== Number(d.open) || inSweep(d, p.x, p.z)) return false;
  if (locked(d)) {
    if (!progress.key) return false;
    progress.unlocked = true;
  }
  d.open = !d.open;
  return true;
}
export function stepDoors(dt) {
  for (const d of doors)
    d.progress = Math.min(
      1,
      Math.max(0, d.progress + (d.open ? 1 : -1) * dt * 3.35),
    );
}
