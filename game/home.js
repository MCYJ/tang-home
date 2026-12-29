import { buildStorage } from "./storage.js";
import { lesPaul, faceRug } from "./details.js";
import * as T from "three";
import {
  scene,
  group,
  box,
  ball,
  tube,
  shadow,
  texture,
  glow,
  batch,
} from "./art.js";
import { rooms, walls, block } from "./layout.js";
const cream = 0xf8f5ef,
  wood = 0xb67148,
  oak = 0xe3a874,
  dark = 0x423039,
  black = 0x302936,
  blue = 0x72acbf,
  red = 0xe85848,
  gold = 0xfab34f,
  sage = 0x75a685,
  white = 0xfffefa;
const palette = [red, blue, cream, gold, sage, 0xa181a1];
const fixed = group(scene),
  cuts = [],
  tall = [];
let seed = 17;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function floor(tile) {
  const map = texture((c, n) => {
    c.fillStyle = tile ? "#dbcebf" : "#b9aa98";
    c.fillRect(0, 0, n, n);
    let s = tile ? 128 : 64;
    for (let y = 0; y < n; y += s)
      for (
        let x = tile ? 0 : -Math.floor(rand() * 250);
        x < n;
        x += tile ? 128 : 330
      ) {
        c.fillStyle = tile
          ? ["#b8b4aa", "#c1bbb2", "#bcb6ae"][Math.floor(rand() * 3)]
          : ["#ece7df", "#f0eae3", "#e5dfd7", "#efe7dd", "#ede8df"][
              Math.floor(rand() * 5)
            ];
        c.fillRect(x + 1, y + 1, tile ? 125 : 329, s - 2);
        if (!tile)
          for (let i = 0; i < 36; i++) {
            c.fillStyle = rand() < 0.5 ? "#8874670e" : "#fff8e329";
            c.fillRect(
              x + rand() * 240,
              y + rand() * s,
              rand() * 94,
              1 + rand() * 2,
            );
          }
      }
  }, 1024);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(1 / (tile ? 3.2 : 4), 1 / (tile ? 3.2 : 4));
  return new T.MeshStandardMaterial({ map });
}
const plank = floor(false),
  tile = floor(true);
for (const [name, a, b, c, d] of rooms) {
  const mat =
    name === "화장실"
      ? new T.MeshStandardMaterial({ map: tile.map, color: 0x6a6670 })
      : ["베란다", "다용도실", "현관"].includes(name)
        ? tile
        : plank;
  const floorGeo = new T.PlaneGeometry(c - a, d - b)
    .rotateX(-Math.PI / 2)
    .translate((a + c) / 2, 0, (b + d) / 2);
  const { position, uv } = floorGeo.attributes;
  for (let i = 0; i < 4; i++) uv.setXY(i, position.getX(i), position.getZ(i));
  const m = new T.Mesh(floorGeo, mat);
  m.receiveShadow = true;
  scene.add(m);
  box(fixed, (a + c) / 2, -0.15, (b + d) / 2, c - a, 0.295, d - b, wood, 0.01);
}
const glowStar = glow(0xffeabc),
  night = glow(0x526488);
for (const [a, b, c, d, type] of walls) {
  const x = (a + c) / 2,
    z = (b + d) / 2,
    side = a === c,
    len = c - a + d - b + 0.1;
  const base = group(fixed, x, 0, z),
    g = group(scene, x, 0, z);
  base.rotation.y = g.rotation.y = side ? Math.PI / 2 : 0;
  box(base, 0, 0.084, 0, len, 0.17, 0.15, white);
  box(base, 0, 0.18, 0, len, 0.045, 0.155, cream);
  shadow(base, 0, 0, len * 1.48, 0.45);
  cuts.push({ g, side, x, z });
  if (type) {
    box(g, 0, 1.31, 0, len, 2.32, 0.06, night);
    for (let i = 0; i < 22; i++)
      ball(
        g,
        (rand() - 0.5) * len,
        0.34 + rand() * 2,
        0.036,
        0.009,
        0.009,
        0.009,
        glowStar,
      );
    for (let i of [-1, 0, 1])
      box(g, i * (len / 2 - 0.04), 1.32, 0, 0.075, 2.4, 0.14, cream);
    for (let y of [0.25, 2.46]) box(g, 0, y, 0, len, 0.11, 0.19, cream);
    if (a === 0 && b === 0) {
      for (let s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const pos = s * (len / 2 - 0.045 - j * 0.077);
          box(
            g,
            pos,
            1.3,
            0.145,
            0.118,
            2.36,
            0.115,
            j % 2 ? 0x827f85 : 0xaaa5aa,
            0.05,
          );
        }
      box(g, 0, 2.52, 0.14, len + 0.1, 0.065, 0.07, wood);
    }
  } else {
    box(g, 0, 1.34, 0, len, 2.34, 0.12, 0xf7f3ec);
    if (a === 3.85 && b === 4.23) {
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++)
          box(
            g,
            0.862 - i * 0.405,
            0.465 + j * 0.438,
            0.066,
            0.397,
            0.43,
            0.018,
            (i + j) % 2 ? 0xe2dace : 0xded6ce,
            0.005,
          );
    }
    box(g, 0, 2.49, 0, len, 0.105, 0.17, white);
    box(g, 0, 0.235, 0, len, 0.075, 0.145, white);
  }
  batch(g);
}
function item(x, z, w, d, high = false, rot = 0) {
  block(x, z, w, d);
  shadow(fixed, x, z, w * 1.55 + 0.27, d * 1.55 + 0.27);
  const g = group(high ? scene : fixed, x, 0, z);
  g.rotation.y = rot;
  if (high) tall.push({ g, x, z, w, d, h: high });
  return g;
}
function rug(x, z, w, d, c) {
  box(fixed, x, 0.013, z, w, 0.021, d, c, 0.01);
  for (const s of [-1, 1]) {
    box(
      fixed,
      x,
      0.025,
      z + s * (d / 2 - 0.065),
      w - 0.09,
      0.005,
      0.017,
      cream,
    );
    for (let j = 0; j < w * 14; j++)
      box(
        fixed,
        x - w / 2 + 0.05 + j * 0.07,
        0.015,
        z + (s * d) / 2,
        0.03,
        0.014,
        0.09,
        cream,
        0,
      );
  }
}
function plant(p, x, y, z, s = 1) {
  const g = group(p, x, y, z);
  g.scale.setScalar(s);
  tube(g, 0, 0.12, 0, 0.12, 0.24, 0xdd7854, 0.155);
  tube(g, 0, 0.23, 0, 0.163, 0.055, cream);
  tube(g, 0, 0.26, 0, 0.139, 0.01, dark);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      k = i < 6 ? 0.15 : 0.073;
    const o = ball(
      g,
      k * Math.sin(a),
      i < 6 ? 0.4 : 0.52,
      k * Math.cos(a),
      0.081,
      0.22,
      0.05,
      [sage, 0x468663, 0x92b965][i % 3],
    );
    o.rotation.order = "YXZ";
    o.rotation.y = a;
    o.rotation.x = i < 6 ? 0.86 : 0.4;
  }
}
function books(g, x, y, z, n) {
  for (let i = 0; i < n; i++) {
    let h = 0.17 + rand() * 0.13;
    box(g, x + i * 0.064, y + h / 2, z, 0.058, h, 0.16, palette[i % 6], 0.006);
    box(g, x + i * 0.064, y + 0.06, z + 0.081, 0.054, 0.018, 0.005, white, 0);
  }
}
function bear(g, x, y, z, s = 1) {
  let b = group(g, x, y, z);
  b.scale.setScalar(s);
  ball(b, 0, 0.11, 0, 0.12, 0.13, 0.1, oak);
  ball(b, 0, 0.26, 0, 0.15, 0.13, 0.12, oak);
  for (const i of [-1, 1]) {
    ball(b, i * 0.107, 0.35, 0, 0.055, 0.055, 0.04, wood);
    ball(b, i * 0.052, 0.27, 0.116, 0.012, 0.014, 0.01, black);
    ball(b, i * 0.086, 0.055, 0.065, 0.055, 0.055, 0.06, oak);
  }
  ball(b, 0, 0.225, 0.114, 0.055, 0.039, 0.024, cream);
  ball(b, 0, 0.24, 0.14, 0.018, 0.013, 0.01, dark);
}
function shelf(g, w, n) {
  for (let i = 0; i <= n; i++)
    box(g, 0, 0.08 + i * 0.36, 0, w, 0.045, 0.34, wood);
  for (let s of [-1, 1])
    box(g, s * (w / 2 - 0.02), 0.08 + n * 0.18, 0, 0.04, n * 0.36, 0.34, wood);
  for (let i = 0; i < n; i++)
    books(g, -w / 2 + 0.09, 0.105 + i * 0.36, 0, Math.floor(w * 10));
  bear(g, 0, 0.1 + n * 0.36, 0, 0.82);
}
function rack(x, z, w, rot = 0, tiers = 1) {
  const g = item(
    x,
    z,
    rot ? 0.54 : w,
    rot ? w : 0.54,
    tiers === 2 ? 2.18 : 1.72,
    rot,
  );
  for (let s of [-1, 1]) {
    box(
      g,
      s * (w / 2 - 0.03),
      tiers === 2 ? 1.08 : 0.84,
      0,
      0.04,
      tiers === 2 ? 2.16 : 1.65,
      0.04,
      dark,
    );
    box(g, s * (w / 2 - 0.03), 0.05, 0, 0.065, 0.07, 0.51, dark);
  }
  for (let level = 0; level < tiers; level++) {
    const rail = group(g, 0, tiers === 2 ? 0.014 + level * 1.043 : 0, 0);
    if (tiers === 2) rail.scale.y = 0.646;
    box(rail, 0, 1.66, 0, w, 0.043, 0.043, dark);
    for (let i = 0; i < Math.floor(w / 0.16) - 1; i++) {
      const k = group(rail, -w / 2 + 0.15 + i * 0.16, 0, 0);
      const c = [
          0x7596a1,
          cream,
          0x434960,
          0x6c7757,
          0x372e3c,
          0xed9568,
          0x636583,
        ][(i + level * 3) % 7],
        h = 0.86 + rand() * 0.35;
      tube(k, 0, 1.59, 0, 0.014, 0.15, gold);
      box(k, 0, 1.53 - h / 2, 0, 0.17, h, 0.41, c, 0.065);
      for (let s of [-1, 1])
        box(k, 0, 1.19, s * 0.22, 0.158, 0.68, 0.14, c, 0.062).rotation.x =
          -s * 0.13;
      box(k, 0, 1.52, 0, 0.14, 0.11, 0.23, c, 0.04);
    }
  }
}
// Living room
const ac = item(0.45, 0.42, 0.58, 0.58, 2, Math.PI / 4);
box(ac, 0, 1, 0, 0.45, 2, 0.46, white, 0.11);
for (let y of [1.25, 1.73]) {
  tube(ac, 0, y, 0.228, 0.193, 0.03, 0xb9c6cd).rotation.x = Math.PI / 2;
  tube(ac, 0, y, 0.244, 0.17, 0.03, cream).rotation.x = Math.PI / 2;
}
const desk = item(1.64, 0.44, 1.66, 0.72);
for (let s of [-1, 1])
  for (let t of [-1, 1])
    box(desk, s * 0.73, 0.37, t * 0.27, 0.055, 0.74, 0.06, dark);
box(desk, 0, 0.76, 0, 1.69, 0.09, 0.74, wood, 0.03);
box(desk, 0, 0.812, 0.1, 1.19, 0.018, 0.48, dark);
box(desk, 0, 1, -0.24, 0.08, 0.4, 0.07, black);
function screen(g, x, y, z, w, h) {
  box(g, x, y, z, w, h, 0.055, black, 0.025);
  box(g, x, y, z + 0.03, w - 0.047, h - 0.055, 0.008, glow(0x354565));
  for (let i = 0; i < 6; i++)
    box(
      g,
      x - w * 0.39 + (i % 3) * 0.03 + w * 0.15,
      y + h * (0.32 - 0.12 * i),
      z + 0.036,
      w * (0.14 + rand() * 0.34),
      0.012,
      0.005,
      glow([0xffa59d, 0xa4dbdd, 0xffdb8e][i % 3]),
      0,
    );
  box(g, x + w * 0.28, y, z + 0.036, w * 0.26, h * 0.62, 0.004, glow(0x5276a1));
}
screen(desk, 0.09, 1.25, -0.176, 1.02, 0.52);
const stand = group(desk, -0.59, 0, 0.045);
stand.rotation.y = 0.38;
box(stand, 0, 0.833, 0, 0.36, 0.023, 0.26, 0xc4c8cc);
box(stand, 0, 0.981, -0.084, 0.085, 0.29, 0.036, 0x9499a0);
screen(stand, 0, 1.265, 0, 0.425, 0.298);
const laptop = group(stand, 0, 1.041, 0.115);
laptop.rotation.x = 0.62;
box(laptop, 0, 0, 0, 0.431, 0.029, 0.286, 0xbac1ca);
box(laptop, 0, 0.017, -0.037, 0.39, 0.009, 0.152, black);
for (let j = 0; j < 5; j++)
  for (let i = 0; i < 12; i++)
    box(
      laptop,
      -0.174 + i * 0.0315,
      0.023,
      -0.096 + j * 0.029,
      0.027,
      0.004,
      0.023,
      0x555666,
      0,
    );
box(laptop, 0, 0.017, 0.088, 0.132, 0.004, 0.078, 0x94989c);
for (let i = 0; i < 4; i++) bear(desk, -0.16 + i * 0.118, 0.821, -0.062, 0.34);
box(desk, 0.1, 0.84, 0.2, 0.52, 0.035, 0.17, cream);
for (let i = 0; i < 12; i++)
  for (let j = 0; j < 4; j++)
    box(
      desk,
      -0.132 + i * 0.042,
      0.863,
      0.14 + j * 0.039,
      0.036,
      0.012,
      0.034,
      i === 11 ? red : 0xbac5cb,
      0.004,
    );
ball(desk, 0.5, 0.856, 0.2, 0.052, 0.035, 0.074, white);
screen(desk, 0.097, 0.993, 0.068, 0.516, 0.287);
for (let i = 0; i < 4; i++)
  box(
    desk,
    0.686,
    0.84 + 0.048 * i,
    -0.093,
    0.284,
    0.046,
    0.354,
    [black, 0x495372, black, 0x667386][i],
  ).rotation.y = i * 0.055;
bear(desk, -0.24, 0.822, -0.02, 0.45);
function chair(x, z) {
  const g = item(x, z, 0.51, 0.5, 1.05);
  tube(g, 0, 0.24, 0, 0.043, 0.45, dark);
  for (let i = 0; i < 5; i++) {
    let a = i * 1.257;
    box(
      g,
      0.13 * Math.sin(a),
      0.06,
      0.13 * Math.cos(a),
      0.047,
      0.062,
      0.27,
      dark,
    ).rotation.y = a;
  }
  box(g, 0, 0.49, 0, 0.51, 0.12, 0.51, 0x464358, 0.056);
  box(g, 0, 0.77, 0.22, 0.5, 0.63, 0.11, 0x434459, 0.05).rotation.x = 0.12;
  box(g, 0, 1.14, 0.26, 0.34, 0.15, 0.1, dark, 0.045);
  for (let s of [-1, 1]) box(g, s * 0.245, 0.66, 0, 0.045, 0.19, 0.32, dark);
}
chair(1.45, 1.1);
rack(3.25, 0.4, 1.36);
shelf(item(0.69, 2.8, 0.92, 0.35, 1.24, Math.PI), 0.92, 3);
const table = item(2, 2.67, 1.27, 0.55);
box(table, 0, 0.355, 0, 1.3, 0.075, 0.57, cream, 0.035);
for (let s of [-1, 1])
  for (let t of [-1, 1])
    box(table, s * 0.54, 0.17, t * 0.19, 0.055, 0.34, 0.055, wood);
books(table, -0.5, 0.394, 0.03, 4);
box(table, 0.18, 0.412, 0, 0.31, 0.035, 0.23, blue).rotation.y = 0.24;
tube(table, 0.46, 0.48, 0.1, 0.066, 0.174, red);
tube(table, 0.46, 0.569, 0.1, 0.055, 0.005, dark);
const vacuum = item(3.32, 2.84, 0.31, 0.305, 1.15);
box(vacuum, 0, 0.071, 0, 0.31, 0.125, 0.275, black);
tube(vacuum, 0, 0.702, 0, 0.03, 1.25, dark);
tube(vacuum, 0, 1.17, 0, 0.089, 0.34, black);
box(vacuum, 0.077, 1.35, 0, 0.21, 0.062, 0.083, black);
const intercom = group(scene, 2.85, 1.42, 3.006);
box(intercom, 0, 0, 0, 0.29, 0.29, 0.068, white);
box(intercom, 0.035, 0.015, -0.035, 0.14, 0.113, 0.012, black);
box(intercom, -0.094, 0, -0.059, 0.062, 0.26, 0.052, cream);

// Kitchen
const folding = item(3.348, 1.151, 0.608, 0.608);
tube(folding, 0, 0.649, 0, 0.315, 0.045, white);
for (let i of [-1, 1])
  for (let j of [-1, 1])
    box(folding, 0.163 * i, 0.325, 0, 0.017, 0.734, 0.023, black).rotation.x =
      0.535 * j;
for (let i = 0; i < 3; i++)
  box(
    folding,
    0.094,
    0.688 + i * 0.033,
    -0.042,
    0.26,
    0.031,
    0.181,
    [white, blue, cream][i],
  ).rotation.y = i * 0.239;
tube(folding, -0.157, 0.789, 0.087, 0.055, 0.23, red);
tube(folding, -0.157, 0.907, 0.087, 0.055, 0.008, 0xaaaaaa);
item(4.45, 0.46, 0.85, 0.78);
const kit = item(6.12, 0.39, 2.41, 0.67);
buildStorage();
box(kit, 0, 0.91, 0, 2.46, 0.085, 0.71, 0xc6b5a0);
box(kit, 0, 1.334, -0.311, 2.43, 0.74, 0.04, 0x92aca7);
for (let i = -5; i <= 5; i++)
  box(kit, i * 0.215, 1.331, -0.286, 0.009, 0.726, 0.009, cream, 0);
for (let i = 0; i < 4; i++)
  box(kit, 0, 1 + i * 0.2, -0.285, 2.42, 0.009, 0.009, cream, 0);
box(kit, 0, 1.666, 0.052, 2.33, 0.022, 0.027, glow(0xffef9b));
box(kit, -0.22, 0.953, 0.027, 0.78, 0.025, 0.44, 0xbecdd0);
box(kit, -0.22, 0.967, 0.027, 0.69, 0.02, 0.36, 0x647583);
tube(kit, -0.22, 1.13, -0.173, 0.021, 0.35, dark);
box(kit, -0.22, 1.3, -0.055, 0.046, 0.05, 0.27, dark);
box(kit, -0.22, 1.25, 0.06, 0.045, 0.095, 0.045, dark);
// Stainless range hood
box(kit, 0.765, 1.698, 0.018, 0.838, 0.237, 0.61, 0x959ba4);
box(kit, 0.765, 1.59, 0.044, 0.87, 0.091, 0.69, 0x494a53);
box(kit, 0.765, 1.57, 0.391, 0.865, 0.02, 0.01, glow(0xffefba));
for (let i = 0; i < 4; i++)
  ball(
    kit,
    0.985 + i * 0.049,
    1.61,
    0.394,
    0.013,
    0.012,
    0.009,
    i === 3 ? red : white,
  );
box(kit, 0.79, 0.958, 0, 0.63, 0.025, 0.51, black);
tube(kit, 0.73, 1.09, 0, 0.19, 0.23, red);
tube(kit, 0.73, 1.213, 0, 0.211, 0.042, cream);
ball(kit, 0.73, 1.26, 0, 0.052, 0.047, 0.052, dark);
for (let s of [-1, 1])
  box(kit, 0.73 + s * 0.216, 1.14, 0, 0.09, 0.048, 0.08, dark);
box(kit, -0.955, 1.447, -0.055, 0.503, 0.265, 0.426, 0xab936f);
for (let i = 0; i < 4; i++)
  tube(
    kit,
    0.207 + i * 0.09,
    1.086,
    -0.128,
    0.039,
    0.266,
    [white, sage, dark, red][i],
  );
const cart = item(8.564, 1.651, 0.425, 0.668, 0.902, -Math.PI / 2);
for (let y of [0.147, 0.496, 0.834]) {
  box(cart, 0, y, 0, 0.664, 0.101, 0.401, 0x777784);
  for (let j = 0; j < 5; j++)
    tube(cart, -0.244 + j * 0.12, y + 0.14, 0.032, 0.046, 0.177, palette[j]);
}
for (let j of [-1, 1])
  for (let k of [-1, 1]) {
    box(cart, j * 0.29, 0.472, k * 0.167, 0.021, 0.837, 0.023, dark);
    ball(cart, j * 0.29, 0.054, k * 0.167, 0.053, 0.053, 0.019, black);
  }
const hallMirror = group(scene, 5.43, 0.92, 4.341);
box(hallMirror, 0, 0, 0, 0.403, 1.817, 0.046, wood);
box(hallMirror, 0, 0, -0.027, 0.363, 1.76, 0.013, 0xa2b8c6);
const laundry = item(5.057, 4.064, 0.433, 0.421);
tube(laundry, 0, 0.174, 0, 0.183, 0.337, 0x726871, 0.233);
for (let i = 0; i < 3; i++)
  box(
    laundry,
    0,
    0.35 + i * 0.047,
    0,
    0.378,
    0.079,
    0.26,
    [dark, 0xb8c0c8, white][i],
    0.032,
  ).rotation.y = i * 0.421;
faceRug(fixed);
for (let i = 0; i < 3; i++)
  tube(kit, -0.94 + i * 0.111, 1.038, 0.19, 0.05, 0.17, palette[i]);
const shoe = item(8.15, 2.56, 1.34, 0.36, 1.34);
plant(shoe, 0.32, 1.34, 0, 0.62);
rug(8.2, 3.27, 0.82, 0.54, blue);
item(-0.678, 6.015, 0.73, 0.768);
// Bedroom
const bed = item(1.538, 5.512, 2.47, 1.676, false, -Math.PI / 2);
box(bed, 0, 0.225, 0, 1.71, 0.41, 2.43, wood, 0.06);
// Open headboard with two display cubbies
box(bed, 0, 0.685, 1.164, 1.72, 1.24, 0.076, 0x804934);
for (let y of [0.907, 1.284]) box(bed, 0, y, 1.046, 1.743, 0.054, 0.302, wood);
for (let x of [-0.83, 0, 0.83])
  box(bed, x, 1.097, 1.039, 0.044, 0.368, 0.27, wood);
for (let i = 0; i < 8; i++) {
  const figure = group(bed, -0.685 + i * 0.195, 0.935, 0.975);
  figure.rotation.y = Math.PI;
  bear(figure, 0, 0, 0, 0.39 + (i % 3) * 0.056);
}
for (let i = 0; i < 5; i++)
  tube(bed, -0.668 + i * 0.103, 1.393, 1.015, 0.036, 0.154, palette[i]);
tube(bed, 0.856, 0.992, 0.581, 0.018, 0.935, white);
box(bed, 0.856, 1.505, 0.717, 0.039, 0.044, 0.324, white).rotation.x = -0.39;
box(bed, 0.732, 1.452, 0.482, 0.304, 0.049, 0.072, white).rotation.y = -0.26;
box(bed, 0, 0.492, 0, 1.66, 0.22, 2.34, white, 0.09);
box(bed, 0, 0.63, -0.338, 1.71, 0.26, 1.73, blue, 0.12);
for (let i = -3; i <= 3; i++)
  box(bed, i * 0.212, 0.76, -0.338, 0.018, 0.006, 1.54, 0x9ed7db);
box(bed, 0, 0.752, 0.352, 1.73, 0.16, 0.27, 0xafd5dc, 0.075);
for (let s of [-1, 1])
  box(
    bed,
    s * 0.396,
    0.707,
    0.78,
    0.698,
    0.22,
    0.42,
    s === 1 ? sage : cream,
    0.104,
  ).rotation.y = s * 0.086;
// Rippled white comforter folded toward the wall
const quilt = new T.PlaneGeometry(1, 1, 36, 36);
const points = quilt.attributes.position;
for (let i = 0; i < points.count; i++) {
  const u = points.getX(i),
    v = points.getY(i);
  const edge = (1 - Math.pow(2 * u, 8)) * (1 - Math.pow(2 * v, 8));
  const folds =
    Math.cos(22 * u + 3 * Math.sin(6 * v)) * 0.038 +
    Math.sin(v * 28 + u * 11) * 0.018;
  points.setXYZ(
    i,
    -0.354 + 0.816 * u + 0.045 * Math.sin(9 * v),
    0.766 + edge * (0.136 + folds + 0.067 * Math.cos(7 * v)),
    -0.31 - 1.07 * v + 0.156 * u + 0.039 * Math.sin(13 * u),
  );
}
quilt.computeVertexNormals();
bed.add(new T.Mesh(quilt, new T.MeshStandardMaterial({ color: 0xfffdf5 })));
ball(bed, 0.362, 0.838, 0.044, 0.297, 0.088, 0.221, 0xafafc1);

const figures = item(0.31, 4.688, 0.326, 0.423, 1.03, Math.PI / 2);
for (let i = 0; i < 4; i++) {
  box(figures, 0, 0.094 + i * 0.258, 0, 0.45, 0.035, 0.316, wood);
  for (let j = 0; j < 3; j++)
    bear(figures, -0.137 + j * 0.138, 0.114 + i * 0.258, 0, 0.34);
}
for (let i of [-1, 1])
  box(figures, i * 0.218, 0.484, 0, 0.025, 0.83, 0.319, wood);
const guitar = item(0.335, 3.461, 0.317, 0.464, 1.43, 1.01);
guitar.rotation.z = -0.128;
lesPaul(guitar);
item(3.389, 6.092, 0.605, 0.593);
const fan = item(3.044, 4.81, 0.433, 0.433, false, -1.99);
tube(fan, 0, 0.04, 0, 0.213, 0.08, cream);
tube(fan, 0, 0.39, 0, 0.03, 0.71, white);
tube(fan, 0, 0.77, 0, 0.254, 0.13, cream).rotation.x = Math.PI / 2;
for (let i = 0; i < 3; i++) {
  let a = i * 2.094;
  ball(
    fan,
    0.115 * Math.sin(a),
    0.77 + 0.115 * Math.cos(a),
    0.07,
    0.075,
    0.12,
    0.018,
    blue,
  ).rotation.z = -a;
}
ball(fan, 0, 0.77, 0.11, 0.062, 0.062, 0.035, cream);
for (let j = 0; j < 15; j++) {
  const a = (j * Math.PI) / 15;
  box(fan, 0, 0.77, 0.106, 0.008, 0.497, 0.008, 0xccccd2, 0).rotation.z = a;
}
const bedAC = group(scene);
box(bedAC, 0.898, 2.06, 3.325, 1.04, 0.37, 0.36, white, 0.06);
box(bedAC, 0.898, 1.98, 3.509, 0.87, 0.072, 0.012, dark);
bear(fixed, 2.476, 0, 3.345, 1.1);
block(2.476, 3.345, 0.34, 0.27);

// Bathroom
const wc = item(5.28, 4.94, 0.57, 0.52);
box(wc, 0.19, 0.438, 0, 0.18, 0.77, 0.49, white, 0.048);
ball(wc, -0.042, 0.241, 0, 0.327, 0.246, 0.223, white);
ball(wc, -0.068, 0.431, 0, 0.316, 0.061, 0.216, cream);
const sink = item(5.32, 5.73, 0.51, 0.67);
ball(sink, 0, 0.775, 0, 0.284, 0.13, 0.354, white);
ball(sink, 0, 0.84, 0, 0.217, 0.081, 0.28, 0xa9c8cd);
tube(sink, 0.185, 1, 0, 0.022, 0.35, dark);
box(sink, 0.11, 1.16, 0, 0.18, 0.03, 0.032, dark);
const shower = group(scene, 4.005, 0, 5.93);
shower.rotation.y = -Math.PI / 2;
tube(shower, 0, 1.19, 0, 0.021, 1.6, 0x858697);
box(shower, 0, 1.98, -0.14, 0.046, 0.044, 0.3, dark);
tube(shower, 0, 1.95, -0.28, 0.16, 0.049, dark);
const corner = group(scene, 4.134, 0, 6.225);
block(4.134, 6.225, 0.409, 0.41);
for (let y of [0.898, 1.527]) {
  const tray = new T.Mesh(
    new T.CylinderGeometry(0.416, 0.416, 0.027, 32, 1, false, 0, Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0x6f8288 }),
  );
  tray.position.set(-0.196, y, 0.194);
  tray.rotation.y = Math.PI / 2;
  corner.add(tray);
  for (let i = 0; i < 3; i++) {
    const x = [-0.103, 0.06, -0.115][i],
      z = [0.08, 0.08, -0.101][i],
      h = 0.207 + i * 0.036;
    tube(corner, x, y + h / 2, z, 0.052, h, palette[(i + (y > 1 ? 0 : 3)) % 6]);
    tube(corner, x, y + h + 0.018, z, 0.028, 0.036, white);
  }
}
box(corner, 0.071, 0.683, -0.091, 0.203, 0.435, 0.058, 0xa4c6c3).rotation.y =
  -0.785;
// Clothes room and balcony
rack(6.4, 5.55, 1.55, -Math.PI / 2, 2);
const storage = item(8.179, 4.062, 1.183, 0.474, 1.698);
for (let x of [-0.546, 0.546])
  for (let z of [-0.199, 0.199])
    box(storage, x, 0.846, z, 0.024, 1.684, 0.024, black);
for (let j = 0; j < 5; j++) {
  box(storage, 0, 0.11 + j * 0.395, 0, 1.136, 0.035, 0.445, dark);
  for (let i = 0; i < 2; i++)
    for (let k = 0; k < 4; k++)
      box(
        storage,
        i * 0.559 - 0.278,
        0.166 + j * 0.395 + k * 0.071,
        0,
        0.449,
        0.069,
        0.352,
        [0x282738, white, 0x696f82, 0x526691, 0xd88154][(i + j + k) % 5],
        0.03,
      ).rotation.y = rand() * 0.195;
}
box(storage, -0.16, 1.106, 0.321, 0.598, 0.643, 0.143, white);
for (let x of [-0.321, 0.007])
  box(storage, x, 1.56, 0.295, 0.055, 0.309, 0.041, black);
box(storage, -0.157, 1.709, 0.295, 0.351, 0.04, 0.04, black);
box(storage, -0.159, 1.097, 0.399, 0.396, 0.059, 0.012, black).rotation.z =
  0.33;

for (let i = 0; i < 3; i++) {
  item(7.18 + 0.56 * i, 6.07, 0.52, 0.58);
}
for (let i = 0; i < 6; i++)
  box(
    fixed,
    7.78,
    0.938 + i * 0.083,
    6.062,
    0.601,
    0.093,
    0.51,
    [white, dark, 0x9999ac][i % 3],
    0.043,
  ).rotation.y = 0.12 * i;

for (let i = 0; i < 4; i++)
  plant(item(-1.23, 0.43 + i * 0.46, 0.37, 0.38), 0, 0, 0, 1 + rand() * 0.42);

batch(fixed);
for (const { g } of tall) batch(g);
export function cutaway(x, z, overview, s, c) {
  const behind = (a, b, side) =>
    side ? (x - a) * Math.sign(s) > 0.08 : (z - b) * Math.sign(c) > 0.08;
  intercom.visible = behind(0, 3.1, false) && c < 0 && !overview;
  hallMirror.visible = behind(0, 4.45, false) && c < 0 && !overview;
  corner.visible =
    overview ||
    (x > 3.85 && z > 4.45) ||
    (behind(3.85, 0, true) && behind(0, 6.5, false));
  shower.visible =
    overview ||
    (x > 3.85 && z > 4.45) ||
    (behind(3.85, 0, true) && behind(0, 6.5, false));
  bedAC.visible = behind(0, 3.1, false) && c > 0 && !overview;
  for (const wall of cuts)
    wall.g.visible = overview
      ? wall.side
        ? wall.x < -1
        : wall.z === 0
      : behind(wall.x, wall.z, wall.side);
  for (const { g, x: a, z: b, w, d, h } of tall) {
    const depth = (a - x) * s + (b - z) * c;
    const lateral = (a - x) * c - (b - z) * s;
    g.visible =
      overview ||
      !(
        depth > 0 &&
        depth < (h - 0.57) * 1.19 + (w * Math.abs(s) + d * Math.abs(c)) * 0.5 &&
        Math.abs(lateral) < (w * Math.abs(c) + d * Math.abs(s)) * 0.5 + 0.11
      );
  }
}
