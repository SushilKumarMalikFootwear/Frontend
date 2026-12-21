import { test } from "node:test";
import assert from "node:assert/strict";
import { cardLabel, filterLabels } from "./tags.ts";

test("a card shows one label: Top selling, then New arrival, then the shop's own", () => {
  assert.equal(cardLabel(["Super soft", "New arrival", "Top selling"]), "Top selling");
  assert.equal(cardLabel(["Super soft", "New arrival"]), "New arrival");
  assert.equal(cardLabel(["Super soft", "Light"]), "Super soft");
  assert.equal(cardLabel([]), null);
});

test("the filter lists New arrival and Top selling before the shop's own labels", () => {
  assert.deepEqual(filterLabels(["Light", "New arrival", "Super soft", "Top selling"]), ["New arrival", "Top selling", "Light", "Super soft"]);
  assert.deepEqual(filterLabels(["Light"]), ["Light"]);
});
