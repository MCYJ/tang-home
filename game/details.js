import * as T from "three";
import { group, ball, box } from "./art.js";

function layer(parent, path, z, color, depth = 0) {
  const geometry = depth
    ? new T.ExtrudeGeometry(path, { depth, bevelEnabled: false })
    : new T.ShapeGeometry(path, 24);
  const mesh = new T.Mesh(geometry, new T.MeshStandardMaterial({ color }));
  mesh.position.z = z;
  parent.add(mesh);
  return mesh;
}
// Follow the cheek, ear and hairline on the mat in photo 009.
export function faceRug(parent) {
  const mat = group(parent, 4.414, 0.012, 4.066);
  mat.rotation.x = -Math.PI / 2;
  mat.rotation.z = Math.PI + 0.07;
  const ink = 0x271d2a;
  const face = new T.Shape();
  face.moveTo(-0.244, -0.111);
  face.bezierCurveTo(-0.39, -0.138, -0.398, 0.036, -0.305, 0.027);
  face.bezierCurveTo(-0.297, 0.304, 0.116, 0.318, 0.162, 0.055);
  face.bezierCurveTo(0.381, 0.041, 0.419, -0.181, 0.232, -0.214);
  face.bezierCurveTo(0.084, -0.234, -0.143, -0.164, -0.244, -0.111);
  for (const [scale, color, z] of [
    [1.09, 0xfff9ee, 0],
    [1.025, ink, 0.009],
    [1, 0xf5bc9f, 0.011],
  ]) {
    const m = layer(mat, face, z, color, z === 0 ? 0.008 : 0);
    m.scale.setScalar(scale);
  }
  const hair = new T.Shape();
  hair.moveTo(-0.305, 0.026);
  hair.bezierCurveTo(-0.293, 0.31, 0.106, 0.319, 0.162, 0.055);
  hair.lineTo(0.099, 0.132);
  hair.lineTo(0.036, 0.167);
  hair.lineTo(-0.037, 0.188);
  hair.lineTo(-0.101, 0.151);
  hair.lineTo(-0.147, 0.183);
  hair.lineTo(-0.226, 0.139);
  hair.lineTo(-0.253, -0.004);
  hair.lineTo(-0.277, 0.03);
  layer(mat, hair, 0.013, ink);
  for (const sign of [-1, 1]) {
    const x = -0.061 + sign * 0.105;
    ball(mat, x, 0.013, 0.017, 0.084, 0.079, 0.003, ink);
    ball(mat, x + 0.005, 0.013, 0.021, 0.031, 0.03, 0.002, 0xfff9e9);
    const brow = new T.Shape();
    brow.moveTo(x - 0.084, 0.102);
    brow.quadraticCurveTo(x - 0.022, 0.241, x + 0.085, 0.126);
    brow.quadraticCurveTo(x + 0.101, 0.093, x + 0.067, 0.096);
    brow.quadraticCurveTo(x - 0.012, 0.17, x - 0.066, 0.088);
    brow.quadraticCurveTo(x - 0.093, 0.075, x - 0.084, 0.102);
    layer(mat, brow, 0.017, ink);
  }
  ball(mat, 0.161, -0.16, 0.017, 0.059, 0.044, 0.003, ink);
  ball(mat, 0.161, -0.16, 0.021, 0.052, 0.037, 0.002, 0xaf3c52);
}
export function lesPaul(g) {
  const cream = 0xffeac0,
    metal = 0xd5d5d2,
    black = 0x211823;
  const shape = new T.Shape();
  shape.moveTo(-0.05, 0.656);
  shape.bezierCurveTo(-0.183, 0.645, -0.227, 0.51, -0.17, 0.413);
  shape.bezierCurveTo(-0.126, 0.335, -0.224, 0.307, -0.224, 0.193);
  shape.bezierCurveTo(-0.224, -0.024, 0.228, -0.031, 0.228, 0.196);
  shape.bezierCurveTo(0.228, 0.303, 0.139, 0.347, 0.165, 0.424);
  shape.bezierCurveTo(0.183, 0.478, 0.174, 0.524, 0.149, 0.54);
  shape.bezierCurveTo(0.133, 0.473, 0.04, 0.492, 0.044, 0.597);
  shape.lineTo(0.044, 0.655);
  shape.closePath();
  layer(g, shape, -0.047, 0x662817, 0.094);
  for (const [i, color] of [
    cream,
    0x62251a,
    0x893814,
    0xb34f17,
    0xd6721d,
    0xe99131,
    0xf4ad46,
  ].entries()) {
    const m = layer(g, shape, 0.048 + i * 0.0007, color);
    const k = [1, 0.97, 0.92, 0.854, 0.78, 0.699, 0.605][i];
    m.scale.set(k, k, 1);
    m.position.y = 0.297 * (1 - k);
  }
  box(g, 0, 0.862, 0.021, 0.086, 0.792, 0.083, cream);
  box(g, 0, 0.863, 0.061, 0.077, 0.79, 0.013, 0x3f2725);
  for (let i = 0; i < 22; i++) {
    const y = 0.505 + 0.74 * (2 ** (i / 21) - 1);
    box(g, 0, y, 0.072, 0.077, 0.004, 0.006, metal, 0);
    if ([1, 3, 5, 7, 10, 12, 14, 16, 18].includes(i))
      box(g, 0, y + 0.017, 0.071, 0.042, 0.022, 0.004, cream, 0);
  }
  const head = new T.Shape();
  head.moveTo(-0.045, 1.233);
  head.lineTo(-0.068, 1.423);
  head.quadraticCurveTo(-0.028, 1.437, 0, 1.409);
  head.quadraticCurveTo(0.03, 1.437, 0.068, 1.423);
  head.lineTo(0.045, 1.233);
  layer(g, head, 0.004, black, 0.056);
  for (let s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      box(g, 0.066 * s, 1.28 + i * 0.053, 0.03, 0.054, 0.009, 0.011, metal);
      ball(g, 0.091 * s, 1.28 + i * 0.053, 0.03, 0.012, 0.021, 0.01, cream);
      ball(g, 0.031 * s, 1.28 + i * 0.053, 0.065, 0.008, 0.008, 0.007, metal);
    }
  for (let y of [0.316, 0.446]) {
    box(g, 0, y, 0.06, 0.146, 0.088, 0.019, cream, 0.006);
    box(g, 0, y, 0.073, 0.124, 0.066, 0.017, metal, 0.006);
    for (let i = 0; i < 6; i++)
      ball(g, (i - 2.5) * 0.017, y + 0.016, 0.083, 0.004, 0.004, 0.002, black);
  }
  for (let y of [0.196, 0.251]) box(g, 0, y, 0.07, 0.132, 0.024, 0.029, metal);
  for (let i = 0; i < 6; i++)
    box(g, (i - 2.5) * 0.012, 0.722, 0.087, 0.0019, 1.047, 0.002, cream, 0);
  for (const [x, y] of [
    [0.101, 0.227],
    [0.157, 0.193],
    [0.093, 0.153],
    [0.147, 0.12],
  ])
    ball(g, x, y, 0.065, 0.019, 0.019, 0.013, 0x86431a);
  ball(g, -0.103, 0.545, 0.058, 0.024, 0.024, 0.007, cream);
  ball(g, -0.106, 0.551, 0.073, 0.008, 0.014, 0.014, black);
}
