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

test("the shop's two-colour names after the clean-up are all read", () => {
  for (const name of ["Black/Fl.Green", "Navy/S.Blue", "Burgundy/Camel", "Camel/Tan", "Sage/Olive", "Tulip/Purple", "Pista/Bt.Green", "R.Blue/N.Green", "Military Grn", "Dark Slate", "Royal Blue"]) {
    assert.ok(swatchColours(name), name);
  }
  assert.equal(swatchColours("S.Blue")?.[0], swatchColours("Sky Blue")?.[0]);
  assert.equal(swatchColours("Royal Blue")?.[0], swatchColours("R.Blue")?.[0]);
});

test("an unknown short form shows the colour after the dot; Mix is blue, red and black", () => {
  assert.deepEqual(swatchColours("S.Grn"), swatchColours("Grn"));
  assert.deepEqual(swatchColours("Kon.Bl/Wht"), swatchColours("Bl/Wht"));
  assert.deepEqual(swatchColours("G/White"), swatchColours("White"));
  assert.deepEqual(swatchColours("N.Blue"), swatchColours("Navy"));
  assert.equal(swatchColours("Mix")?.length, 3);
  assert.equal(swatchColours("Xyz.Qq"), null);
});
