import { test } from "node:test";
import assert from "node:assert/strict";
import { createCache } from "./cache.ts";

function clock(start = 0) {
  let t = start;
  return { now: () => t, advance: (ms: number) => (t += ms) };
}

test("two loads of the same key at once call the loader once", async () => {
  const cache = createCache();
  let calls = 0;
  const fn = async () => {
    calls++;
    return "data";
  };
  const [a, b] = await Promise.all([cache.load("k", fn, 1000), cache.load("k", fn, 1000)]);
  assert.equal(a, "data");
  assert.equal(b, "data");
  assert.equal(calls, 1);
});

test("a value younger than the ttl is returned without calling the loader", async () => {
  const c = clock();
  const cache = createCache(c.now);
  let calls = 0;
  const fn = async () => ++calls;
  await cache.load("k", fn, 1000);
  c.advance(999);
  assert.equal(await cache.load("k", fn, 1000), 1);
  assert.equal(calls, 1);
});

test("after the ttl the loader runs again", async () => {
  const c = clock();
  const cache = createCache(c.now);
  let calls = 0;
  const fn = async () => ++calls;
  await cache.load("k", fn, 1000);
  c.advance(1001);
  assert.equal(await cache.load("k", fn, 1000), 2);
});

test("a failed load is not kept; the next load tries again", async () => {
  const cache = createCache();
  let calls = 0;
  const fn = async () => {
    calls++;
    if (calls === 1) throw new Error("down");
    return "ok";
  };
  await assert.rejects(cache.load("k", fn, 1000), /down/);
  assert.equal(await cache.load("k", fn, 1000), "ok");
  assert.equal(calls, 2);
});

test("seed stores a value that peek returns", () => {
  const cache = createCache();
  assert.equal(cache.peek("k"), undefined);
  cache.seed("k", { a: 1 });
  assert.deepEqual(cache.peek("k"), { a: 1 });
});

test("drop forgets a key, so the next load calls the loader", async () => {
  const cache = createCache();
  let calls = 0;
  const fn = async () => ++calls;
  await cache.load("k", fn, 60_000);
  cache.drop("k");
  assert.equal(cache.peek("k"), undefined);
  assert.equal(await cache.load("k", fn, 60_000), 2);
});

test("a seeded value is shown but stale: the first load refreshes it", async () => {
  const cache = createCache();
  cache.seed("k", "built");
  let calls = 0;
  assert.equal(await cache.load("k", async () => `live ${++calls}`, 60_000), "live 1");
  assert.equal(await cache.load("k", async () => `live ${++calls}`, 60_000), "live 1");
  assert.equal(calls, 1);
});

test("seed does not overwrite a value that is already there", async () => {
  const cache = createCache();
  await cache.load("k", async () => "live", 60_000);
  cache.seed("k", "built");
  assert.equal(cache.peek("k"), "live");
});
