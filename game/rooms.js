import * as T from "three";
import { box, ball, tube, group, texture, batch } from "./art.js";
import { chrome, fabric, line } from "./surfaces.js";
import { plate, rocker } from "./fixtures.js";
const white = 0xf8f7f3,
  black = 0x26232b;
export function tiles(g, x, z, side) {
  const right = side && x === 5.65,
    left = side && x === 3.85 && z > 5;
  const back = !side && z === 6.5 && x < 5;
  const front = !side && z === 4.45;
  if (!right && !left && !back && !front) return;
  const length = side ? 1.92 : back ? 1.674 : x > 4.95 ? 0.62 : 0.08;
  const offset = side ? z - 5.475 : back ? 4.75 - x : x > 4.95 ? 5.265 - x : 0;
  const surface = group(g, offset, 0, right || back ? -0.083 : 0.083);
  const stone = texture((c, n) => {
    c.fillStyle = "#cbc6bf";
    c.fillRect(0, 0, n, n);
    for (let j = 0; j < 130; j++) {
      c.fillStyle = j % 2 ? "#fffffe09" : "#69574a06";
      const a = Math.sin(j * 89) * 256 + 256,
        b = Math.sin(j * 31) * 256 + 256;
      c.beginPath();
      c.ellipse(a, b, 50 + (j % 78), 1 + (j % 22), -0.61, 0, Math.PI * 2);
      c.fill();
    }
  }, 512);
  const mat = new T.MeshStandardMaterial({ map: stone, roughness: 0.29 });
  const count = Math.max(1, Math.round(length / 0.36)),
    w = length / count;
  for (let i = 0; i < count; i++)
    for (let j = 0; j < 5; j++)
      box(
        surface,
        (i + 0.5) * w - length / 2,
        0.248 + j * 0.496,
        0,
        w - 0.003,
        0.493,
        0.015,
        mat,
        0.002,
      );
}
export function bathDetails(shower, corner, sink, wc) {
  // A tiled wet room with a wall-hung basin, hand shower and open linen shelf.
  box(wc, 0.194, 0.833, 0, 0.197, 0.056, 0.494, white, 0.019);
  box(wc, 0.19, 0.867, 0, 0.086, 0.015, 0.044, chrome);
  box(sink, 0.079, 0.586, 0, 0.271, 0.313, 0.294, white, 0.093);
  box(sink, 0.204, 0.835, 0, 0.124, 0.137, 0.57, white, 0.046);
  box(shower, 5.466, 1.105, 5.277, 0.147, 0.032, 1.41, black, 0.004);
  const colors = [
    0xde5d7c,
    white,
    0x374dad,
    0x63589c,
    0x8795cb,
    0xc5a073,
    white,
    0x3c91a1,
    0x82c622,
    0x3bd1cc,
    0xe878a0,
    0x3d244b,
    0xfa6334,
    0x128bb0,
  ];
  for (let i = 0; i < 14; i++) {
    const z = 4.654 + i * 0.096,
      h = 0.108 + ((i * 7) % 5) * 0.026 + (i > 10 ? 0.057 : 0);
    tube(shower, 5.46, 1.121 + h / 2, z, 0.038, h, colors[i], 0.034);
    tube(shower, 5.46, 1.129 + h, z, 0.02, 0.029, i > 10 ? black : white);
    tube(
      shower,
      5.46,
      1.114 + h * 0.46,
      z,
      0.0385,
      0.043,
      i % 2 ? 0xe6dece : 0x36394e,
    );
    if (i > 10) box(shower, 5.442, 1.153 + h, z, 0.077, 0.014, 0.018, black);
  }
  box(shower, 5.515, 1.67, 4.785, 0.086, 1.055, 0.408, black);
  for (let j = 0; j < 4; j++)
    box(shower, 5.451, 1.167 + j * 0.336, 4.786, 0.171, 0.017, 0.402, 0x373036);
  for (const y of [1.555, 1.66])
    tube(shower, 5.436, y, 4.783, 0.092, 0.102, white);
  for (let i = 0; i < 3; i++)
    tube(shower, 5.437, 1.243, 4.66 + i * 0.119, 0.045, 0.128, colors[i]);
  tube(shower, 5.428, 1.991, 4.733, 0.075, 0.283, chrome);
  const rail = group(shower, 5.457, 0, 6.189);
  tube(rail, 0, 1.539, 0, 0.014, 1.09, chrome);
  for (const y of [1.04, 1.468, 2.079])
    box(rail, 0.036, y, 0, 0.114, 0.047, 0.052, chrome);
  box(rail, -0.04, 1.301, 0, 0.154, 0.026, 0.19, chrome);
  box(rail, -0.044, 1.33, 0, 0.085, 0.04, 0.121, 0xffdf83, 0.019);
  tube(rail, -0.036, 1.571, -0.041, 0.021, 0.238, chrome);
  tube(rail, -0.059, 1.726, -0.05, 0.064, 0.032, chrome).rotation.z = 1.17;
  tube(rail, -0.077, 1.719, -0.05, 0.054, 0.008, 0x92959b).rotation.z = 1.17;
  tube(rail, -0.017, 0.834, 0, 0.041, 0.217, chrome).rotation.x = Math.PI / 2;
  line(
    rail,
    [
      [-0.04, 1.46, -0.041],
      [-0.145, 0.51, -0.125],
      [-0.11, 0.284, -0.049],
      [-0.066, 0.284, 0.083],
      [-0.028, 0.82, 0.049],
    ],
    0.011,
    chrome,
  );
  box(corner, -0.076, 1.219, -0.12, 0.243, 0.42, 0.028, fabric(0xc0d398));
  box(corner, 0.06, 1.189, -0.15, 0.182, 0.447, 0.031, fabric(0x9ac3cf));
  tube(corner, -0.008, 0.071, -0.598, 0.149, 0.136, white, 0.193);
  tube(corner, -0.008, 0.139, -0.598, 0.178, 0.003, 0xd7cebf);
  ball(corner, 0.042, 0.147, -0.557, 0.081, 0.042, 0.082, fabric(0xe26d8d));
  box(sink, -0.47, 0.008, 0.228, 0.161, 0.011, 0.171, chrome, 0.004);
  for (let i = 0; i < 9; i++)
    box(sink, -0.533 + i * 0.016, 0.014, 0.228, 0.007, 0.003, 0.124, black, 0);
  for (const s of [-1, 1]) {
    ball(wc, -0.886, 0.021, 0.012 + s * 0.074, 0.139, 0.019, 0.06, 0xc4b2a3);
    ball(wc, -0.956, 0.049, 0.012 + s * 0.074, 0.067, 0.038, 0.058, 0xdccfbc);
    for (let i = 0; i < 5; i++)
      box(
        wc,
        -0.987 + 0.014 * i,
        0.085,
        0.012 + s * 0.074,
        0.006,
        0.002,
        0.056,
        0x917d69,
        0,
      );
  }
  batch(shower);
  batch(corner);
}

export function wardrobe(rail) {
  const muslin = fabric(0xf3eacb);
  const film = new T.MeshStandardMaterial({
    color: 0xd8e2ec,
    transparent: true,
    opacity: 0.29,
    roughness: 0.19,
    side: T.DoubleSide,
  });
  for (let i = 0; i < 3; i++) {
    const panel = group(rail, -0.411 + i * 0.409, 0, -0.38 - i * 0.011);
    panel.rotation.z = (i - 1) * 0.051;
    box(panel, 0, 1.513, 0, 0.446, 0.676, 0.019, muslin, 0.009);
    box(panel, 0, 1.977, 0, 0.446, 0.251, 0.012, film);
    for (const y of [1.179, 1.85, 2.106])
      box(panel, 0, y, 0, 0.455, 0.018, 0.031, 0xe8dcb5);
    for (const x of [-0.22, 0.22])
      box(panel, x, 1.65, 0, 0.016, 0.952, 0.031, 0xe5d9b2);
  }
}
export function organize(storage, piles) {
  const bag = group(storage, -0.327, 1.062, 0.355);
  bag.rotation.z = 0.079;
  for (const x of [-0.15, 0.15])
    box(bag, x, 0.419, 0, 0.038, 0.389, 0.038, black);
  box(bag, 0, 0.607, 0, 0.332, 0.042, 0.052, black);
  box(bag, 0, 0, 0, 0.561, 0.444, 0.148, white, 0.013);
  plate(bag, "NIKE", 0.09, -0.096, 0.076, 0.327);
  const swoosh = new T.Shape();
  swoosh.moveTo(-0.15, 0.12);
  swoosh.bezierCurveTo(-0.253, -0.06, -0.125, 0.009, -0.054, 0.04);
  swoosh.lineTo(0.235, 0.174);
  swoosh.bezierCurveTo(-0.078, 0.078, -0.172, 0.021, -0.15, 0.12);
  const logo = new T.Mesh(
    new T.ShapeGeometry(swoosh),
    new T.MeshBasicMaterial({ color: 0x101015, side: T.DoubleSide }),
  );
  logo.position.z = 0.077;
  bag.add(logo);
  for (let i = 0; i < 5; i++) {
    const x = -0.459 + i * 0.078;
    tube(storage, x, 1.81, 0.09, 0.033, 0.187, i % 2 ? chrome : 0x3154ad);
  }
  for (let i = 0; i < 4; i++)
    box(
      storage,
      -0.351 + i * 0.143,
      1.989,
      -0.061,
      0.132,
      0.211,
      0.193,
      [0xe56625, 0xad351c, 0x292534, white][i],
    );
  rocker(storage, -0.872, 1.21, -0.289, 1);
  for (let i = 0; i < 3; i++) {
    const stack = group(
      piles,
      7.181 + i * 0.56,
      i === 1 ? 0.888 : 0.446,
      6.063,
    );
    stack.rotation.y = 0.132 * (i - 1);
    for (let j = 0; j < 3 + i; j++) {
      box(
        stack,
        0,
        0.048 + j * 0.084,
        0,
        0.473,
        0.108,
        0.433,
        fabric([0xbfc5d0, 0x393d4d, 0xe4dbcc, 0x566884, 0xa2b5a1][(i + j) % 5]),
        0.048,
      ).rotation.y = Math.sin(i + j) * 0.213;
    }
  }
  const parcels = group(piles, 8.624, 0, 4.878);
  box(parcels, 0, 0.292, 0, 0.302, 0.577, 0.42, 0xbb936c);
  box(parcels, 0.008, 0.725, 0, 0.23, 0.296, 0.439, white).rotation.z = 0.188;
  box(parcels, -0.095, 0.557, 0.06, 0.239, 0.118, 0.359, 0xdedce3).rotation.x =
    0.24;
  ball(parcels, 0, 0.26, 0.518, 0.204, 0.271, 0.25, fabric(0xe7e3dc));
  tube(parcels, 0, 0.521, 0.512, 0.038, 0.094, white, 0.075);
  line(
    parcels,
    [
      [-0.084, 0.034, 0.367],
      [-0.139, 0.568, 0.647],
      [-0.011, 0.688, 0.624],
      [0.051, 0.229, 0.464],
    ],
    0.037,
    black,
  );
  for (let i = 0; i < 3; i++)
    box(piles, 7.14 + 0.136 * i, 0.462, 6.422, 0.093, 0.118, 0.012, white);
}
