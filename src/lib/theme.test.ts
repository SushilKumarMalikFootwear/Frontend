import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveTheme, nextTheme, THEME_KEY, THEME_SCRIPT } from "./theme.ts";

test("a saved theme wins over the system setting", () => {
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
});

test("with nothing saved, the system setting decides", () => {
  assert.equal(resolveTheme(null, true), "dark");
  assert.equal(resolveTheme(null, false), "light");
});

test("a junk saved value is ignored", () => {
  assert.equal(resolveTheme("purple", false), "light");
  assert.equal(resolveTheme("", true), "dark");
});

test("nextTheme flips between light and dark", () => {
  assert.equal(nextTheme("light"), "dark");
  assert.equal(nextTheme("dark"), "light");
});

test("the head script reads the same key and never throws", () => {
  assert.ok(THEME_SCRIPT.includes(JSON.stringify(THEME_KEY)));
  assert.ok(THEME_SCRIPT.includes("try"));
});

test("the head script sets the theme from storage, and falls back when storage throws", () => {
  const run = (stored: string | null | Error, dark: boolean) => {
    const root = { dataset: {} as Record<string, string> };
    const localStorage = {
      getItem: () => {
        if (stored instanceof Error) throw stored;
        return stored;
      },
    };
    const matchMedia = () => ({ matches: dark });
    new Function("document", "localStorage", "matchMedia", THEME_SCRIPT)({ documentElement: root }, localStorage, matchMedia);
    return root.dataset.theme;
  };
  assert.equal(run("dark", false), "dark");
  assert.equal(run("junk", true), "dark");
  assert.equal(run(new Error("blocked"), false), "light");
});
