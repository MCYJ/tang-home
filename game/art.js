import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export const scene = new T.Scene();
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
const paints = new Map(),
  geometries = new Map();
function shape(g, geo, x, y, z, c) {
  if (!paints.has(c))
    paints.set(
      c,
      c.isMaterial
        ? c
        : new T.MeshStandardMaterial({ color: c, roughness: 0.86 }),
    );
  const o = new T.Mesh(geo, paints.get(c));
  o.position.set(x, y, z);
  g.add(o);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function box(g, x, y, z, w, h, d, c, r = 0.015) {
  const key = [w, h, d, r].join();
  if (!geometries.has(key))
    geometries.set(
      key,
      r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    );
  return shape(g, geometries.get(key), x, y, z, c);
}
const sphere = new T.SphereGeometry(1, 20, 14);
export function ball(g, x, y, z, w, h, d, c) {
  let o = shape(g, sphere, x, y, z, c);
  o.scale.set(w, h, d);
  return o;
}
export function tube(g, x, y, z, r, h, c, top = r) {
  return shape(g, new T.CylinderGeometry(top, r, h, 24), x, y, z, c);
}
export function texture(draw, n = 512) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  draw(canvas.getContext("2d"), n);
  let map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
const shade = new T.MeshBasicMaterial({
  map: texture((ctx, n) => {
    const grad = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    grad.addColorStop(0, "#51210f99");
    grad.addColorStop(0.55, "#59231344");
    grad.addColorStop(1, "#51210f00");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, n, n);
  }, 128),
  transparent: true,
  depthWrite: false,
});
export function shadow(g, x, z, w, d, y = 0.008) {
  const m = new T.Mesh(new T.PlaneGeometry(w, d), shade);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
export const glow = (c) => new T.MeshBasicMaterial({ color: c });
// Batch fixed pieces in local coordinates, keeping transparent and textured materials separate.
export function batch(root) {
  root.updateWorldMatrix(true, true);
  let inv = root.matrixWorld.clone().invert(),
    sets = new Map();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const key =
      o.material.isMeshStandardMaterial &&
      !o.material.map &&
      !o.material.transparent &&
      !o.material.metalness &&
      o.material.side === T.FrontSide
        ? "solid"
        : o.material;
    if (!sets.has(key)) sets.set(key, []);
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (key === "solid") {
      const colors = new Float32Array(geo.attributes.position.count * 3);
      for (let i = 0; i < colors.length; i += 3)
        o.material.color.toArray(colors, i);
      geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    }
    sets.get(key).push(geo);
  });
  root.clear();
  for (const [key, geos] of sets) {
    const mat =
      key === "solid"
        ? new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 })
        : key;
    const mesh = new T.Mesh(mergeGeometries(geos), mat);
    mesh.castShadow = mesh.receiveShadow = mat.isMeshStandardMaterial;
    root.add(mesh);
  }
}
