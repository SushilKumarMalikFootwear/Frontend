import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./redirect.ts";

const origin = "https://ndfootwear.example";

test("keeps a page on this site, with its query", () => {
  assert.equal(safeNext("/cart/?x=1", origin), "/cart/?x=1");
});

test("falls back to the account page when there is no next", () => {
  assert.equal(safeNext(null, origin), "/account/");
  assert.equal(safeNext("", origin), "/account/");
});

test("rejects other sites in every spelling browsers accept", () => {
  for (const evil of ["//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com/", "javascript:alert(1)", "\\\\evil.com"]) {
    assert.equal(safeNext(evil, origin), "/account/", evil);
  }
});
