import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PALETTE, PAIRS, PAIRS_ON_TILE, contrast } from "./palette.ts";

test("contrast matches the WCAG formula on known values", () => {
  assert.equal(Math.round(contrast("#000000", "#FFFFFF") * 10) / 10, 21);
  assert.equal(Math.round(contrast("#777777", "#FFFFFF") * 100) / 100, 4.48);
});

for (const mode of ["light", "dark"] as const) {
  for (const [fg, bg] of PAIRS) {
    test(`${mode}: ${fg} on ${bg} is at least 4.5:1`, () => {
      const c = contrast(PALETTE[mode][fg], PALETTE[mode][bg]);
      assert.ok(c >= 4.5, `${PALETTE[mode][fg]} on ${PALETTE[mode][bg]} is ${c.toFixed(2)}`);
    });
  }
  // Product tiles stay light in both themes, so text on them is always the dark ink.
  for (const fg of PAIRS_ON_TILE) {
    test(`${mode}: ${fg} on the photo tile is at least 4.5:1`, () => {
      const c = contrast(fg, PALETTE[mode].tile);
      assert.ok(c >= 4.5, `${fg} on ${PALETTE[mode].tile} is ${c.toFixed(2)}`);
    });
  }
}

test("globals.css declares every palette token with the same value", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const block = (selector: string) => {
    const start = css.indexOf(selector + " {");
    assert.ok(start >= 0, `missing ${selector} block`);
    return css.slice(start, css.indexOf("}", start));
  };
  const blocks = { light: block(":root"), dark: block('[data-theme="dark"]') };
  for (const mode of ["light", "dark"] as const) {
    for (const [token, hex] of Object.entries(PALETTE[mode])) {
      assert.ok(
        blocks[mode].toLowerCase().includes(`--${token}: ${hex.toLowerCase()};`),
        `${mode} block lacks --${token}: ${hex};`,
      );
    }
  }
});

// Dark tokens must apply before any script runs, for phones set to dark mode
// (the theme script only runs once Next.js has loaded).
test("globals.css applies dark tokens from prefers-color-scheme unless light was chosen", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  const media = css.indexOf("@media (prefers-color-scheme: dark)");
  assert.ok(media >= 0, "missing prefers-color-scheme dark block");
  const start = css.indexOf(':root:not([data-theme="light"]) {', media);
  assert.ok(start >= 0, 'missing :root:not([data-theme="light"]) inside the media block');
  const block = css.slice(start, css.indexOf("}", start)).toLowerCase();
  for (const [token, hex] of Object.entries(PALETTE.dark)) {
    assert.ok(block.includes(`--${token}: ${hex.toLowerCase()};`), `media dark block lacks --${token}: ${hex};`);
  }
});
