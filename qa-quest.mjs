import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({
    viewport: { width: 900, height: 660 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") {
      console.log(m.text());
      errors.push(m.text());
    }
  });
  await p.goto("http://localhost:5173");
  p.setDefaultTimeout(6500);
  await p.waitForSelector("canvas");
  const pose = async (x, z, yaw, pitch = -0.3) => {
    await p.evaluate(
      async ([x, z, yaw, pitch]) => {
        const { player } = await import("/game/player.js");
        player.position.set(x, 0, z);
        window.pose(yaw, pitch);
      },
      [x, z, yaw, pitch],
    );
    await p.waitForTimeout(670);
  };
  const snap = async (name) => {
    await p.waitForTimeout(380);
    await p.screenshot({ path: "preview/quest-" + name + ".jpg", quality: 93 });
  };
  const act = async (text) =>
    p.locator("#action").filter({ hasText: text }).click();
  await pose(6.6, 2.95, Math.PI);
  await act("잠김");
  await p.waitForSelector("#notice");
  await p.keyboard.press("m");
  await snap("locked");
  await p.keyboard.press("m");
  await pose(6.6, 1.65, 0, -0.79);
  await p.setViewportSize({ width: 390, height: 844 });
  await act("주방 서랍 3단");
  await p.waitForSelector("#pickup");
  await snap("drawer");
  await p.touchscreen.tap(195, 428);
  await p.waitForSelector("#letter");
  await p.waitForTimeout(710);
  await snap("letter");
  await p.touchscreen.tap(10, 100);
  await p.locator("#pickup").filter({ hasText: "열쇠" }).waitFor();
  await snap("key");
  await p.tap("#inspection");
  await p.tap("#bag");
  await p.waitForSelector("#owned");
  await p.tap("#read");
  await p.tap("#dismiss");
  await p.setViewportSize({ width: 900, height: 660 });
  await pose(6.6, 2.95, Math.PI);
  await act("열쇠로 열기");
  await p.locator("#action").filter({ hasText: "문 닫기" }).waitFor();
  await p.keyboard.down("w");
  await p.locator("#room").filter({ hasText: "작은방" }).waitFor();
  await p.keyboard.up("w");
  await pose(7.86, 5.29, -0.36, -0.27);
  await snap("shelf");
  await p.mouse.click(501, 268);
  await p.waitForSelector("#story[data-page=gift][open]");
  await p.waitForTimeout(1200);
  await snap("open");
  await p.waitForTimeout(4900);
  await snap("necklace");
  await p.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await p.tap("#dismiss");
  await p.setViewportSize({ width: 900, height: 660 });
  await pose(7.7, 4.56, 2.21, -0.27);
  await snap("rack");
  await pose(4.47, 4.84, -2.46, -0.31);
  await snap("bath");
  await pose(4.84, 4.87, 2.85, -0.39);
  await snap("shower");
  assert.deepEqual(errors, []);
  console.log("Quest passed");
} finally {
  await b.close();
}
