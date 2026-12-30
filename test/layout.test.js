import { progress, take } from "../game/progress.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  doors,
  toggleDoor,
  nearestDoor,
  stepDoors,
  start,
  rooms,
  move,
  valid,
  roomAt,
} from "../game/layout.js";
import "./mock-canvas.js";
import "../game/home.js";

test("spawn and every room reachable around furniture", (t) => {
  for (const d of doors) d.open = true;
  stepDoors(1);
  t.after(() => {
    for (const d of doors) d.open = false;
    stepDoors(1);
  });
  assert.ok(valid(...start));
  const seen = new Set(),
    places = new Set(),
    queue = [[0, 0]];
  for (const [i, j] of queue) {
    const key = i + "," + j;
    if (seen.has(key)) continue;
    seen.add(key);
    const x = start[0] + i * 0.05,
      z = start[1] + j * 0.05;
    if (!valid(x, z)) continue;
    places.add(roomAt(x, z));
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
  }
  assert.deepEqual(places, new Set(rooms.map((r) => r[0])));
  for (const [x, z] of [
    [-0.7, 5.26],
    [2.88, 4.37],
    [4.44, 5.83],
    [7.63, 5.44],
    [7.78, 1.65],
    [8.4, 3.32],
    [0.46, 1.99],
    [6, 1.5],
  ]) {
    assert.ok(
      seen.has(
        [
          Math.round((x - start[0]) / 0.05),
          Math.round((z - start[1]) / 0.05),
        ].join(","),
      ) && valid(x, z),
      [x, z].join(","),
    );
  }
});
test("high-speed movement cannot pass walls or furniture", () => {
  for (const [x, z, dx, dz, check] of [
    [8.3, 3.3, 10, 0, (p) => p.x < 8.9],
    [2.48, 1.68, 0, 10, (p) => p.z < 2.4],
    [3.36, 1.7, 0, 10, (p) => p.z < 3.1],
    [-0.66, 2.25, -10, 0, (p) => p.x > -1.65],
    [6.2, 2, 0, -11, (p) => p.z > 0.7],
  ]) {
    const p = { x, z };
    assert.ok(valid(x, z));
    move(p, dx, dz);
    assert.ok(valid(p.x, p.z) && check(p));
  }
});
test("each door opens, blocks during travel and never closes on a person", (t) => {
  t.after(() =>
    Object.assign(progress, { key: false, letter: false, unlocked: false }),
  );
  for (const d of doors) {
    const x = d.x + (d.side ? 0 : d.length / 2),
      z = d.z + (d.side ? d.length / 2 : 0);
    const p = {
      x: x + (d.side ? (d.front || d.slide ? -0.61 : 0.61) : 0),
      z: z - (d.side ? 0 : 0.56),
    };
    if (d.name === "거실 베란다") p.x = 0.54;
    if (d.name === "현관 커튼") p.x = 7.01;
    assert.ok(valid(p.x, p.z), d.name);
    assert.equal(nearestDoor(p), d, d.name);
    if (d.name === "작은방") {
      take("key");
      assert.equal(progress.key, false);
      assert.equal(toggleDoor(d, p), false);
      take("letter");
      take("key");
      assert.equal(progress.unlocked, false);
      assert.equal(toggleDoor(d, { x, z }), false);
      assert.equal(progress.unlocked, false);
    }
    assert.ok(!valid(x, z));
    assert.ok(toggleDoor(d, p));
    stepDoors(0.13);
    assert.ok(!valid(x, z));
    stepDoors(1);
    assert.equal(valid(x, z), !d.front, d.name);
    assert.ok(!toggleDoor(d, { x, z }));
    assert.ok(toggleDoor(d, p));
    stepDoors(1);
    assert.ok(!valid(x, z));
  }
});

import {
  compartments,
  nearbyStorage,
  toggleStorage,
  updateStorage,
} from "../game/storage.js";
test("every storage front is reachable and can open and close independently", (t) => {
  for (const d of doors) d.open = true;
  stepDoors(1);
  t.after(() => {
    for (const d of doors) d.open = false;
    stepDoors(1);
  });
  const visited = new Set(),
    queue = [[0, 0]],
    available = new Set();
  for (const [i, j] of queue) {
    const key = i + "," + j;
    if (visited.has(key)) continue;
    visited.add(key);
    const x = start[0] + i * 0.06,
      z = start[1] + j * 0.06;
    if (!valid(x, z)) continue;
    queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
    for (const d of nearbyStorage({ x, z })) {
      if (available.has(d)) continue;
      const p = { x, z };
      if (!toggleStorage(d, p)) continue;
      assert.ok(valid(p.x, p.z), d.name);
      updateStorage(p, 0.5, d, 0, 1, false);
      assert.equal(d.progress, 1, d.name);
      assert.ok(nearbyStorage(p).includes(d), d.name);
      assert.ok(compartments.every((other) => other === d || !other.open));
      assert.ok(toggleStorage(d, p));
      updateStorage(p, 0.5, d, 0, 1, false);
      assert.equal(d.progress, 0, d.name);
      available.add(d);
    }
  }
  assert.ok(compartments.length >= 25);
  assert.deepEqual(
    compartments.filter((d) => !available.has(d)).map((d) => d.name),
    [],
  );
});

test("utility and entry use curtains, bedroom has a solid window sill", () => {
  assert.deepEqual(
    doors
      .filter((d) => d.curtain)
      .map((d) => d.name)
      .sort(),
    ["주방 커튼", "현관 커튼"].sort(),
  );
  for (const z of [1.65, 3.22]) {
    const crossing = doors.filter(
      (d) => d.side && d.x === 7.4 && d.z < z && d.z + d.length > z,
    );
    assert.equal(crossing.length, 1);
    assert.ok(crossing[0].curtain);
  }
  for (let z = 3.15; z < 6.5; z += 0.05) assert.equal(valid(0, z), false);
});
