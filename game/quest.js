import "./home.js";
import * as T from "three";
import { group, box, tube, scene } from "./art.js";
import { compartments } from "./storage.js";
import { progress, take, secretDrawer } from "./progress.js";
import { jewelBox, restart, reveal } from "./gift.js";
import { roomAt } from "./layout.js";

const el = (id) => document.getElementById(id);
const dialog = el("story"),
  bag = el("bag"),
  pickup = el("pickup"),
  notice = el("notice");
const drawer = compartments.find((d) => d.name === secretDrawer);
// A shallow felt insert lifts both objects above the drawer lip.
box(drawer.hinge, 0, -0.055, -0.264, 0.329, 0.075, 0.486, 0x7d5251, 0.009);
const letter = group(drawer.hinge, 0, 0.008, -0.238);
letter.name = "letter";
letter.rotation.y = -0.1;
const paper = new T.MeshStandardMaterial({
  color: 0xffe9c7,
  emissive: 0xffaa51,
});
box(letter, 0, 0, 0, 0.272, 0.009, 0.177, paper, 0.003);
for (const s of [-1, 1]) {
  box(
    letter,
    0.067 * s,
    0.005,
    -0.04,
    0.163,
    0.002,
    0.004,
    0xc78c63,
    0,
  ).rotation.y = 0.61 * s;
}
tube(letter, 0, 0.009, 0.009, 0.024, 0.01, 0xc73741);
const key = group(drawer.hinge, 0, -0.008, -0.238);
key.name = "key";
key.rotation.y = 0.17;
const brass = new T.MeshStandardMaterial({
  color: 0xffc448,
  metalness: 0.37,
  roughness: 0.3,
  emissive: 0xb27009,
});
const bow = new T.Mesh(new T.TorusGeometry(0.033, 0.009, 14, 44), brass);
bow.rotation.x = Math.PI / 2;
bow.position.x = -0.062;
key.add(bow);
box(key, 0.034, 0, 0, 0.135, 0.015, 0.017, brass, 0.004);
for (let i = 0; i < 3; i++)
  box(
    key,
    0.05 + i * 0.021,
    0,
    0.013,
    0.012,
    0.015,
    i === 1 ? 0.025 : 0.039,
    brass,
    0.002,
  );
const { base: gift } = jewelBox(scene);
gift.position.set(8.45, 1.3125, 4.14);
const shade = box(
  scene,
  7.45,
  0.015,
  5.1,
  2.87,
  0.02,
  2.77,
  new T.MeshBasicMaterial({ color: 0x231f32 }),
  0,
);
shade.castShadow = false;
let timer, current;
export function notify(message) {
  clearTimeout(timer);
  notice.hidden = false;
  notice.textContent = message;
  timer = setTimeout(() => (notice.hidden = true), 3000);
}
function show(page) {
  dialog.dataset.page = page;
  dialog.setAttribute(
    "aria-label",
    { items: "인벤토리", letter: "편지", gift: "비제로원 목걸이" }[page],
  );
  notice.hidden = true;
  if (!dialog.open) dialog.showModal();
}
export const modalActive = () => dialog.open;
export function closeModal() {
  if (!dialog.open) return;
  if (dialog.dataset.page === "letter" && !progress.letter) {
    take("letter");
    notify("편지를 보관했어요. 밑에 열쇠가 있어요!");
  }
  dialog.close();
}
export function showBag() {
  el("read").hidden = !progress.letter;
  el("owned").hidden = !progress.key;
  el("empty").hidden = progress.letter;
  el("owned").textContent = progress.unlocked
    ? "작은방 열쇠 · 사용함"
    : "작은방 열쇠";
  show("items");
}
bag.onclick = showBag;
el("read").onclick = () => show("letter");
el("dismiss").onclick = closeModal;
// A touch that opens the letter on canvas pointerup also synthesizes a click.
// Only dismiss for a new gesture that started on the backdrop.
dialog.onpointerdown = (e) => {
  if (e.target === dialog && dialog.dataset.page !== "gift") closeModal();
};
dialog.oncancel = (e) => {
  e.preventDefault();
  closeModal();
};
export function drawGift(renderer, dt) {
  if (dialog.dataset.page === "gift") reveal(renderer, dt);
}
export function glowing() {
  return drawer.open && !progress.key;
}
function collect() {
  if (current === gift) {
    restart();
    show("gift");
  } else if (current === letter) show("letter");
  else if (current === key) {
    take("key");
    notify("작은방 열쇠를 인벤토리에 넣었어요.");
  }
}
pickup.onclick = collect;
export function hitItem(ray, list) {
  if (!current || (current !== gift && !list.includes(drawer))) return false;
  if (!ray.intersectObject(current, true).length) return false;
  collect();
  return true;
}
export function questFrame(p, overview, inside, s, c, selected) {
  shade.visible = !progress.unlocked && !inside;
  gift.visible = progress.unlocked;
  letter.visible = !progress.letter;
  key.visible = !progress.key;
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.006);
  paper.emissiveIntensity = glowing() ? 0.15 + 1.12 * pulse : 0;
  brass.emissiveIntensity = 0.3 + pulse;
  const dx = gift.position.x - p.x,
    dz = gift.position.z - p.z;
  const near =
    gift.visible &&
    roomAt(p.x, p.z) === "작은방" &&
    Math.hypot(dx, dz) < 1.57 &&
    (!inside || dx * s + dz * c < 0);
  current = overview
    ? null
    : near
      ? gift
      : selected === drawer && glowing() && drawer.progress === 1
        ? progress.letter
          ? key
          : letter
        : null;
  pickup.hidden = !current;
  const label =
    current === gift
      ? "선물 상자 열기"
      : current === letter
        ? "편지 펼치기"
        : "열쇠 줍기";
  if (current && pickup.textContent !== label) pickup.textContent = label;
  const count = Number(progress.letter) + Number(progress.key);
  bag.lastElementChild.hidden = !count;
  if (bag.lastElementChild.textContent !== String(count))
    bag.lastElementChild.textContent = count;
}
