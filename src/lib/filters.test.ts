import { test } from "node:test";
import assert from "node:assert/strict";
import { activeChips, categoryCovers, groupCategories } from "./filters.ts";
import type { ProductCard } from "./types.ts";

test("chips list chosen filters, but not the page or sort", () => {
  assert.deepEqual(activeChips(new URLSearchParams("tag=New arrival&size=7&page=2&sort=price_asc")), [
    { key: "tag", label: "New arrival" },
    { key: "size", label: "Size 7" },
  ]);
});

test("a category fixed by the page address is not a removable chip", () => {
  assert.deepEqual(activeChips(new URLSearchParams("category=School Shoes&size=4"), "School Shoes"), [
    { key: "size", label: "Size 4" },
  ]);
});

test("a category chosen in the query is a chip", () => {
  assert.deepEqual(activeChips(new URLSearchParams("category=School Shoes")), [{ key: "category", label: "School Shoes" }]);
});

test("an age id shows its label", () => {
  const ages = [{ id: "2-5y", label: "2.5 – 5.5 years" }];
  assert.deepEqual(activeChips(new URLSearchParams("age=2-5y"), undefined, ages), [{ key: "age", label: "Age 2.5 – 5.5 years" }]);
});

test("an unknown age id still shows something readable", () => {
  assert.deepEqual(activeChips(new URLSearchParams("age=9-12y")), [{ key: "age", label: "Age 9-12y" }]);
});

test("a search shows as Search: word", () => {
  assert.deepEqual(activeChips(new URLSearchParams("q=kats")), [{ key: "q", label: "Search: kats" }]);
});

test("empty values make no chip", () => {
  assert.deepEqual(activeChips(new URLSearchParams("tag=&q=")), []);
});

test("groupCategories sorts the shop's categories into Kids, Men and Women with short labels", () => {
  const groups = groupCategories(["Child Crocs", "Gents Sandal", "Ladies Belly", "Girl's Fancy Sandal", "School Shoes", "Hawai chappal"]);
  assert.deepEqual(groups, [
    { label: "Kids", items: [{ value: "Child Crocs", label: "Crocs" }, { value: "Girl's Fancy Sandal", label: "Girl's Fancy Sandal" }, { value: "School Shoes", label: "School Shoes" }] },
    { label: "Men", items: [{ value: "Gents Sandal", label: "Sandal" }, { value: "Hawai chappal", label: "Hawai chappal" }] },
    { label: "Women", items: [{ value: "Ladies Belly", label: "Belly" }] },
  ]);
});

test("a category that fits no group still shows, under More", () => {
  assert.deepEqual(groupCategories(["Socks"]), [{ label: "More", items: [{ value: "Socks", label: "Socks" }] }]);
});

test("groupCategories leaves out empty groups", () => {
  assert.deepEqual(groupCategories(["Gents Slipper"]), [{ label: "Men", items: [{ value: "Gents Slipper", label: "Slipper" }] }]);
});

const card = (category: string, image: string | null, in_stock = true) =>
  ({ category, in_stock, colors: [{ id: "c", color: "Black", image, in_stock }] }) as unknown as ProductCard;

test("categoryCovers picks the first in-stock photo per category and counts its styles", () => {
  const covers = categoryCovers([
    card("School Shoes", null),
    card("School Shoes", "sold.jpg", false),
    card("School Shoes", "a.jpg"),
    card("School Shoes", "b.jpg"),
    card("Gents Sandal", "g.jpg"),
  ]);
  assert.deepEqual(covers, {
    "School Shoes": { image: "a.jpg", thumb: null, podium: false, count: 4 },
    "Gents Sandal": { image: "g.jpg", thumb: null, podium: false, count: 1 },
  });
});

test("categoryCovers falls back to an out-of-stock photo, then to none", () => {
  assert.deepEqual(categoryCovers([card("Ladies Belly", "old.jpg", false)]), { "Ladies Belly": { image: "old.jpg", thumb: null, podium: false, count: 1 } });
  assert.deepEqual(categoryCovers([card("Hawai chappal", null)]), { "Hawai chappal": { image: null, thumb: null, podium: false, count: 1 } });
});
