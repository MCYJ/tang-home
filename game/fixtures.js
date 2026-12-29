import * as T from "three";
import { group, box, tube, ball, texture, batch, scene } from "./art.js";
import { line, chrome, fabric } from "./surfaces.js";
const white = 0xf7f7f6,
  black = 0x17181c,
  graphite = 0x34353c,
  silver = 0xa9a9ae;
// Plain nameplates. Unconfirmed brands are provisional.
export const makes = {
  vacuum: "SAMSUNG",
  fan: "Shinil",
  fridge: "SAMSUNG",
  oven: "SK magic",
  monitor: "LG",
  laptop: "MacBook Pro",
  washer: "SAMSUNG",
  tower: "SAMSUNG",
  ac: "SAMSUNG",
  intercom: "KOCOM",
  hood: "Haatz",
};
export function plate(g, name, x, y, z, w, angle = 0, bright = false) {
  const map = texture((c, n) => {
    c.fillStyle = bright ? "#f7f7f5" : "#35353a";
    c.font = "bold 120px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(name, n / 2, n / 2, 498);
  });
  const m = new T.Mesh(
    new T.PlaneGeometry(w, w * 0.69),
    new T.MeshStandardMaterial({ map, alphaTest: 0.36, roughness: 0.42 }),
  );
  m.rotation.y = angle;
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function ring(g, x, y, z, r, t, c) {
  const m = new T.Mesh(
    new T.TorusGeometry(r, t, 7, 60),
    new T.MeshStandardMaterial({ color: c }),
  );
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
export function jet(g) {
  // Charging stand, roller, swivel neck and telescopic wand.
  box(g, 0, 0.029, 0, 0.31, 0.052, 0.318, black, 0.023);
  box(g, 0, 0.589, -0.115, 0.087, 1.12, 0.064, graphite, 0.016);
  box(g, 0, 1.068, -0.085, 0.134, 0.207, 0.105, black, 0.021);
  for (let s of [-1, 1]) {
    tube(g, s * 0.096, 0.851, -0.098, 0.021, 0.315, black);
    tube(g, s * 0.096, 0.967, -0.098, 0.028, 0.094, graphite);
    box(g, s * 0.096, 0.708, -0.098, 0.065, 0.057, 0.061, graphite);
  }
  box(g, 0, 0.076, 0.116, 0.298, 0.07, 0.132, graphite, 0.02);
  tube(g, 0, 0.076, 0.167, 0.034, 0.267, 0x474653).rotation.z = Math.PI / 2;
  for (let j = 0; j < 14; j++)
    tube(g, -0.12 + j * 0.018, 0.076, 0.167, 0.0345, 0.003, silver).rotation.z =
      Math.PI / 2;
  for (const s of [-1, 1])
    tube(g, s * 0.144, 0.068, 0.155, 0.041, 0.018, black).rotation.z =
      Math.PI / 2;
  line(
    g,
    [
      [0, 0.074, 0.129],
      [0, 0.099, 0.056],
      [0, 0.146, 0.028],
      [0, 0.192, 0.026],
    ],
    0.029,
    black,
  );
  tube(g, 0, 0.525, 0.026, 0.018, 0.756, 0x4d5058);
  tube(g, 0, 0.802, 0.026, 0.022, 0.29, graphite);
  tube(g, 0, 0.947, 0.026, 0.034, 0.168, black);
  box(g, 0, 1.055, 0.026, 0.068, 0.199, 0.065, graphite, 0.021);
  box(g, 0, 1.122, -0.018, 0.088, 0.142, 0.118, black, 0.022);
  const motor = group(g, 0, 1.097, 0.124);
  tube(motor, 0, -0.046, 0, 0.043, 0.153, graphite);
  tube(motor, 0, -0.024, 0, 0.04, 0.091, 0x8b9095);
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    tube(
      motor,
      0.041 * Math.sin(a),
      -0.04,
      0.041 * Math.cos(a),
      0.006,
      0.091,
      0x56585c,
    );
  }
  const cup = tube(
    motor,
    0,
    -0.046,
    0,
    0.064,
    0.166,
    new T.MeshStandardMaterial({
      color: 0xbdc5ce,
      transparent: true,
      opacity: 0.29,
      depthWrite: false,
      roughness: 0.15,
    }),
  );
  cup.castShadow = false;
  tube(motor, 0, -0.133, 0, 0.062, 0.011, 0x7f838b);
  // Print directly on the motor collar. The UV seam faces the handle.
  const collar = texture((c, n) => {
    c.fillStyle = "#17181c";
    c.fillRect(0, 0, n, n);
    c.fillStyle = "#eeeeef";
    c.font = "bold 130px Arial";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(makes.vacuum, n / 2, n / 2, 104);
  });
  tube(
    motor,
    0,
    0.033,
    0,
    0.069,
    0.047,
    new T.MeshStandardMaterial({ map: collar, roughness: 0.48 }),
  ).rotation.y = Math.PI;
  tube(motor, 0, 0.085, 0, 0.074, 0.064, 0x949399);
  for (let i = 0; i < 80; i++) {
    const a = (i * Math.PI) / 40;
    box(
      motor,
      0.074 * Math.sin(a),
      0.087,
      0.074 * Math.cos(a),
      0.002,
      0.033,
      0.002,
      graphite,
      0,
    );
  }
  tube(motor, 0, 0.124, 0, 0.071, 0.027, black);
  line(
    g,
    [
      [0, 1.128, 0.023],
      [0, 1.234, 0.014],
      [0, 1.285, 0.04],
      [0, 1.271, 0.125],
      [0, 1.217, 0.139],
    ],
    0.022,
    black,
  );
  box(g, 0, 1.257, 0.02, 0.049, 0.046, 0.059, graphite, 0.011);

  line(
    g,
    [
      [0, 0.178, -0.114],
      [0.13, 0.027, -0.13],
      [0.22, 0.017, -0.104],
      [0.244, 0.137, -0.127],
      [0.254, 0.297, -0.136],
    ],
    0.004,
    black,
  );
}
export function pedestalFan(g) {
  const foot = tube(g, 0, 0.048, 0, 0.199, 0.068, white, 0.184);
  foot.scale.z = 1.114;
  ball(g, 0, 0.074, 0.014, 0.186, 0.024, 0.198, white);
  tube(g, 0, 0.112, -0.05, 0.048, 0.067, white);
  tube(g, 0, 0.287, -0.05, 0.026, 0.336, white);
  tube(g, 0, 0.462, -0.05, 0.029, 0.022, graphite);
  tube(g, 0, 0.55, -0.05, 0.019, 0.17, chrome);
  for (let i = -1; i <= 1; i++) {
    tube(g, i * 0.061, 0.097, 0.105, 0.019, 0.009, graphite);
    ball(g, i * 0.061, 0.103, 0.103, 0.002, 0.0015, 0.002, white);
  }
  const head = group(g, 0, 0.693, 0);
  head.rotation.x = 0.18;
  box(head, 0, -0.092, -0.064, 0.065, 0.142, 0.066, white, 0.025);
  tube(head, 0, 0, -0.102, 0.075, 0.187, white, 0.082).rotation.x = Math.PI / 2;
  ball(head, 0, 0, -0.195, 0.074, 0.074, 0.033, white);
  tube(head, 0, 0.081, -0.128, 0.012, 0.032, white);
  for (let j = 0; j < 18; j++) {
    const a = (j * Math.PI) / 9;
    box(
      head,
      0.046 * Math.sin(a),
      0.046 * Math.cos(a),
      -0.221,
      0.003,
      0.027,
      0.004,
      graphite,
      0,
    ).rotation.z = -a;
  }
  const blade = new T.Shape();
  blade.moveTo(0, 0);
  blade.bezierCurveTo(-0.053, 0.081, -0.088, 0.188, 0.012, 0.187);
  blade.bezierCurveTo(0.126, 0.174, 0.089, 0.079, 0, 0);
  const geo = new T.ExtrudeGeometry(blade, {
    depth: 0.004,
    bevelEnabled: false,
  });
  const bladeMat = new T.MeshStandardMaterial({
    color: 0xc0cede,
    roughness: 0.38,
  });
  for (let j = 0; j < 5; j++) {
    const wing = new T.Mesh(geo, bladeMat);
    wing.position.z = 0.042;
    wing.rotation.order = "ZXY";
    wing.rotation.z = j * Math.PI * 0.4;
    wing.rotation.y = 0.163;
    head.add(wing);
  }
  ring(head, 0, 0, 0.04, 0.208, 0.008, black);
  for (const sign of [-1, 1]) {
    const front = 0.04 + sign * 0.061;
    for (const r of [0.062, 0.132, 0.19])
      ring(
        head,
        0,
        0,
        front - sign * 0.043 * (r / 0.208) ** 3,
        r,
        0.0018,
        white,
      );
    for (let j = 0; j < 66; j++) {
      const a = (j * Math.PI) / 33;
      line(
        head,
        [0.046, 0.123, 0.181, 0.205].map((r) => [
          r * Math.cos(a),
          r * Math.sin(a),
          front - sign * 0.055 * (r / 0.208) ** 3,
        ]),
        0.00145,
        white,
      );
    }
  }
  tube(head, 0, 0, 0.102, 0.05, 0.012, white).rotation.x = Math.PI / 2;
  plate(head, makes.fan, 0, 0, 0.11, 0.073);
}
export function wastebasket(g) {
  tube(g, 0, 0.141, 0, 0.099, 0.274, 0xe4e0d8, 0.131);
  tube(g, 0, 0.28, 0, 0.127, 0.006, 0x36364e);
  const film = new T.CylinderGeometry(0.135, 0.141, 0.082, 64, 6, true);
  const p = film.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)),
      r = 1 + 0.038 * Math.sin(14 * a) + 0.018 * Math.cos(27 * a);
    p.setXYZ(
      i,
      p.getX(i) * r,
      p.getY(i) + 0.009 * Math.sin(a * 8) + 0.012 * Math.cos(a * 3),
      p.getZ(i) * r,
    );
  }
  film.computeVertexNormals();
  const bag = new T.Mesh(
    film,
    new T.MeshStandardMaterial({
      color: 0x7199d6,
      side: T.DoubleSide,
      roughness: 0.44,
    }),
  );
  bag.position.y = 0.27;
  g.add(bag);
  for (let i = 0; i < 8; i++)
    box(
      g,
      0.057 * Math.cos(i * 3),
      0.286 + i * 0.004,
      0.066 * Math.sin(5 * i),
      0.072,
      0.043,
      0.049,
      [0xc22f29, white, 0xd5ac52][i % 3],
      0.012,
    ).rotation.set(i * 0.44, i * 0.377, i * 0.62);
}
export const mirrorPose = { x: 5.502, y: 0.873, z: 4.191, tilt: 0.143 };
export function standingMirror() {
  const { x, y, z, tilt } = mirrorPose;
  const g = group(scene, x, y, z),
    frame = group(g);
  frame.rotation.x = tilt;
  const ash = 0xc9996d;
  box(frame, 0, 0, 0, 0.405, 1.754, 0.038, ash, 0.006);
  box(frame, 0, 0, -0.021, 0.368, 1.716, 0.006, 0x96a5af, 0.002);
  for (const s of [-1, 1]) {
    const leg = box(
      g,
      s * 0.158,
      -0.182,
      0.122,
      0.028,
      1.374,
      0.032,
      ash,
      0.006,
    );
    leg.rotation.x = -0.079;
    box(g, s * 0.158, -0.586, 0.043, 0.016, 0.015, 0.251, 0x858381);
    tube(g, s * 0.181, 0.481, 0.052, 0.017, 0.046, chrome).rotation.z =
      Math.PI / 2;
  }
  for (let j = 0; j < 3; j++)
    box(
      g,
      0,
      -0.752 + j * 0.422,
      0.166 - j * 0.033,
      0.32,
      0.035,
      0.027,
      ash,
      0.004,
    );
  const towel = fabric(0xf3f4f4);
  for (let i = 0; i < 6; i++) {
    const h = 0.248 + 0.094 * Math.cos(i);
    box(
      frame,
      -0.176 + i * 0.022,
      0.864 - h / 2,
      -0.037 + 0.01 * Math.sin(2 * i),
      0.036,
      h,
      0.025,
      towel,
      0.011,
    ).rotation.z = -0.067 * i;
  }
  box(frame, -0.118, 0.88, 0, 0.145, 0.025, 0.091, towel);
  batch(g);
  return g;
}
export function rocker(g, x, y, z, count, rotation = Math.PI) {
  const pl = group(g, x, y, z);
  pl.rotation.y = rotation;
  box(pl, 0, 0, 0, 0.105, 0.145, 0.016, 0xe4e4e1, 0.005);
  const h = 0.112 / count;
  for (let j = 0; j < count; j++) {
    const at = h * ((count - 1) / 2 - j);
    box(pl, 0, at, 0.011, 0.078, h - 0.002, 0.012, 0x96979a, 0.002);
    box(pl, 0, at, 0.018, 0.076, h - 0.004, 0.012, white, 0.003).rotation.x =
      -0.038;
    box(pl, 0.026, at, 0.024, 0.009, 0.002, 0.001, 0x7896a0, 0);
  }
}

// Draw the five figures and checked edge from the user's kitchen photo (008).
export function wallCalendar() {
  return texture((c, n) => {
    c.fillStyle = "#faf6f1";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 24; j++)
        if (Math.min(i, j, 23 - i, 23 - j) < 1.4) {
          c.fillStyle = (i + j) % 2 ? "#3c66bc" : "#24479d";
          if (i * j === 0 || i === 23 || j === 23 || (i + j) % 2)
            c.fillRect((i * n) / 24, (j * n) / 24, n / 24 + 1, n / 24 + 1);
        }
    c.textAlign = "center";
    c.fillStyle = "#332137";
    c.font = "108px Georgia";
    c.fillText("2026  ♥", 547, 162);
    const dot = (x, y, a, b, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(x, y, a, b, 0, 0, 6.284);
      c.fill();
    };
    function figure(x, y, k, bow, blue) {
      const e = (dx, dy, w, h, col) =>
        dot(x + dx * k, y + dy * k, w * k, h * k, col);
      const brown = "#46292a",
        pink = "#f2b293";
      e(-42, 64, 41, 8, brown);
      e(0, 42, 40, 42, blue ? "#253b79" : brown);
      for (let s of [-1, 1]) {
        e(21 * s, 79, 13, 8, pink);
        e(39 * s, 39, 11, 21, brown);
      }
      e(0, 31, 29, 17, "#af2543");
      e(0, 31, 24, 14, "#fff3ec");
      e(0, -10, 51, 41, brown);
      for (let i = 0; i < 56; i++) {
        const a = (6.283 * i) / 56;
        e(48 * Math.cos(a), -10 + 38 * Math.sin(a), 5, 5, brown);
      }
      for (let s of [-1, 1]) {
        e(s * 39, 2, 9, 11, pink);
        e(s * 13, 2, 20, 17, pink);
      }
      e(0, 12, 21, 11, pink);
      e(0, 5, 6, 4, brown);
      for (let s of [-1, 1]) {
        e(s * 14, -1, 3, 4, "#281c26");
        e(s * 32, -39, 14, 8, bow ? "#bb244d" : brown);
        e(22 * s, 10, 6, 3, "#df8278");
      }
      e(-12, 18, 7, 10, pink);
      e(-23, 31, 12, 15, brown);
    }
    figure(191, 278, 1.66, true, false);
    figure(795, 343, 1.07, false, false);
    figure(889, 329, 1.03, true, false);
    figure(153, 681, 1.26, true, true);
    figure(851, 784, 1.54, true, false);
    const months = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];
    for (let m = 0; m < 12; m++) {
      const x = 194 + 215 * ((m + 1) % 4),
        y = 233 + 183 * Math.floor((m + 1) / 4);
      c.fillStyle = "#32303c";
      c.font = "bold 18px Georgia";
      c.fillText(months[m], x, y);
      c.font = "14px Arial";
      const offset = new Date(Date.UTC(2026, m, 1)).getUTCDay();
      for (
        let d = 1;
        d <= new Date(Date.UTC(2026, m + 1, 0)).getUTCDate();
        d++
      ) {
        const j = offset + d - 1;
        c.fillStyle = j % 7 ? "#37303c" : "#a5394e";
        c.fillText(
          String(d),
          x + ((j % 7) - 3) * 23,
          y + 26 + Math.floor(j / 7) * 21,
        );
      }
    }
  }, 1024);
}

// Cloth falls over both faces of the chair back, with the longer end behind it.
function drape(g, y, z, w, c) {
  const geo = new T.PlaneGeometry(1, 1, 36, 30);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i);
    const a = Math.atan(v * 32);
    p.setXYZ(
      i,
      u * w + 0.012 * Math.sin(11 * v),
      y - (v < 0 ? 1.046 : 0.74) * Math.abs(v) + 0.023 * Math.cos(u * 10 + v),
      z +
        0.078 * a +
        0.023 * Math.sin(26 * u + 2 * v) +
        0.013 * Math.cos(43 * u + 5 * v),
    );
  }
  geo.computeVertexNormals();
  g.add(new T.Mesh(geo, fabric(c)));
}
export function officeChair(g, light) {
  const frame = light ? 0xe6e5df : 0x303036;
  for (let i = 0; i < 5; i++) {
    const leg = group(g);
    leg.rotation.y = i * Math.PI * 0.4;
    box(leg, 0, 0.102, 0.147, 0.044, 0.038, 0.304, frame, 0.012).rotation.x =
      0.165;
    tube(leg, 0, 0.062, 0.284, 0.016, 0.046, graphite);
    for (const side of [-1, 1])
      tube(leg, side * 0.016, 0.035, 0.296, 0.033, 0.022, black).rotation.z =
        Math.PI / 2;
  }
  tube(g, 0, 0.197, 0, 0.042, 0.202, graphite);
  tube(g, 0, 0.344, 0, 0.026, 0.149, chrome);
  box(g, 0, 0.416, 0, 0.494, 0.065, 0.489, frame, 0.03);
  box(
    g,
    0,
    0.473,
    -0.018,
    0.503,
    0.088,
    0.468,
    fabric(light ? 0x404049 : 0x24242e),
    0.042,
  );
  for (const sign of [-1, 1]) {
    const x = sign * 0.267;
    box(g, x, 0.561, 0.018, 0.044, 0.256, 0.053, frame);
    box(g, x, 0.703, -0.014, 0.086, 0.035, 0.246, light ? 0x797982 : black);
    line(
      g,
      [
        [x * 0.65, 0.421, 0.164],
        [x * 0.888, 0.541, 0.192],
        [x * 0.91, 0.711, 0.184],
        [x * 0.861, 0.964, 0.248],
        [x * 0.784, 1.081, 0.262],
      ],
      0.017,
      frame,
    );
  }
  const geo = new T.PlaneGeometry(1, 1, 26, 24);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      t = p.getY(i) + 0.5;
    p.setXYZ(
      i,
      u * (0.503 - 0.053 * t),
      0.573 + t * 0.505,
      0.222 + 0.036 * Math.cos(t * 6.29) + 0.06 * t - 0.147 * u * u,
    );
  }
  geo.computeVertexNormals();
  const mesh = fabric(light ? 0x575760 : 0x22232b);
  mesh.transparent = true;
  mesh.opacity = 0.79;
  g.add(new T.Mesh(geo, mesh));
  for (const y of [0.576, 1.078])
    line(
      g,
      [
        [-0.224, y, 0.232],
        [0, y, y > 0.75 ? 0.314 : 0.262],
        [0.224, y, 0.232],
      ],
      0.012,
      frame,
    );
  box(g, 0, 0.927, 0.305, 0.047, 0.498, 0.033, frame);
  box(g, 0, 1.167, 0.283, 0.302, 0.144, 0.078, fabric(0x25232a), 0.038);
  if (!light) {
    drape(g, 1.253, 0.251, 0.536, 0x171a2e);
    for (let i = 0; i < 3; i++)
      box(
        g,
        0,
        0.551 + i * 0.046,
        0,
        0.399,
        0.058,
        0.292,
        fabric([0x2d2d33, 0x777885, 0xc6c4c1][i]),
        0.024,
      ).rotation.y = 0.167 * i;
  }
}
export function foldingChair(g) {
  const steel = 0xb0afaa;
  for (const s of [-1, 1]) {
    for (const sign of [-1, 1])
      line(
        g,
        [
          [s * 0.204, 0.017, sign * 0.195],
          [s * 0.204, 0.241, 0],
          [s * 0.204, 0.46, -sign * 0.201],
        ],
        0.012,
        steel,
      );
    line(
      g,
      [
        [s * 0.204, 0.452, 0.165],
        [s * 0.204, 0.688, 0.227],
        [s * 0.196, 0.864, 0.243],
        [0, 0.879, 0.245],
      ],
      0.013,
      steel,
    );
  }
  box(g, 0, 0.452, 0, 0.453, 0.044, 0.417, 0x504d4d);
  box(g, 0, 0.768, 0.22, 0.424, 0.187, 0.036, 0x544c4b);
  for (let i = 0; i < 4; i++)
    box(
      g,
      0,
      0.505 + i * 0.06,
      0,
      0.431,
      0.079,
      0.341,
      fabric([black, 0x31374e, 0xd0cfca, 0x323239][i]),
      0.038,
    ).rotation.y = 0.133 * i;
  drape(g, 0.957, 0.234, 0.557, 0x161727);
  drape(g, 1.011, 0.187, 0.469, 0xc9d6e9);
  drape(g, 1.055, 0.159, 0.302, 0x55383b);
}

export function peripherals(desk) {
  const kb = group(desk, 0.098, 0.821, 0.206);
  box(kb, 0, 0.009, 0, 0.472, 0.018, 0.158, 0x55565b, 0.007);
  const layout = [
    "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ✧ ▣ 1 2 3 ⌁ ◉ − +",
    "` 1 2 3 4 5 6 7 8 9 0 - = delete ins home pg↑ num / * −",
    "tab Q W E R T Y U I O P [ ] | del end pg↓ 7 8 9 +",
    "caps A S D F G H J K L : ' enter _ _ _ 4 5 6 _",
    "shift Z X C V B N M , . ? shift _ ↑ _ 1 2 3 ↵",
    "ctrl fn opt cmd space cmd opt ctrl ← ↓ → 0 . _",
  ];
  const map = texture((c, n) => {
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#fafafa";
    c.font = "bold 31px Arial";
    c.fillText("logi", 512, 48);
    layout.forEach((row, j) => {
      const keys = row.split(" "),
        widths = keys.map(
          (k) =>
            ({
              shift: 2.5,
              space: 7,
              tab: 1.5,
              caps: 1.8,
              delete: 2,
              enter: 2.2,
              cmd: 1.5,
            })[k] || 1,
        );
      const unit = 990 / widths.reduce((a, b) => a + b);
      let x = 17;
      keys.forEach((k, i) => {
        const w = unit * widths[i],
          y = 94 + 150 * j;
        if (k !== "_") {
          c.fillStyle = "#24252a";
          c.fillRect(x, y, w - 4, 133);
          c.fillStyle = "#35363b";
          c.beginPath();
          c.ellipse(
            x + w / 2 - 2,
            y + 66,
            Math.min(16, w * 0.39),
            51,
            0,
            0,
            Math.PI * 2,
          );
          c.fill();
          c.fillStyle = "#eeeef2";
          c.font = "46px Arial";
          c.fillText(k === "space" ? "" : k, x + w / 2 - 2, y + 66, w - 9);
        }
        x += w;
      });
    });
  }, 1024);
  const keys = new T.Mesh(
    new T.PlaneGeometry(0.464, 0.15),
    new T.MeshStandardMaterial({ map, alphaTest: 0.4 }),
  );
  keys.rotation.x = -Math.PI / 2;
  keys.position.y = 0.019;
  kb.add(keys);
  plate(kb, "MX KEYS", 0.181, 0.009, 0.0795, 0.043, 0, true);
  const mouse = group(desk, 0.456, 0.821, 0.206);
  mouse.rotation.y = -0.12;
  ball(mouse, 0, 0.016, 0, 0.043, 0.016, 0.069, black);
  ball(mouse, 0, 0.022, 0.006, 0.04, 0.027, 0.063, 0x24252a);
  for (const sign of [-1, 1])
    ball(mouse, sign * 0.017, 0.029, -0.028, 0.0165, 0.013, 0.034, 0x141419);
  tube(mouse, 0, 0.041, -0.029, 0.009, 0.009, chrome).rotation.z = Math.PI / 2;
  plate(mouse, "logi", 0, 0.049, 0.02, 0.024, 0, true).rotation.x = -1.46;
}
