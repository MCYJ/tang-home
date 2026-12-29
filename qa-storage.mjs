import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 1080, height: 720 },
    hasTouch: true,
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.goto("http://127.0.0.1:5173");
  await p.waitForSelector("canvas", { timeout: 5000 });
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
    await p.waitForTimeout(580);
  };
  async function snap(name) {
    if (["fridge", "freezer", "drawer"].includes(name)) {
      await action.filter({ hasText: "닫기" }).waitFor({ timeout: 6000 });
      await p.locator("#inspection").waitFor({ timeout: 3000 });
    } else await p.waitForTimeout(1050);
    await p.screenshot({ path: "preview/" + name + ".jpg", quality: 92 });
  }
  const action = p.locator("#action");
  await set(4.46, 1.37);
  await p.keyboard.press("e");
  await snap("fridge");
  assert.match(await action.innerText(), /냉장실 · 닫기/);
  await p.tap("#cycle");
  await p.tap("#action");
  await snap("freezer");
  assert.match(await action.innerText(), /냉동실 · 닫기/);
  await set(2.623, 4.21);
  await snap("guitar");
  await set(5.15, 3.264);
  await p.keyboard.press("r");
  await p.keyboard.press("r");
  await snap("rug");
  await set(3.552, 5.43);
  await p.keyboard.press("e");
  await snap("drawer");

  assert.match(await action.innerText(), /안방 서랍 1단 · 닫기/);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.keyboard.press("q");
  await action.filter({ hasText: "안방 서랍 2단" }).waitFor({ timeout: 4000 });
  await p.tap("#action");
  await action.filter({ hasText: "닫기" }).waitFor({ timeout: 5000 });
  await snap("drawer-phone");
  await p.tap("#inspection");
  await p.locator("#inspection").waitFor({ state: "hidden", timeout: 3000 });
  await p.tap("#action");
  await action.filter({ hasText: "열기" }).waitFor({ timeout: 5000 });
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
