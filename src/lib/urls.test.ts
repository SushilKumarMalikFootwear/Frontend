import { test } from "node:test";
import assert from "node:assert/strict";
import { listPath } from "./urls.ts";

test("listPath adds the page size after the filters", () => {
  assert.equal(listPath({ category: "School Shoes", size: "7" }), "/public/products?category=School+Shoes&size=7&limit=24");
});

// Build-time data for a category page is looked up by this exact address.
test("listPath for a category alone matches the shop's own request", () => {
  assert.equal(listPath({ category: "Child Sports Shoes" }), "/public/products?category=Child+Sports+Shoes&limit=24");
});
