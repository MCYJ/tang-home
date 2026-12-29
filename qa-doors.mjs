import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 1000, height: 680 },
    hasTouch: true,
  });
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("http://127.0.0.1:5173");
  await p.waitForSelector("canvas", { timeout: 3500 });
  await p.keyboard.press("v");
  await p.waitForSelector("body:not(.inside)");
  const set = async (x, z) => {
    await p.evaluate(
      async ([x, z]) => {
        (
          await import(
            performance
              .getEntriesByType("resource")
              .find((e) => e.name.includes("/game/player.js")).name
          )
        ).player.position.set(x, 0, z);
      },
      [x, z],
    );
    await p.waitForTimeout(420);
  };
  async function snap(name) {
    await p.waitForTimeout(700);
    await p.screenshot({ path: "preview/" + name + ".jpg", quality: 92 });
  }
  await set(4.5, 3.65);
  await snap("door");
  await p.keyboard.press("e");
  await p.waitForSelector("#action:enabled");
  await snap("opened");
  assert.match(await p.innerText("#action"), /닫기/);
  await p.tap("#action");
  await p.waitForTimeout(820);
  assert.match(await p.innerText("#action"), /열기/);
  await p.mouse.click(425, 294);
  await p.waitForTimeout(930);
  assert.match(await p.innerText("#action"), /닫기/);
  await p.keyboard.press("e");
  await p.waitForTimeout(880);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.tap("#action");
  await snap("tap");
  assert.match(await p.innerText("#action"), /닫기/);
  await p.setViewportSize({ width: 1000, height: 680 });
  await set(2.57, 4.104);
  await snap("bedroom");
  await p.keyboard.press("r");
  await snap("headboard");
  await p.keyboard.press("r");
  await p.keyboard.press("r");
} finally {
  await browser.close();
}
