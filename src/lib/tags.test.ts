import { test } from "node:test";
import assert from "node:assert/strict";
import { cardLabel, filterLabels, labelKind } from "./tags.ts";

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

test("card labels: Top selling and New arrival get their own look, any case", () => {
  assert.equal(labelKind("Top selling"), "top");
  assert.equal(labelKind("NEW ARRIVAL"), "new");
  assert.equal(labelKind("Super soft"), "own");
});
