import { test } from "node:test";
import assert from "node:assert/strict";
import { fieldError } from "./checkout.ts";

const PHONE = "Enter a valid 10-digit mobile number.";
const PIN = "Enter a valid 6-digit pincode.";

test("phone accepts the forms the backend accepts", () => {
  for (const v of ["+91 98765 43210", "098765 43210", "9876543210", "91-9876543210"]) {
    assert.equal(fieldError("phone", v), null, v);
  }
});

test("phone rejects short numbers and bad first digits", () => {
  assert.equal(fieldError("phone", "12345"), PHONE);
  assert.equal(fieldError("phone", "5876543210"), PHONE);
  assert.equal(fieldError("phone", ""), PHONE);
});

test("pincode strips spaces like the backend", () => {
  assert.equal(fieldError("pincode", "122001"), null);
  assert.equal(fieldError("pincode", "122 001"), null);
  assert.equal(fieldError("pincode", "022001"), PIN);
  assert.equal(fieldError("pincode", "12200"), PIN);
});

test("name needs two characters after trimming", () => {
  assert.equal(fieldError("name", " a "), "Enter your name.");
  assert.equal(fieldError("name", "Asha"), null);
});

test("line1 and city are required", () => {
  assert.equal(fieldError("line1", "  "), "Enter your house number and street.");
  assert.equal(fieldError("city", ""), "Enter your city.");
  assert.equal(fieldError("city", "Gurugram"), null);
});

test("phone with too many digits or letters is rejected", () => {
  assert.equal(fieldError("phone", "98765432101"), PHONE);
  assert.equal(fieldError("phone", "phone"), PHONE);
});
