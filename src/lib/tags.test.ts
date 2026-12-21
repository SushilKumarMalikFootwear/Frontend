import { test } from "node:test";
import assert from "node:assert/strict";
import { cardLabels, filterLabels } from "./tags.ts";

test("a card shows the shop's own labels first, two at most", () => {
  assert.deepEqual(cardLabels(["New arrival", "Top selling", "Super soft"]), ["Super soft", "New arrival"]);
  assert.deepEqual(cardLabels(["Top selling"]), ["Top selling"]);
  assert.deepEqual(cardLabels([]), []);
});

test("the filter lists New arrival and Top selling before the shop's own labels", () => {
  assert.deepEqual(filterLabels(["Light", "New arrival", "Super soft", "Top selling"]), ["New arrival", "Top selling", "Light", "Super soft"]);
  assert.deepEqual(filterLabels(["Light"]), ["Light"]);
});
