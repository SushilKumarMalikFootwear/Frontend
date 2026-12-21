"use client";
// Small browser-storage-backed stores for the cart and the logged-in user,
// read with useSyncExternalStore so pages render the same on server and client.
import { useSyncExternalStore } from "react";
import type { User } from "./types";
import { setToken } from "./api";

/** `fix` tidies what an earlier visit saved, e.g. after a rule changed. */
function createStore<T>(key: string, empty: T, fix: (saved: T) => T = (v) => v) {
  let value: T = empty;
  let loaded = false;
  const listeners = new Set<() => void>();

  function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = localStorage.getItem(key);
      if (raw) value = fix(JSON.parse(raw) as T);
    } catch {
      value = empty;
    }
  }

  return {
    get(): T {
      load();
      return value;
    },
    set(next: T) {
      load();
      value = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage blocked: keep working in memory for this visit.
      }
      listeners.forEach((l) => l());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    empty,
  };
}

// ---- Cart ----
// A line may be added without a size (from a product card, or before picking one);
// then sku and size are "" and price is the colour's lowest price. The size is
// chosen in the cart, and an order can only be placed once every line has one.
export type CartItem = {
  sku: string;
  size: string;
  quantity: number;
  group_id: string; // the colour's id ("group--colour")
  name: string;
  color: string;
  price: number;
  mrp: number | null;
  image: string | null;
};

/** Identifies a cart line: size range + size, or the colour while no size is chosen. */
export function lineKey(item: Pick<CartItem, "sku" | "size" | "group_id">): string {
  return item.size ? `${item.sku}|${item.size}` : `${item.group_id}|`;
}

const EMPTY_CART: CartItem[] = [];
// Pairs of one product in one size; another size is its own line. The backend
// checks the same limit (MAX_QUANTITY_PER_ITEM).
export const MAX_QTY = 3;
export const cartStore = createStore<CartItem[]>("nd_cart", EMPTY_CART, (items) =>
  items.map((x) => ({ ...x, quantity: Math.min(x.quantity, MAX_QTY) })),
);

export function useCart(): CartItem[] {
  return useSyncExternalStore(cartStore.subscribe, cartStore.get, () => EMPTY_CART);
}

/** How many pairs of this line are in the cart. */
export function quantityInCart(item: Pick<CartItem, "sku" | "size" | "group_id">): number {
  return cartStore.get().find((x) => lineKey(x) === lineKey(item))?.quantity ?? 0;
}

/** Buy now: puts the line in the cart, without adding again what "Add to cart" already added. */
export function ensureInCart(item: CartItem) {
  const missing = item.quantity - quantityInCart(item);
  if (missing > 0) addToCart({ ...item, quantity: missing });
}

export function addToCart(item: CartItem) {
  const items = cartStore.get();
  const key = lineKey(item);
  const i = items.findIndex((x) => lineKey(x) === key);
  if (i >= 0) {
    const next = [...items];
    next[i] = { ...item, quantity: Math.min(next[i].quantity + item.quantity, MAX_QTY) };
    cartStore.set(next);
  } else {
    cartStore.set([...items, item]);
  }
}

export function setQuantity(key: string, quantity: number) {
  const next = cartStore
    .get()
    .map((x) => (lineKey(x) === key ? { ...x, quantity: Math.min(Math.max(quantity, 1), MAX_QTY) } : x));
  cartStore.set(next);
}

export function removeFromCart(key: string) {
  cartStore.set(cartStore.get().filter((x) => lineKey(x) !== key));
}

/** Sets or changes a line's size. If that size is already in the cart, the two lines are merged. */
export function chooseSize(key: string, size: { sku: string; size: string; price: number; mrp: number | null }) {
  const items = cartStore.get();
  const line = items.find((x) => lineKey(x) === key);
  if (!line) return;
  const updated = { ...line, sku: size.sku, size: size.size, price: size.price, mrp: size.mrp };
  const rest = items.filter((x) => lineKey(x) !== key);
  const twin = rest.findIndex((x) => lineKey(x) === lineKey(updated));
  if (twin >= 0) {
    rest[twin] = { ...rest[twin], quantity: Math.min(rest[twin].quantity + line.quantity, MAX_QTY) };
    cartStore.set(rest);
  } else {
    cartStore.set(items.map((x) => (lineKey(x) === key ? updated : x)));
  }
}

export function replaceCart(items: CartItem[]) {
  cartStore.set(items);
}

// ---- Logged-in user ----
const NO_USER: User | null = null;
export const userStore = createStore<User | null>("nd_user", NO_USER);

export function useUser(): User | null {
  return useSyncExternalStore(userStore.subscribe, userStore.get, () => NO_USER);
}

export function logIn(token: string, user: User) {
  setToken(token);
  userStore.set(user);
}

export function logOut() {
  setToken(null);
  userStore.set(null);
}
