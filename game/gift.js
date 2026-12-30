import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { group, box, texture } from "./art.js";

const velvet = 0x281f31,
  trim = 0xc79340;
const gold = new T.MeshStandardMaterial({
  color: 0xc48e35,
  roughness: 0.43,
  metalness: 0.4,
});
export function jewelBox(parent) {
  const base = group(parent);
  box(base, 0, 0.025, 0, 0.258, 0.05, 0.229, gold, 0.01);
  box(base, 0, 0.05, 0, 0.257, 0.003, 0.227, trim, 0.001);
  box(base, 0, 0.052, 0, 0.245, 0.008, 0.218, velvet, 0.004);
  const lid = group(base, 0, 0.053, -0.114);
  box(lid, 0, 0.022, 0.114, 0.258, 0.045, 0.229, gold, 0.01);
  box(lid, 0, -0.001, 0.114, 0.24, 0.004, 0.21, velvet, 0.002);
  for (const outside of [true, false]) {
    const map = texture((ctx, n) => {
      ctx.fillStyle = outside ? "#261b15" : "#e4be77";
      ctx.font = "bold 91px Georgia";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("BVLGARI", n / 2, n / 2);
    });
    const stamp = new T.Mesh(
      new T.PlaneGeometry(0.158, 0.158),
      new T.MeshStandardMaterial({ map, alphaTest: 0.4 }),
    );
    stamp.position.set(0, outside ? 0.045 : -0.0035, 0.114);
    stamp.rotation.x = outside ? -Math.PI / 2 : Math.PI / 2;
    lid.add(stamp);
  }
  box(base, 0, 0.048, 0.115, 0.036, 0.014, 0.004, trim, 0.002);
  return { base, lid };
}
const studio = new T.Scene(),
  camera = new T.PerspectiveCamera(38, 1, 0.002, 4);
const { base, lid } = jewelBox(studio);
const metal = new T.MeshStandardMaterial({
  color: 0xf5f7ff,
  metalness: 1,
  roughness: 0.15,
});
const display = group(base);
// Each stone has a flat table, two staggered rows of crown facets and a pointed pavilion.
function setDiamonds(gem, x) {
  const vertices = [],
    n = 8;
  function facetRing(r, z, offset = 0) {
    return Array.from({ length: n }, (_, i) => {
      const a = ((i + offset) * 2 * Math.PI) / n;
      return [r * Math.cos(a), r * Math.sin(a), z];
    });
  }
  const table = facetRing(0.00115, 0.00112),
    crown = facetRing(0.00181, 0.00068, 0.5),
    edge = facetRing(0.00217, 0);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    vertices.push(
      0,
      0,
      0.00112,
      ...table[i],
      ...table[j],
      ...table[i],
      ...crown[i],
      ...table[j],
      ...table[j],
      ...crown[i],
      ...crown[j],
      ...crown[i],
      ...edge[i],
      ...edge[j],
      ...crown[i],
      ...edge[j],
      ...crown[j],
      ...edge[j],
      ...edge[i],
      0,
      0,
      -0.0018,
    );
  }
  const cut = new T.BufferGeometry();
  cut.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  cut.computeVertexNormals();
  const stones = new T.InstancedMesh(
    cut,
    new T.MeshStandardMaterial({
      color: 0xe9f2ff,
      metalness: 0.92,
      roughness: 0.057,
      envMapIntensity: 2.15,
    }),
    32,
  );
  const mount = new T.Object3D();
  for (let i = 0; i < stones.count; i++) {
    const a = (i * 2 * Math.PI) / stones.count;
    mount.position.set(x, 0.02382 * Math.sin(a), 0.02382 * Math.cos(a));
    mount.rotation.set(-a, 0, i * 1.873);
    mount.updateMatrix();
    stones.setMatrixAt(i, mount.matrix);
  }
  gem.add(stones);
}
function necklace() {
  const gem = group(display, 0, 0.0805, 0.04);
  gem.rotation.y = -0.74;
  const ring = (r, t, x) => {
    const mesh = new T.Mesh(new T.TorusGeometry(r, t, 28, 112), metal);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.x = x;
    gem.add(mesh);
  };
  // Open central barrel with two broad engraved flanges.
  const barrel = new T.Mesh(
    new T.CylinderGeometry(0.0176, 0.0176, 0.025, 96, 1, true),
    metal,
  );
  barrel.rotation.z = Math.PI / 2;
  gem.add(barrel);
  const points = [];
  for (let i = 0; i <= 192; i++) {
    const t = i / 192,
      a = t * Math.PI * 4;
    points.push(
      new T.Vector3(
        (t - 0.5) * 0.022,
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
        0.0049,
        20,
        false,
      ),
      metal,
    ),
  );
  for (const side of [-1, 1]) {
    const x = side * 0.0145;
    const shape = new T.Shape();
    shape.absarc(0, 0, 0.023, 0, Math.PI * 2);
    const hole = new T.Path();
    hole.absarc(0, 0, 0.0067, 0, Math.PI * 2, true);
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
    for (const edge of [-1, 1]) ring(0.02365, 0.00043, x + edge * 0.0027);
    setDiamonds(gem, x);
    ring(0.013, 0.00032, x + side * 0.0031);
    const map = texture((c, n) => {
      c.font = "bold 63px Georgia";
      c.fillStyle = "#373840";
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
      [-0.078, 0.058, -0.1],
      [-0.047, 0.058, -0.042],
      [-0.027, 0.071, 0.009],
      [-0.017, 0.08, 0.024],
      [0, 0.08, 0.04],
      [0.017, 0.08, 0.056],
      [0.027, 0.076, 0.059],
      [0.042, 0.059, 0.022],
      [0.072, 0.058, -0.1],
    ].map((p) => new T.Vector3(...p)),
  );
  const link = new T.TorusGeometry(0.002, 0.00069, 9, 24);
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
    const light = new T.DirectionalLight(0xfffcfa, 1.65);
    light.position.set(1, 2, 1);
    studio.add(light);
  }
  time += dt;
  const t = T.MathUtils.smootherstep(time, 1.1, 3.7);
  lid.rotation.x = -1.83 * T.MathUtils.smootherstep(time, 0.28, 1.94);
  display.visible = lid.rotation.x < -0.41;
  camera.aspect = innerWidth / innerHeight;
  const dist =
    T.MathUtils.lerp(0.58, 0.135, t) / Math.min(1, camera.aspect * 1.19);
  const a = 0.43 + t * 0.61 + 0.06 * Math.sin(time * 0.84);
  const focus = new T.Vector3(0, 0.05 + t * 0.026, 0.04 * t);
  camera.position
    .set(Math.sin(a) * 0.63, 0.72, Math.cos(a) * 0.63)
    .normalize()
    .multiplyScalar(dist)
    .add(focus);
  camera.up.set(0, 1 - t, -t).normalize();
  camera.lookAt(focus);
  camera.updateProjectionMatrix();
  renderer.render(studio, camera);
}
