import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchJsonWithRetry } from "./retry.ts";

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const status = (n: number) => new Response("{}", { status: n });
const noWait = async () => {};

function fakeFetch(steps: Array<Response | Error>) {
  let calls = 0;
  const fn = async () => {
    const step = steps[Math.min(calls++, steps.length - 1)];
    if (step instanceof Error) throw step;
    return step;
  };
  return { fn, calls: () => calls };
}

test("returns the JSON on the first success", async () => {
  const f = fakeFetch([ok({ a: 1 })]);
  assert.deepEqual(await fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: noWait }), { a: 1 });
  assert.equal(f.calls(), 1);
});

test("retries a server error, then succeeds", async () => {
  const f = fakeFetch([status(500), ok({ a: 2 })]);
  assert.deepEqual(await fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: noWait }), { a: 2 });
  assert.equal(f.calls(), 2);
});

test("retries a dropped connection, then succeeds", async () => {
  const f = fakeFetch([new TypeError("fetch failed"), ok({ a: 3 })]);
  assert.deepEqual(await fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: noWait }), { a: 3 });
});

test("retries 429 (rate limited)", async () => {
  const f = fakeFetch([status(429), ok({})]);
  await fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: noWait });
  assert.equal(f.calls(), 2);
});

test("does not retry a 404: the answer will not change", async () => {
  const f = fakeFetch([status(404), ok({})]);
  await assert.rejects(fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: noWait }), /HTTP 404/);
  assert.equal(f.calls(), 1);
});

test("gives up after the last attempt with the last error", async () => {
  const f = fakeFetch([status(503)]);
  await assert.rejects(fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: noWait, attempts: 3 }), /HTTP 503/);
  assert.equal(f.calls(), 3);
});

test("waits longer before each retry", async () => {
  const waits: number[] = [];
  const f = fakeFetch([status(500), status(500), ok({})]);
  await fetchJsonWithRetry("/x", { fetchFn: f.fn, sleep: async (ms) => void waits.push(ms), delayMs: 100 });
  assert.deepEqual(waits, [100, 200]);
});
