import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    process.env.PAGES_URL || new URL("./dist/index.html", import.meta.url).href,
  );
  await p.waitForSelector("canvas", { timeout: 5000 });
  async function snap(name) {
    await p.waitForTimeout(1500);
    await p.screenshot({ path: "preview/" + name + ".jpg", quality: 92 });
  }
  await snap("living");
  await p.keyboard.press("m");
  await snap("map");
  await p.keyboard.down("ArrowRight");
  await p.waitForFunction(
    () => document.querySelector("#room").textContent === "주방",
    null,
    { timeout: 10000 },
  );
  await p.keyboard.up("ArrowRight");
  await p.click("#sound");
  assert.equal(await p.getAttribute("#sound", "aria-pressed"), "true");
  await p.click("#sound");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.mouse.move(180, 620);
  await p.mouse.down();
  await p.mouse.move(90, 620);
  await p.waitForFunction(
    () => document.querySelector("#room").textContent === "거실",
    null,
    { timeout: 10000 },
  );
  await p.mouse.up();
  await p.click("#map");
  assert.equal(await p.getAttribute("#map", "aria-pressed"), "false");
  await p.waitForSelector("body.inside");
  await snap("phone");
  await p.keyboard.press("v");
  await p.waitForSelector("body:not(.inside)");
  await p.keyboard.press("v");
  await p.waitForSelector("body.inside");
  assert.deepEqual(errors, []);
  console.log("Offline HTML, movement, drag, map and audio controls passed");
} finally {
  await browser.close();
}
