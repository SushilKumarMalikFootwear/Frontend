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

test("a name it can't read gives null, so the photo is shown instead", () => {
  assert.equal(swatchColours("Crm/Xyz"), null);
  assert.equal(swatchColours(""), null);
});

test("two colours split diagonally, three in thirds, one is solid", () => {
  assert.equal(swatchBackground(["#111111"]), "#111111");
  assert.equal(swatchBackground(["#111111", "#eeeeee"]), "linear-gradient(135deg, #111111 50%, #eeeeee 50%)");
  assert.equal(
    swatchBackground(["#111111", "#222222", "#333333"]),
    "conic-gradient(from 45deg, #111111 0 33.3%, #222222 0 66.6%, #333333 0)",
  );
});
