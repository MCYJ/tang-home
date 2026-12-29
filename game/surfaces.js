import * as T from "three";
import { box, ball, tube, texture, group } from "./art.js";
let seed = 161;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
function pattern(draw, n = 512) {
  const map = texture(draw, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  return map;
}
function speckle(c, n, count) {
  for (let i = 0; i < count; i++) {
    c.fillStyle = random() < 0.5 ? "#03030221" : "#ffffff24";
    c.fillRect(random() * n, random() * n, 1 + random(), 1.4);
  }
}
const cloth = pattern((c, n) => {
  c.fillStyle = "#eee";
  c.fillRect(0, 0, n, n);
  for (let i = 0; i < n; i += 3) {
    c.fillStyle = "#8888885c";
    c.fillRect(0, i, n, 1);
    c.fillRect(i, 0, 1, n);
  }
  speckle(c, n, 44000);
});
const wood = pattern((c, n) => {
  c.fillStyle = "#eedfd0";
  c.fillRect(0, 0, n, n);
  for (let y = 0; y < n; y++) {
    const shade = random() * 26;
    c.fillStyle = "rgba(66,27,3," + shade / 200 + ")";
    for (let x = 0; x < n; x += 2)
      c.fillRect(
        x,
        y +
          2 * Math.sin((6.283 * x) / n + Math.sin(y * 0.041)) +
          1.2 * Math.sin((12.566 * x) / n + y * 0.021),
        2,
        1.22,
      );
  }
  speckle(c, n, 17000);
});
const stone = pattern((c, n) => {
  c.fillStyle = "#b7b5b3";
  c.fillRect(0, 0, n, n);
  speckle(c, n, 188000);
});
export const granite = new T.MeshStandardMaterial({
  map: stone,
  roughness: 0.33,
  bumpMap: stone,
  bumpScale: 0.001,
});
export const fabric = (c) =>
  new T.MeshStandardMaterial({
    map: cloth,
    color: c,
    roughness: 0.94,
    bumpMap: cloth,
    bumpScale: 0.00055,
    side: T.DoubleSide,
  });
export const walnut = new T.MeshStandardMaterial({
  map: wood,
  color: 0x9b6444,
  bumpMap: wood,
  bumpScale: 0.001,
  roughness: 0.47,
});
export const chrome = new T.MeshStandardMaterial({
  metalness: 0.8,
  roughness: 0.235,
  color: 0xe4e7ec,
});
function add(g, geo, material) {
  const o = new T.Mesh(
    geo,
    material.isMaterial
      ? material
      : new T.MeshStandardMaterial({ color: material }),
  );
  g.add(o);
  return o;
}
export function line(g, points, r, material) {
  const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)));
  return add(g, new T.TubeGeometry(path, points.length * 4, r, 7), material);
}
function surface(g, mat, xs, ys, fn) {
  const geom = new T.PlaneGeometry(1, 1, xs, ys),
    p = geom.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setXYZ(i, ...fn(p.getX(i) + 0.5, 0.5 - p.getY(i)));
  geom.computeVertexNormals();
  return add(g, geom, mat);
}
const drape = pattern((c, n) => {
  c.fillStyle = "#898482";
  c.fillRect(0, 0, n, n);
  for (let i = 0; i < 11; i++) {
    const x = random() * n,
      y = random() * n;
    for (let k = 0; k < 7; k++) {
      const a = (k * Math.PI) / 3.5;
      c.fillStyle = "#fdfbf67c";
      c.beginPath();
      c.ellipse(x + Math.sin(a) * 14, y + Math.cos(a) * 14, 7, 16, -a, 0, 6.29);
      c.fill();
    }
  }
  speckle(c, n, 55000);
});
drape.repeat.set(2, 3);
export function curtain(g) {
  const net = new T.MeshStandardMaterial({
    map: drape,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.71,
    roughness: 0.94,
  });
  const shape = (u, v) => [
    0.139 + 0.055 * Math.cos(u * 65 + v * 0.64) + 0.008 * Math.sin(u * 148),
    2.39 - v * 2.338 + 0.012 * Math.sin(u * 63),
    0.46 + 1.44 * u + 0.1 * Math.sin(2 * v),
  ];
  surface(g, net, 134, 20, shape);
  for (const v of [0.025, 0.976, 1])
    line(
      g,
      Array.from({ length: 63 }, (_, i) => shape(i / 62, v)),
      0.004,
      0xb3aca5,
    );
}
const coats = [
  0x708896, 0xcac6bc, 0x242436, 0x46523e, 0x231e29, 0x323342, 0x171922,
].map(fabric);
export function coat(g, i, h) {
  const fabricColor = coats[i % 7],
    tau = Math.PI * 2;
  const puffer = i % 3 === 0 || i === 1;
  const wrinkles = (u, v) =>
    0.005 * Math.sin(13 * u + 3 * v) +
    0.005 * Math.sin(9 * u + v * 4) +
    0.003 * Math.sin(24 * v + u * 3) -
    (puffer
      ? 0.014 * Math.pow(0.5 + 0.5 * Math.cos(v * 54 + Math.sin(2 * u)), 5)
      : 0);
  g.rotation.y = 0.19 * Math.sin(i * 4);
  const body = (a, v) => {
    const u = a * tau,
      f = wrinkles(u, v),
      t = 1.526 - v * h;
    const w = 0.108 + 0.121 * Math.min(1, v * 7) - 0.034 * v;
    return [
      (0.076 + f + 0.01 * v) * Math.sin(u) + 0.01 * Math.sin(v * 8 + i),
      t + 0.019 * Math.cos(4 * u) * v * v,
      (w + f) * Math.cos(u),
    ];
  };
  surface(g, fabricColor, 36, puffer ? 62 : 33, body);
  for (const s of [-1, 1]) {
    surface(g, fabricColor, 16, 38, (a, v) => {
      const u = a * tau,
        f = wrinkles(u, v) * 0.8;
      return [
        (0.064 + f) * Math.sin(u) + 0.017 * Math.sin(4 * v + i),
        1.414 - 0.643 * v + 0.025 * Math.cos(u),
        s * (0.189 + 0.085 * v) + (0.073 + f) * Math.cos(u),
      ];
    });
    ball(g, 0, 1.415, s * 0.184, 0.068, 0.055, 0.075, fabricColor);
    ball(g, 0, 0.77, s * 0.274, 0.057, 0.032, 0.067, fabricColor);
  }
  ball(g, 0, 1.517, 0, 0.084, 0.062, 0.125, fabricColor);
  line(
    g,
    [
      [0, 1.52, 0],
      [0, 1.609, 0],
      [0, 1.67, 0.029],
      [0, 1.702, 0],
      [0, 1.665, -0.031],
    ],
    0.006,
    chrome,
  );
  line(
    g,
    Array.from({ length: 28 }, (_, j) => body(0, j / 27)),
    0.004,
    0x24262b,
  );
  box(g, 0, 1.369, 0.232, 0.011, 0.042, 0.007, chrome);
}
export function bedding(g) {
  const map = pattern((c, n) => {
    c.fillStyle = "#93b9dd";
    c.fillRect(0, 0, n, n);
    for (let i = -512; i < 1024; i += 64)
      for (let y = 0; y < n; y++) {
        c.fillStyle = "#6288ad88";
        c.fillRect(i + y, y, 2, 1);
        c.fillRect(i - y, y, 2, 1);
        c.fillStyle = "#d5e4ff99";
        c.fillRect(i + y + 3, y, 1, 1);
        c.fillRect(i - y + 3, y, 1, 1);
      }
    speckle(c, n, 60000);
  });
  map.repeat.set(2.6, 3);
  const textile = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.005,
    side: T.DoubleSide,
  });
  surface(g, textile, 74, 82, (u, v) => {
    const x = (u - 0.5) * 1.846,
      z = 0.946 - 2.26 * v + 0.044 * Math.sin(11 * u);
    const edge = Math.max(0, Math.abs(x) - 0.79);
    return [
      x - Math.sign(x) * edge * 0.51,
      0.64 +
        0.01 * Math.sin(x * 17 + z * 3) +
        0.009 * Math.sin(z * 26 + x * 12) -
        edge * 1.61 -
        Math.max(0, -z - 1.136) * 1.25,
      Math.max(-1.218, z),
    ];
  });
  for (let s of [-1, 1]) {
    const pillow = group(g, s * 0.389, 0.714, 0.72);
    pillow.rotation.y = s * 0.135;
    const f = fabric(s > 0 ? 0x94b6a3 : 0xfff8dd);
    surface(pillow, f, 38, 24, (u, v) => {
      const h = (Math.sin(u * Math.PI) * Math.sin(v * Math.PI)) ** 0.44;
      return [
        (u - 0.5) * 0.735,
        0.115 * h +
          0.015 * Math.sin(18 * u + 3 * v) +
          0.006 * Math.sin(59 * u) * (1 - h),
        (0.5 - v) * 0.456,
      ];
    });
    box(pillow, 0, -0.055, 0, 0.695, 0.115, 0.422, f, 0.054);
  }
  surface(g, fabric(0xfefaf4), 84, 72, (u, v) => {
    const x = u - 0.5,
      z = v - 0.5;
    const edge = (1 - (2 * x) ** 8) * (1 - (2 * z) ** 8);
    const t =
      Math.sin(23 * x + 2.5 * Math.sin(8 * z)) * 0.044 +
      Math.sin(z * 28 + x * 13) * 0.026 +
      0.015 * Math.cos(z * 55 + x * 41);
    return [
      -0.217 + 1.13 * x + 0.055 * Math.sin(9 * z),
      0.667 + edge * (0.125 + t + 0.046 * Math.cos(7 * z)),
      -0.192 - 1.24 * z + 0.28 * x + 0.04 * Math.sin(13 * x),
    ];
  });
}
export function display(g, x, y, z, w, h) {
  const map = texture((c, n) => {
    c.fillStyle = "#101a28";
    c.fillRect(0, 0, n, n);
    c.fillStyle = "#192438";
    c.fillRect(0, 0, 187, n);
    c.fillStyle = "#283348";
    c.fillRect(0, 0, n, 55);
    c.font = "22px monospace";
    c.fillStyle = "#d9edf7";
    c.fillText("EXPLORER         index.ts     components    ×", 14, 35);
    const lines = [
      'import { scene, camera } from "./studio"',
      "const world = new Scene()",
      "export function update(time) {",
      "    const delta = clock.getDelta()",
      "    if (active) render(world, camera)",
      "    requestAnimationFrame(update)",
      "}",
      "// Build the lighting pass",
      "const { width, height } = viewport",
      "const frame = new WebGLRenderTarget()",
      "renderer.setSize(width, height)",
      "",
    ];
    for (let j = 0; j < 36; j++) {
      const yy = 85 + j * 26;
      c.font = "16px monospace";
      c.fillStyle = "#77929f";
      c.fillText("  " + (j + 1), 186, yy);
      c.fillStyle = ["#fd999a", "#c4b3ff", "#9de9e4", "#e8ca7e"][j % 4];
      c.fillText(lines[(j + Math.round(x * 2) + 12) % 12], 247, yy);
      c.fillStyle = "#97a6ba";
      c.fillText(
        [
          "> assets",
          "  styles",
          "  index.html",
          "> components",
          "  viewport.ts",
          "  render.ts",
          "  scene.ts",
          "  index.ts",
        ][j % 8],
        20,
        yy,
      );
    }
    c.fillStyle = "#318aca";
    c.fillRect(0, n - 34, n, 34);
    if (w > 1) {
      c.fillStyle = "#d9e0e8";
      c.fillRect(676, 61, 339, 810);
      c.fillStyle = "#384260";
      c.fillRect(697, 89, 296, 296);
      for (let i = 0; i < 17; i++) {
        c.fillStyle = i % 4 ? "#8d9cb0" : "#49536a";
        c.fillRect(698, 425 + i * 24, 90 + random() * 184, 10);
      }
    }
  }, 1024);
  box(g, x, y, z, w, h, 0.029, 0x19191e, 0.007);
  box(
    g,
    x,
    y,
    z + 0.015,
    w - 0.022,
    h - 0.028,
    0.001,
    new T.MeshBasicMaterial({ map, color: new T.Color(1.48, 1.48, 1.48) }),
    0,
  );
}
export function can(g, x, y, z, color = 0xbd302b) {
  tube(g, x, y + 0.085, z, 0.05, 0.159, color);
  for (const h of [0.007, 0.165]) tube(g, x, y + h, z, 0.048, 0.009, chrome);
  ball(g, x + 0.012, y + 0.171, z, 0.016, 0.002, 0.009, 0x1b1914);
  for (let i = 0; i < 3; i++)
    tube(g, x, y + 0.052 + i * 0.012, z, 0.0504, 0.004, 0xf8ecde);
}
