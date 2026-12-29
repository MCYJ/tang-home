import * as T from "three";
import { group, scene, ball, box, tube, shadow, glow } from "./art.js";
export const player = group(scene),
  body = group(player),
  head = group(body, 0, 0.932, 0);
head.rotation.x = -0.235;
const hair = 0x482729,
  skin = 0xffcc9d,
  red = 0xe93933,
  ivory = 0xfff2d2,
  jeans = 0x385579;
shadow(player, 0, 0, 0.74, 0.52, 0.035);
ball(body, 0, 0.49, 0, 0.196, 0.223, 0.145, ivory);
box(body, 0, 0.385, 0, 0.341, 0.19, 0.264, jeans, 0.08);
box(body, 0, 0.505, 0.127, 0.202, 0.141, 0.04, jeans);
const legs = [],
  arms = [];
for (const s of [-1, 1]) {
  const leg = group(body, s * 0.089, 0.342, 0),
    arm = group(body, s * 0.192, 0.61, 0);
  legs.push(leg);
  arms.push(arm);
  tube(leg, 0, -0.103, 0, 0.072, 0.206, jeans);
  box(leg, 0, -0.257, 0.026, 0.163, 0.142, 0.238, 0x7e402e, 0.054);
  box(leg, 0, -0.314, 0.026, 0.168, 0.042, 0.244, ivory, 0.02);
  arm.rotation.z = s * 0.25;
  ball(arm, 0, -0.115, 0, 0.079, 0.158, 0.093, ivory);
  ball(arm, 0, -0.259, 0, 0.069, 0.074, 0.077, skin);
  box(body, s * 0.103, 0.585, 0.117, 0.047, 0.143, 0.031, jeans);
  ball(body, s * 0.096, 0.55, 0.153, 0.016, 0.016, 0.012, 0xffbb47);
  ball(head, s * 0.272, -0.015, 0.023, 0.058, 0.065, 0.054, skin);
}
ball(body, 0, 0.673, 0, 0.219, 0.082, 0.203, red);
box(body, 0.156, 0.577, 0.161, 0.109, 0.255, 0.053, red, 0.02).rotation.z =
  0.34;
ball(head, 0, 0.01, -0.05, 0.337, 0.327, 0.315, hair);
ball(head, 0, -0.018, 0.055, 0.288, 0.269, 0.267, skin);
for (const s of [-1, 1]) {
  ball(head, s * 0.112, -0.022, 0.303, 0.024, 0.038, 0.018, 0x271d26);
  ball(head, s * 0.108, -0.011, 0.321, 0.007, 0.008, 0.004, ivory);
  ball(head, s * 0.174, -0.077, 0.255, 0.047, 0.023, 0.018, 0xff8878);
  ball(head, s * 0.262, -0.06, 0.124, 0.064, 0.187, 0.093, hair);
  ball(head, s * 0.14, 0.163, 0.23, 0.176, 0.091, 0.079, hair).rotation.z =
    s * 0.44;
  ball(head, s * 0.253, -0.182, -0.12, 0.104, 0.146, 0.108, hair);
}
const smile = new T.Mesh(
  new T.TorusGeometry(0.036, 0.007, 8, 20, Math.PI * 0.8),
  new T.MeshBasicMaterial({ color: 0x842e27 }),
);
smile.position.set(0, -0.063, 0.317);
smile.rotation.z = 1.1 * Math.PI;
head.add(smile);
ball(head, 0, 0.227, -0.023, 0.353, 0.258, 0.345, red);
tube(head, 0, 0.216, -0.023, 0.365, 0.124, red, 0.35);
for (let i = 0; i < 42; i++) {
  let a = (i * Math.PI) / 21;
  ball(
    head,
    0.35 * Math.sin(a),
    0.215,
    0.35 * Math.cos(a) - 0.023,
    0.029,
    0.075,
    0.029,
    red,
  );
}
ball(head, 0, 0.514, -0.033, 0.108, 0.11, 0.109, ivory);
const heart = new T.Shape();
heart.moveTo(0, -0.085);
heart.bezierCurveTo(-0.224, 0.064, -0.068, 0.148, 0, 0.064);
heart.bezierCurveTo(0.068, 0.148, 0.224, 0.064, 0, -0.085);
export const marker = new T.Mesh(
  new T.ExtrudeGeometry(heart, {
    depth: 0.024,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
  }),
  glow(0xff4053),
);
scene.add(marker);
let phase = 0;
export function animate(dt, t, speed) {
  phase += dt * speed * 6;
  const v = Math.sin(phase) * (speed ? 1 : 0);
  legs[0].rotation.x = arms[1].rotation.x = v * 0.57;
  legs[1].rotation.x = arms[0].rotation.x = -v * 0.57;
  body.position.y = Math.abs(v) * 0.047 + 0.009;
  head.position.y = 0.935 + 0.009 * Math.sin(t * 3);
  marker.position.copy(player.position);
  marker.position.y = 1.85 + 0.045 * Math.sin(t * 3);
}
