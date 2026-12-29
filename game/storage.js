import * as T from "three";
import { group, box, tube, ball, batch, scene, texture } from "./art.js";
import { roomAt, clearanceChecks, radius, valid } from "./layout.js";

export const compartments = [];
const cream = 0xfaf7ed,
  dark = 0x373443,
  steel = 0x979898;
const colors = [0xe57655, 0x79a78d, 0xf3cb79, 0x82a6bb, 0xe7d4be];

// Coordinates describe the centre of the front face. Local +z points out of the cabinet.
function cabinet(
  room,
  name,
  x,
  y,
  z,
  w,
  h,
  depth,
  style,
  angle = 0,
  color = cream,
) {
  const frame = group(scene, x, y, z);
  frame.rotation.y = angle;
  const shell = group(frame);
  const drawer = style === "drawer",
    lid = style === "lid",
    fridge = style === "chill" || style === "freeze";
  const hinge = lid
    ? group(frame, 0, h / 2, -depth + 0.075)
    : group(frame, drawer ? 0 : -w / 2, 0, 0);
  const panel = group(hinge, drawer || lid ? 0 : w / 2, 0, 0);
  const thickness = 0.026;
  const inner = fridge ? 0xe4f3fc : 0xdccab7;
  for (const sign of [-1, 1]) {
    box(
      shell,
      (sign * (w - thickness)) / 2,
      0,
      -depth / 2,
      thickness,
      h,
      depth,
      color,
      0.005,
    );
    if (!lid || sign < 0)
      box(
        shell,
        0,
        (sign * (h - thickness)) / 2,
        -depth / 2,
        w,
        thickness,
        depth,
        color,
        0.005,
      );
  }
  box(shell, 0, 0, -depth + 0.013, w, h, 0.026, inner, 0.004);
  if (lid) {
    tube(shell, 0, 0.346, -depth / 2, 0.301, 0.029, dark);
    tube(shell, 0, 0.366, -depth / 2, 0.258, 0.02, 0x85919e);
    box(shell, 0, 0.478, -0.055, w, 0.08, 0.11, dark);
    for (let i = 0; i < 6; i++)
      ball(
        shell,
        -0.22 + i * 0.09,
        0.524,
        -0.053,
        0.027,
        0.007,
        0.019,
        i === 5 ? colors[0] : cream,
      );
    box(panel, 0, 0.021, 0.3, w, 0.05, 0.609, dark);
    box(panel, 0, 0.05, 0.3, w - 0.088, 0.019, 0.516, 0x71879b);
    box(panel, 0, 0.066, 0.526, 0.339, 0.026, 0.031, steel);
  } else {
    box(
      panel,
      0,
      0,
      0,
      w - 0.007,
      h - 0.012,
      fridge ? 0.062 : 0.036,
      color,
      0.012,
    );
    if (fridge) {
      const n = style === "chill" ? 3 : 1;
      for (let j = 0; j < n; j++) {
        const level = -h / 2 + 0.063 + (j * h) / n;
        box(shell, 0, level, -0.359, w - 0.066, 0.032, 0.506, 0xb2d5df);
        for (let i = 0; i < 4; i++) {
          const x = -0.267 + i * 0.173;
          if (j === 0)
            box(
              shell,
              x,
              level + 0.124,
              -0.269,
              0.141,
              0.211,
              0.203,
              colors[(j + i) % 5],
            );
          else {
            tube(
              shell,
              x,
              level + 0.125,
              -0.267,
              0.059,
              0.218,
              colors[(j + i) % 5],
            );
            tube(shell, x, level + 0.249, -0.267, 0.027, 0.052, cream);
          }
        }
      }
      box(
        panel,
        0.338,
        style === "chill" ? 0.425 : -0.194,
        0.04,
        0.029,
        0.257,
        0.045,
        dark,
      );
      box(panel, 0, -h * 0.26, -0.081, w - 0.132, 0.128, 0.115, 0x9ebcc6);
      if (style === "chill") {
        box(panel, 0, 0.169, 0.035, 0.434, 0.503, 0.019, cream);
        const calendar = texture((c, n) => {
          c.fillStyle = "#384983";
          c.fillRect(0, 0, n, n);
          c.fillStyle = "#fff9f5";
          c.fillRect(27, 25, n - 54, n - 50);
          c.fillStyle = "#20202a";
          c.font = "bold 57px sans-serif";
          c.fillText("2026", 65, 94);
          c.font = "26px sans-serif";
          c.fillText("DECEMBER", 262, 92);
          for (let j = 0; j < 7; j++) {
            c.fillStyle = j === 0 ? "#bb3938" : "#232536";
            c.font = "bold 18px sans-serif";
            c.fillText("SMTWTFS"[j], 67 + j * 62, 153);
            for (let k = 0; k < 5; k++) {
              const day = k * 7 + j - 1;
              if (day < 1 || day > 31) continue;
              c.font = "22px sans-serif";
              c.fillText(String(day), 60 + j * 62, 207 + k * 59);
            }
          }
        });
        box(
          panel,
          0,
          0.169,
          0.05,
          0.43,
          0.501,
          0.002,
          new T.MeshStandardMaterial({ map: calendar }),
          0,
        );
      } else
        for (let i = 0; i < 4; i++)
          ball(
            panel,
            -0.278 + i * 0.176,
            0.106 + 0.048 * Math.sin(i * 4),
            0.039,
            0.047,
            0.048,
            0.02,
            colors[i],
          );
    } else if (drawer) {
      const d = depth * 0.84;
      box(panel, 0, -h * 0.37, -d / 2, w - 0.081, 0.021, d, inner);
      for (const i of [-1, 1])
        box(
          panel,
          i * (w / 2 - 0.053),
          -0.026,
          -d / 2,
          0.022,
          h * 0.634,
          d,
          color,
        );
      box(panel, 0, -0.026, -d, w - 0.077, h * 0.634, 0.023, color);
      box(panel, 0, h * 0.14, 0.028, w * 0.346, 0.032, 0.033, 0xb4a699);
      for (let i = 0; i < 3; i++)
        box(
          panel,
          0,
          -h * 0.26 + h * 0.125 * i,
          -d * 0.43,
          w * 0.62,
          h * 0.135,
          d * 0.57,
          colors[(i + compartments.length) % 5],
          0.023,
        );
    } else if (style === "oven") {
      box(panel, -0.027, 0, 0.019, w - 0.096, h - 0.069, 0.016, dark);
      box(panel, w * 0.407, 0, 0.037, 0.023, h * 0.68, 0.029, steel);
      tube(shell, 0, -0.122, -0.201, 0.132, 0.022, cream);
    } else {
      const levels = style === "shoe" ? 4 : 2;
      for (let j = 0; j < levels; j++) {
        const level = -h / 2 + 0.038 + (h * j) / levels;
        box(
          shell,
          0,
          level,
          -depth * 0.53,
          w - 0.048,
          0.022,
          depth * 0.784,
          inner,
        );
        if (style === "shoe") {
          for (let s of [-1, 1])
            ball(
              shell,
              s * 0.085,
              level + 0.079,
              -0.156,
              0.065,
              0.071,
              0.122,
              colors[j],
            );
        } else
          for (let i = 0; i < 3; i++)
            tube(
              shell,
              (i - 1) * w * 0.251,
              level + 0.101,
              -depth * 0.416,
              0.045,
              0.18,
              colors[(j + i) % 5],
            );
      }
      if (style === "mirror")
        box(panel, 0, 0, 0.019, w - 0.054, h - 0.054, 0.016, 0x9bb1bc);
      box(
        panel,
        w * 0.267,
        y > 1.5 ? -h * 0.36 : h * 0.355,
        0.026,
        0.121,
        0.029,
        0.035,
        0x98684b,
      );
    }
  }
  batch(shell);
  batch(panel);
  if (fridge) {
    panel.children[0].material.roughness = 0.37;
    shell.children[0].material.roughness = 0.44;
  }
  const nx = Math.sin(angle),
    nz = Math.cos(angle);
  compartments.push({
    room,
    name,
    x,
    z,
    w,
    depth,
    frame,
    hinge,
    shell,
    mesh: panel.children[0],
    nx,
    nz,
    drawer,
    lid,
    open: false,
    progress: 0,
    reach: drawer ? depth * 0.65 : lid || y > 1.67 ? 0 : w,
  });
}

export function buildStorage() {
  cabinet(
    "주방",
    "냉장실",
    4.45,
    0.664,
    0.84,
    0.85,
    1.265,
    0.77,
    "chill",
    0,
    steel,
  );
  cabinet(
    "주방",
    "냉동실",
    4.45,
    1.68,
    0.84,
    0.85,
    0.732,
    0.77,
    "freeze",
    0,
    steel,
  );
  for (let i = 0; i < 5; i++) {
    const x = 5.16 + i * 0.48;
    if (i === 3)
      for (let k = 0; k < 3; k++)
        cabinet(
          "주방",
          "주방 서랍 " + (k + 1) + "단",
          x,
          0.162 + k * 0.284,
          0.712,
          0.467,
          0.28,
          0.63,
          "drawer",
        );
    else
      cabinet(
        "주방",
        "하부장 " + (i + 1),
        x,
        0.444,
        0.712,
        0.469,
        0.843,
        0.63,
        "cupboard",
      );
    const low = i < 3 ? 1.694 : 1.83;
    cabinet(
      "주방",
      "상부장 " + (i + 1),
      x,
      (low + 2.43) / 2,
      0.49,
      0.469,
      2.43 - low,
      0.41,
      "cupboard",
    );
  }
  cabinet("주방", "전자레인지", 5.17, 1.138, 0.582, 0.49, 0.361, 0.44, "oven");
  for (let i = 0; i < 4; i++)
    cabinet(
      "안방",
      "안방 서랍 " + (i + 1) + "단",
      3.389,
      0.164 + i * 0.261,
      5.79,
      0.587,
      0.258,
      0.587,
      "drawer",
      Math.PI,
      0x403b46,
    );
  for (let i = 0; i < 3; i++) {
    cabinet(
      "현관",
      "신발장 " + (i + 1),
      7.715 + i * 0.434,
      0.677,
      2.733,
      0.427,
      1.306,
      0.347,
      "shoe",
    );
    for (let j = 0; j < 1 + (i % 2); j++)
      cabinet(
        "작은방",
        "수납함 " + (i + 1) + (i === 1 ? (j ? " 위" : " 아래") : ""),
        7.18 + i * 0.56,
        0.221 + j * 0.44,
        5.78,
        0.517,
        0.434,
        0.58,
        "drawer",
        Math.PI,
        i ? cream : 0xe3a874,
      );
  }
  cabinet(
    "화장실",
    "세면대 하부장",
    5.093,
    0.39,
    5.73,
    0.61,
    0.743,
    0.453,
    "cupboard",
    -Math.PI / 2,
    0x75a685,
  );
  cabinet(
    "화장실",
    "거울 수납장",
    5.423,
    1.595,
    5.73,
    0.646,
    0.786,
    0.146,
    "mirror",
    -Math.PI / 2,
    steel,
  );
  cabinet(
    "베란다",
    "세탁기 뚜껑",
    -0.678,
    0.51,
    5.632,
    0.73,
    1.02,
    0.768,
    "lid",
    Math.PI,
    0xc8ced5,
  );
}
function local(d, x, z) {
  return [
    (x - d.x) * d.nz - (z - d.z) * d.nx,
    (x - d.x) * d.nx + (z - d.z) * d.nz,
  ];
}
export function nearbyStorage(p) {
  const room = roomAt(p.x, p.z);
  return compartments
    .filter((d) => {
      if (room !== d.room) return false;
      const [u, v] = local(d, p.x, p.z);
      return (
        v > 0 &&
        Math.abs(u) < d.w / 2 + 0.43 &&
        Math.hypot(u, v) < (d.w > 0.8 ? 1.43 : 1.24)
      );
    })
    .sort(
      (a, b) =>
        Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z),
    );
}
function swept(d, x, z) {
  if (!d.reach) return false;
  const [u, v] = local(d, x, z);
  return (
    v > 0 &&
    Math.abs(u) < d.w / 2 + radius + 0.028 &&
    v < d.reach + radius + 0.043
  );
}
clearanceChecks.push((x, z) =>
  compartments.some((d) => (d.open || d.progress > 0) && swept(d, x, z)),
);
export function toggleStorage(d, p) {
  if (d.progress !== Number(d.open)) return false;
  if (!d.open && swept(d, p.x, p.z)) {
    // Check every step before making room for the drawer, even in narrow hallways.
    let x = p.x,
      z = p.z;
    while (swept(d, x, z)) {
      x += d.nx * 0.035;
      z += d.nz * 0.035;
      if (!valid(x, z)) return false;
    }
    p.x = x;
    p.z = z;
  }
  d.open = !d.open;
  return true;
}
export function updateStorage(p, dt, active, s, c, overview, inside) {
  for (const d of compartments) {
    d.progress = T.MathUtils.clamp(
      d.progress + (d.open ? 1 : -1) * dt * 2.85,
      0,
      1,
    );
    const t = d.progress ** 2 * (3 - 2 * d.progress);
    if (d.lid) d.hinge.rotation.x = -1.49 * t;
    else if (d.drawer) d.hinge.position.z = d.reach * t;
    else d.hinge.rotation.y = -Math.PI * 0.5 * t;
    const visible =
      d.room !== "화장실" || roomAt(p.x, p.z) === "화장실" || overview;
    d.frame.visible = inside || visible;
    const fade = (d.x - p.x) * s + (d.z - p.z) * c;
    const inFront =
      !inside &&
      !overview &&
      fade > 0 &&
      fade < 1.55 &&
      Math.abs((d.x - p.x) * c - (d.z - p.z) * s) < d.w / 2 + 0.16;
    for (const mesh of [d.mesh, d.shell.children[0]]) {
      const m = mesh.material;
      m.transparent = true;
      m.opacity = inFront ? (active === d ? 0.65 : 0.25) : 1;
      m.depthWrite = !inFront;
    }
    d.mesh.material.color.lerp(
      active === d ? accent : neutral,
      1 - Math.exp(-dt * 14),
    );
  }
}
const accent = new T.Color(0xffbc8a),
  neutral = new T.Color(0xffffff);
