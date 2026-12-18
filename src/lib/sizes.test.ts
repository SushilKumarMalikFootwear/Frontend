import { test } from "node:test";
import assert from "node:assert/strict";
import { sizeListText } from "./sizes.ts";

test("no sizes gives empty text", () => assert.equal(sizeListText([]), ""));
test("one size", () => assert.equal(sizeListText(["7"]), "size 7"));
test("ascending run is a range", () => assert.equal(sizeListText(["5", "6", "7", "8"]), "sizes 5 – 8"));
test("kids sizes wrapping to 1 are listed", () =>
  assert.equal(sizeListText(["8", "9", "10", "1", "2"]), "sizes 8, 9, 10, 1, 2"));
test("non-numeric sizes are listed, not ranged", () =>
  assert.equal(sizeListText(["S", "M", "L"]), "sizes S, M, L"));
test("a repeated size is not a range", () => assert.equal(sizeListText(["7", "7"]), "sizes 7, 7"));
