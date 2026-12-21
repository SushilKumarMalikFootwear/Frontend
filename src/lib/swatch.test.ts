import { test } from "node:test";
import assert from "node:assert/strict";
import { swatchColours, swatchBackground } from "./swatch.ts";

test("plain colour names give one colour", () => {
  assert.deepEqual(swatchColours("Black"), ["#1F1F1F"]);
  assert.deepEqual(swatchColours("Pink"), ["#F2A7C3"]);
});

test("shop shorthand is read: Blk/Wht, Wh/Bk, N-Blue, Af.Blu", () => {
  assert.deepEqual(swatchColours("Blk/Wht"), ["#1F1F1F", "#F7F7F5"]);
  assert.deepEqual(swatchColours("Wh/Bk"), ["#F7F7F5", "#1F1F1F"]);
  assert.deepEqual(swatchColours("N-Blue"), ["#1F2F5C"]);
  assert.deepEqual(swatchColours("Wht/Af.Blu"), ["#F7F7F5", "#5D8AA8"]);
  assert.deepEqual(swatchColours("Black-Beige"), ["#1F1F1F", "#D9C7A7"]);
});

test("- and / mean the same", () => {
  for (const [dash, slash] of [
    ["Pink-Purpel", "Pink/Purpel"], ["Wt-Pink", "Wt/Pink"], ["D-Grey-Org", "D/Grey/Org"],
    ["L-Pink", "L/Pink"], ["Air-Force", "Air/Force"], ["Rose-Gold", "Rose/Gold"], ["White-D-Pink", "White/D/Pink"],
  ]) {
    assert.ok(swatchColours(dash), dash);
    assert.deepEqual(swatchColours(dash), swatchColours(slash), dash);
  }
  assert.equal(swatchColours("D-Grey-Org")?.length, 2);
  assert.equal(swatchColours("Air-Force")?.length, 1);
});

test("a name it can't read gives null, so the photo is shown instead", () => {
  assert.equal(swatchColours("Crm/Xyz"), null);
  assert.equal(swatchColours(""), null);
});

test("two colours split diagonally, more in equal slices, one is solid", () => {
  assert.equal(swatchBackground(["#111111"]), "#111111");
  assert.equal(swatchBackground(["#111111", "#eeeeee"]), "linear-gradient(135deg, #111111 50%, #eeeeee 50%)");
  assert.equal(
    swatchBackground(["#111111", "#222222", "#333333"]),
    "conic-gradient(from 45deg, #111111 0 33.3%, #222222 0 66.7%, #333333 0 100.0%)",
  );
});
