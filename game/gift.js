import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { group, box, texture } from "./art.js";
import { plate } from "./fixtures.js";

const velvet = 0x281f31,
  trim = 0xd49d65;
export function jewelBox(parent) {
  const base = group(parent);
  box(base, 0, 0.025, 0, 0.258, 0.05, 0.229, 0x185854, 0.01);
  box(base, 0, 0.05, 0, 0.257, 0.003, 0.227, trim, 0.001);
  box(base, 0, 0.052, 0, 0.245, 0.008, 0.218, velvet, 0.004);
  const lid = group(base, 0, 0.053, -0.114);
  box(lid, 0, 0.022, 0.114, 0.258, 0.045, 0.229, 0x195e58, 0.01);
  box(lid, 0, -0.001, 0.114, 0.24, 0.004, 0.21, velvet, 0.002);
  plate(lid, "BVLGARI", 0, 0.045, 0.114, 0.119, 0, true).rotation.x =
    -Math.PI / 2;
  plate(lid, "BVLGARI", 0, -0.0035, 0.104, 0.109, 0, true).rotation.x =
    Math.PI / 2;
  box(base, 0, 0.048, 0.115, 0.036, 0.014, 0.004, trim, 0.002);
  return { base, lid };
}
const studio = new T.Scene(),
  camera = new T.PerspectiveCamera(38, 1, 0.002, 4);
const { base, lid } = jewelBox(studio);
const metal = new T.MeshStandardMaterial({
  color: 0xffbb98,
  metalness: 1,
  roughness: 0.195,
});
const display = group(base);
function necklace() {
  const gem = group(display, 0, 0.077, 0.04);
  gem.rotation.y = -0.32;
  const ring = (r, t, x) => {
    const mesh = new T.Mesh(new T.TorusGeometry(r, t, 28, 112), metal);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.x = x;
    gem.add(mesh);
  };
  // Open central barrel with two broad engraved flanges.
  const points = [];
  for (let i = 0; i <= 192; i++) {
    const t = i / 192,
      a = t * Math.PI * 6;
    points.push(
      new T.Vector3(
        (t - 0.5) * 0.029,
        0.018 * Math.cos(a),
        0.018 * Math.sin(a),
      ),
    );
  }
  gem.add(
    new T.Mesh(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        192,
        0.0044,
        20,
        false,
      ),
      metal,
    ),
  );
  for (const side of [-1, 1]) {
    const x = side * 0.018;
    const shape = new T.Shape();
    shape.absarc(0, 0, 0.023, 0, Math.PI * 2);
    const hole = new T.Path();
    hole.absarc(0, 0, 0.013, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const band = new T.Mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.005,
        curveSegments: 64,
        bevelSize: 0.0008,
        bevelThickness: 0.0007,
        bevelSegments: 5,
      }),
      metal,
    );
    band.rotation.y = Math.PI / 2;
    band.position.x = x - 0.0025;
    gem.add(band);
    ring(0.0218, 0.0006, x + side * 0.0031);
    ring(0.014, 0.00055, x + side * 0.0031);
    const map = texture((c, n) => {
      c.font = "bold 53px Georgia";
      c.fillStyle = "#602811";
      c.textAlign = "center";
      c.textBaseline = "middle";
      const letters = "BVLGARI • BVLGARI • ";
      for (let i = 0; i < letters.length; i++) {
        c.save();
        c.translate(n / 2, n / 2);
        c.rotate((i * Math.PI * 2) / letters.length);
        c.fillText(letters[i], 0, -199);
        c.restore();
      }
    });
    const decal = new T.Mesh(
      new T.PlaneGeometry(0.046, 0.046),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    decal.position.x = x + side * 0.00335;
    decal.rotation.y = (side * Math.PI) / 2;
    gem.add(decal);
  }
  const path = new T.CatmullRomCurve3(
    [
      [-0.085, 0.057, -0.1],
      [-0.062, 0.057, -0.022],
      [-0.035, 0.06, 0.021],
      [-0.018, 0.069, 0.034],
      [0, 0.069, 0.04],
      [0.018, 0.069, 0.046],
      [0.038, 0.06, 0.043],
      [0.063, 0.057, -0.006],
      [0.084, 0.057, -0.1],
    ].map((p) => new T.Vector3(...p)),
  );
  const link = new T.TorusGeometry(0.002, 0.0005, 9, 24);
  link.scale(1.63, 1, 1);
  const chain = new T.InstancedMesh(link, metal, 86),
    dummy = new T.Object3D();
  for (let i = 0; i < chain.count; i++) {
    const t = i / (chain.count - 1);
    dummy.position.copy(path.getPointAt(t));
    dummy.quaternion.setFromUnitVectors(
      new T.Vector3(1, 0, 0),
      path.getTangentAt(t),
    );
    dummy.rotateX(i % 2 ? 0.36 : 1.92);
    dummy.updateMatrix();
    chain.setMatrixAt(i, dummy.matrix);
  }
  display.add(chain);
  const shadow = texture((c, n) => {
    const g = c.createRadialGradient(n / 2, n / 2, 1, n / 2, n / 2, n / 2);
    g.addColorStop(0, "#09050cff");
    g.addColorStop(1, "#09050c00");
    c.fillStyle = g;
    c.fillRect(0, 0, n, n);
  });
  const m = new T.Mesh(
    new T.PlaneGeometry(0.106, 0.08),
    new T.MeshBasicMaterial({
      map: shadow,
      transparent: true,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0.0563, 0.04);
  display.add(m);
}
let time = 0;
export function restart() {
  time = 0;
}
export function reveal(renderer, dt) {
  if (!studio.environment) {
    necklace();
    const env = new RoomEnvironment(),
      pm = new T.PMREMGenerator(renderer);
    studio.environment = pm.fromScene(env, 0.04).texture;
    env.dispose();
    pm.dispose();
    studio.background = new T.Color(0x16101c);
    studio.add(new T.HemisphereLight(0xfff1e2, 0x9f849d, 1.02));
    const light = new T.DirectionalLight(0xffdfb9, 1.65);
    light.position.set(1, 2, 1);
    studio.add(light);
  }
  time += dt;
  const t = T.MathUtils.smootherstep(time, 1.1, 3.7);
  lid.rotation.x = -1.83 * T.MathUtils.smootherstep(time, 0.28, 1.94);
  display.visible = lid.rotation.x < -0.41;
  camera.aspect = innerWidth / innerHeight;
  const dist =
    T.MathUtils.lerp(0.58, 0.149, t) / Math.min(1, camera.aspect * 1.19);
  const a = 0.43 + t * 0.37 + 0.06 * Math.sin(time * 0.84);
  const focus = new T.Vector3(0, 0.05 + t * 0.026, 0.04 * t);
  camera.position
    .set(Math.sin(a) * 0.63, 0.72, Math.cos(a) * 0.63)
    .normalize()
    .multiplyScalar(dist)
    .add(focus);
  camera.lookAt(focus);
  camera.updateProjectionMatrix();
  renderer.render(studio, camera);
}
