// One playthrough per page load. Reading the letter reveals the key underneath.
export const progress = { letter: false, key: false, unlocked: false };
export const secretDrawer = "주방 서랍 3단";
export function take(item) {
  if (item === "letter" || (item === "key" && progress.letter))
    progress[item] = true;
}
export function locked(d) {
  return d.name === "작은방" && !progress.unlocked;
}
