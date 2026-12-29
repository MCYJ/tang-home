import * as T from "three";

// Reuse the selected cabinet geometry so the inset follows its live hinge or slide.
const inset = new T.Scene();
inset.background = new T.Color(0xf4e4ce);
const lamp = new T.DirectionalLight(0xfff6e9, 2.1);
lamp.position.set(3, 5, 4);
inset.add(lamp, new T.HemisphereLight(0xfffaf4, 0xfde5d6, 1.96));
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 12);
const frame = document.querySelector("#inspection");
let shown, copy, dismissed;
frame.onclick = () => {
  dismissed = shown;
};
export function inspect(renderer, d) {
  if (!d?.mesh || !d.open || d.progress < 0.08) {
    frame.hidden = true;
    dismissed = null;
    return;
  }
  if (dismissed === d) {
    frame.hidden = true;
    return;
  }
  if (shown !== d) {
    if (copy) {
      copy.traverse((o) => o.material?.dispose());
      inset.remove(copy);
    }
    shown = d;
    copy = d.frame.clone();
    copy.rotation.set(0, 0, 0);
    copy.position.set(0, 0, 0);
    copy.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone();
      o.material.transparent = false;
      o.material.opacity = 1;
      o.material.color.set(0xffffff);
      o.material.depthWrite = true;
    });
    inset.add(copy);
  }
  frame.hidden = false;
  const hinge = copy.children[1];
  hinge.position.copy(d.hinge.position);
  hinge.rotation.copy(d.hinge.rotation);
  const { left, bottom, width, height } = frame.getBoundingClientRect();
  const aspect = width / height;
  const focus = new T.Vector3(
    0,
    d.lid ? 0.41 : 0,
    d.drawer ? 0.02 : d.lid ? -0.37 : -0.05,
  );
  camera.position
    .set(d.drawer ? 1 : 1.94, d.drawer ? 3.55 : d.lid ? 4.51 : 1.16, 3.95)
    .add(focus);
  camera.lookAt(focus);
  camera.updateMatrixWorld();
  const bounds = new T.Box3()
    .setFromObject(copy.children[0])
    .applyMatrix4(camera.matrixWorldInverse);
  const vertical = Math.max(Math.abs(bounds.max.y), Math.abs(bounds.min.y));
  const horizontal = Math.max(Math.abs(bounds.max.x), Math.abs(bounds.min.x));
  const half = Math.max(
    vertical * 1.13,
    (horizontal * 1.12) / aspect,
    d.drawer ? d.depth * 0.72 : d.w * 0.53,
  );
  Object.assign(camera, {
    left: -aspect * half,
    right: aspect * half,
    top: half,
    bottom: -half,
  });
  camera.updateProjectionMatrix();
  const y = innerHeight - bottom;
  renderer.setViewport(left, y, width, height);
  renderer.setScissor(left, y, width, height);
  renderer.setScissorTest(true);
  renderer.render(inset, camera);
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, innerWidth, innerHeight);
}
