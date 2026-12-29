import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1000, height: 660 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("http://127.0.0.1:5173");
  await p.waitForSelector("canvas", { timeout: 4500 });
  for (const [name, x, z, yaw, pitch] of [
    ["view", 3.82, 2.16, 1.1, -0.232],
    ["work", 2.39, 2.21, 0.34, -0.32],
    ["sleep", 3.39, 3.86, 2.18, -0.33],
    ["cook", 4.66, 2.966, -0.47, -0.22],
    ["wash", 4.47, 4.975, -2.29, -0.4],
    ["store", 7.18, 4.4, 2.37, -0.21],
  ]) {
    if (name !== "view")
      await p.evaluate(
        async ([x, z, yaw, pitch]) => {
          (
            await import(
              performance
                .getEntriesByType("resource")
                .find((e) => e.name.includes("/game/player.js")).name
            )
          ).player.position.set(x, 0, z);
          window.pose(yaw, pitch);
        },
        [x, z, yaw, pitch],
      );
    await p.waitForTimeout(680);
    await p.screenshot({
      path: "preview/inside-" + name + ".jpg",
      quality: 93,
    });
  }
  const pose = async (x, z, a, t) =>
    p.evaluate(
      async ([x, z, a, t]) => {
        const { player } = await import(
          performance
            .getEntriesByType("resource")
            .find((e) => e.name.includes("/game/player.js")).name
        );
        player.position.set(x, 0, z);
        window.pose(a, t);
      },
      [x, z, a, t],
    );
  await pose(4.45, 1.891, 0, -0.34);
  await p
    .locator("#action")
    .filter({ hasText: "냉장실" })
    .waitFor({ timeout: 6000 });
  await p.keyboard.press("e");
  await p
    .locator("#action")
    .filter({ hasText: "닫기" })
    .waitFor({ timeout: 6000 });
  await p.keyboard.press("e");
  await p
    .locator("#action")
    .filter({ hasText: "열기" })
    .waitFor({ timeout: 6000 });
  await pose(4.54, 3.56, 1.57, -0.25);
  await p
    .locator("#action")
    .filter({ hasText: "안방" })
    .waitFor({ timeout: 6000 });
  await p.keyboard.press("e");
  await p
    .locator("#action")
    .filter({ hasText: "닫기" })
    .waitFor({ timeout: 6000 });
  await p.keyboard.down("w");
  await p
    .locator("#room")
    .filter({ hasText: "안방" })
    .waitFor({ timeout: 6000 });
  await p.keyboard.up("w");
  await pose(3.82, 2.16, 0, -0.24);
  await p.setViewportSize({ width: 390, height: 844 });
  const cdp = await p.context().newCDPSession(p);
  const touch = (type, touchPoints) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  await cdp.send("Emulation.setTouchEmulationEnabled", {
    enabled: true,
    maxTouchPoints: 3,
  });
  await touch("touchStart", [
    { id: 2, x: 77, y: 696 },
    { id: 3, x: 235, y: 482 },
  ]);
  await touch("touchMove", [
    { id: 2, x: 137, y: 696 },
    { id: 3, x: 316, y: 522 },
  ]);
  await p
    .locator("#room")
    .filter({ hasText: "주방" })
    .waitFor({ timeout: 8000 });
  await touch("touchEnd", []);
  await p.screenshot({ path: "preview/inside-touch.jpg" });
  assert.deepEqual(errors, []);
  console.log(
    "Interior camera, door passage, fridge and two-finger touch passed",
  );
} finally {
  await browser.close();
}
