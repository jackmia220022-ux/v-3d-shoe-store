"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MODELS, Model, Colourway, baseStock, skuFor } from "./data";

export type Currency = "USD" | "EUR" | "BDT";
export type Line = { key: string; modelId: string; colourId: string; size: number; name: string; colour: string; price: number; qty: number; img: string; sku: string };
export type Order = { id: string; at: string; name: string; email: string; phone: string; address: string; city: string; lines: Line[]; subtotal: number; discount: number; shipping: number; tax: number; total: number; status: string; sample?: boolean; promo?: string };
export type Promo = { code: string; pct: number; active: boolean; expiry: string; min: number; uses: number };
export type AdminState = {
  overrides: Record<string, { name?: string; priceMul?: number; desc?: string; hidden?: boolean; order?: number; img?: string; alt?: string }>;
  stock: Record<string, number>; sku: Record<string, string>;
  promos: Promo[]; orders: Order[]; orderStatus: Record<string, string>;
  settings: { eur: number; bdt: number; shippingFee: number; freeOver: number; taxPct: number; lowStock: number; demoBanner: boolean };
  content: Record<string, string>; audit: { at: string; what: string }[]; events: { at: string; what: string }[];
};
const sampleLine = (mid: string, cid: string, size: number, qty: number): Line => {
  const m = MODELS.find((x) => x.id === mid)!; const c = m.colourways.find((x) => x.id === cid)!;
  return { key: `${mid}:${cid}:${size}`, modelId: mid, colourId: cid, size, name: m.name, colour: c.name, price: m.price, qty, img: c.pair, sku: skuFor(m, c, size) };
};
const mkSample = (id: string, name: string, lines: Line[], status: string, days: number): Order => {
  const sub = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = sub >= 150 ? 0 : 12; const tax = Math.round(sub * 0.08 * 100) / 100;
  return { id, at: new Date(Date.now() - days * 864e5).toISOString(), name, email: "sample@example.com", phone: "+1 555 0100", address: "Sample address", city: "Sample City", lines, subtotal: sub, discount: 0, shipping, tax, total: sub + shipping + tax, status, sample: true };
};
export const defaultAdmin = (): AdminState => ({
  overrides: {}, stock: {}, sku: {},
  promos: [{ code: "DRIFT10", pct: 10, active: true, expiry: "2027-12-31", min: 100, uses: 0 }],
  orders: [
    mkSample("V-SAMPLE1", "Sample · Maya", [sampleLine("drift", "night-shift", 42, 1)], "Delivered", 2),
    mkSample("V-SAMPLE2", "Sample · Leo", [sampleLine("halo", "volt", 44, 1), sampleLine("apex", "court-white", 41, 1)], "Shipped", 1),
    mkSample("V-SAMPLE3", "Sample · Ana", [sampleLine("strata", "ember", 40, 1)], "Packing", 0),
  ],
  orderStatus: {},
  settings: { eur: 0.92, bdt: 122, shippingFee: 12, freeOver: 150, taxPct: 8, lowStock: 3, demoBanner: true },
  content: { heroKicker: "Real 3D. Drag the shoe.", insideTitle: "Inside the flutes.", aboutTitle: "Built around a V.", shoesTitle: "Every shoe, every colour." },
  audit: [], events: [{ at: new Date().toISOString(), what: "Sample event · store opened" }],
});
type Ctx = {
  models: Model[]; cart: Line[]; add: (m: Model, c: Colourway, size: number, qty?: number) => void;
  setQty: (key: string, qty: number) => void; clearCart: () => void;
  wishlist: string[]; toggleWish: (key: string) => void;
  currency: Currency; setCurrency: (c: Currency) => void; money: (usd: number) => string;
  subtotal: number; count: number; promo: Promo | null; applyPromo: (code: string) => string; removePromo: () => void;
  stockOf: (m: Model, c: Colourway, size: number) => number; skuOf: (m: Model, c: Colourway, size: number) => string;
  admin: AdminState; setAdmin: (fn: (a: AdminState) => AdminState, audit?: string) => void;
  placeOrder: (o: Omit<Order, "id" | "at" | "status">) => Order;
  toast: string; say: (m: string) => void; logEvent: (what: string) => void;
  user: string; setUser: (u: string) => void;
};
const C = createContext<Ctx | null>(null);
export const useStore = () => { const v = useContext(C); if (!v) throw new Error("store"); return v; };
const load = <T,>(k: string, d: T): T => { try { const s = localStorage.getItem(k); return s ? { ...d, ...JSON.parse(s) } : d; } catch { return d; } };
export const round2 = (n: number) => Math.round(n * 100) / 100;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<Line[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currency, setCurrency] = useState<Currency>("USD");
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [user, setUser] = useState("");
  const [admin, setAdminState] = useState<AdminState>(defaultAdmin);
  const [toast, setToast] = useState("");
  const ready = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const u = load("vshoes-user-v1", { cart: [] as Line[], wishlist: [] as string[], currency: "USD" as Currency, promoCode: null as string | null, user: "" });
    setCart(Array.isArray(u.cart) ? u.cart : []); setWishlist(u.wishlist ?? []);
    setCurrency(u.currency ?? "USD"); setPromoCode(u.promoCode ?? null); setUser(u.user ?? "");
    setAdminState(load("vshoes-admin-v1", defaultAdmin()));
    ready.current = true;
    const on = (e: StorageEvent) => { if (e.key === "vshoes-admin-v1") setAdminState(load("vshoes-admin-v1", defaultAdmin())); };
    addEventListener("storage", on); return () => removeEventListener("storage", on);
  }, []);
  useEffect(() => { if (ready.current) { try { localStorage.setItem("vshoes-user-v1", JSON.stringify({ cart, wishlist, currency, promoCode, user })); } catch { /* quota */ } } }, [cart, wishlist, currency, promoCode, user]);
  const say = useCallback((m: string) => {
    setToast(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3400);
  }, []);
  const models = useMemo<Model[]>(() => MODELS.map((m) => {
    const o = admin.overrides[m.id] ?? {};
    return {
      ...m, name: o.name ?? m.name, desc: o.desc ?? m.desc, hidden: o.hidden ?? false, order: o.order ?? 99,
      price: Math.round(m.price * (o.priceMul ?? 1)),
      side: o.img ?? m.side,
    };
  }).sort((a, b) => (a.order ?? 99) - (b.order ?? 99)), [admin]);
  const setAdmin = useCallback((fn: (a: AdminState) => AdminState, audit?: string) => {
    const wasReady = ready.current;
    setAdminState((prev) => {
      // Child effects can fire before the provider's load effect; never let a
      // mount-time write (e.g. view logging) clobber stored admin data.
      const base = wasReady ? prev : load("vshoes-admin-v1", defaultAdmin());
      const next = fn(structuredClone(base));
      if (audit) next.audit = [{ at: new Date().toISOString(), what: audit }, ...next.audit].slice(0, 200);
      try { localStorage.setItem("vshoes-admin-v1", JSON.stringify(next)); } catch { /* quota */ }
      return next;
    });
  }, []);
  const logEvent = useCallback((what: string) => setAdmin((a) => { a.events = [{ at: new Date().toISOString(), what }, ...a.events].slice(0, 200); return a; }), [setAdmin]);
  const stockOf = useCallback((m: Model, c: Colourway, size: number) =>
    admin.stock[`${m.id}:${c.id}:${size}`] ?? baseStock(m.id, c.id, size), [admin.stock]);
  const skuOf = useCallback((m: Model, c: Colourway, size: number) =>
    admin.sku[`${m.id}:${c.id}:${size}`] ?? skuFor(m, c, size), [admin.sku]);
  const add = useCallback((m: Model, c: Colourway, size: number, qty = 1) => {
    const key = `${m.id}:${c.id}:${size}`;
    setCart((prev) => {
      const ex = prev.find((l) => l.key === key);
      if (ex) return prev.map((l) => l.key === key ? { ...l, qty: Math.min(10, l.qty + qty) } : l);
      return [...prev, { key, modelId: m.id, colourId: c.id, size, name: m.name, colour: c.name, price: m.price, qty, img: c.pair, sku: skuOf(m, c, size) }];
    });
    say(`${m.name} · ${c.name} · EU ${size} added to bag`);
    logEvent(`Added ${m.name} ${c.name} EU ${size}`);
  }, [say, skuOf, logEvent]);
  const subtotal = round2(cart.reduce((s, l) => s + l.price * l.qty, 0));
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const promo = promoCode ? admin.promos.find((p) => p.code === promoCode && p.active) ?? null : null;
  const applyPromo = useCallback((code: string) => {
    const p = admin.promos.find((x) => x.code === code.trim().toUpperCase());
    if (!p) return "That code doesn't exist.";
    if (!p.active) return "That code is switched off.";
    if (new Date(p.expiry) < new Date()) return "That code has expired.";
    if (subtotal < p.min) return `Needs a subtotal of $${p.min} or more.`;
    setPromoCode(p.code); say(`${p.code} applied — ${p.pct}% off`); return "";
  }, [admin.promos, subtotal, say]);
  const money = useCallback((usd: number) => {
    if (currency === "EUR") return `€${(usd * admin.settings.eur).toFixed(2)}`;
    if (currency === "BDT") return `৳${Math.round(usd * admin.settings.bdt).toLocaleString("en-IN")}`;
    return `$${usd.toFixed(2)}`;
  }, [currency, admin.settings]);
  const placeOrder = useCallback((o: Omit<Order, "id" | "at" | "status">) => {
    const order: Order = { ...o, id: `V-${Math.floor(100000 + Math.random() * 900000)}`, at: new Date().toISOString(), status: "Confirmed" };
    setAdmin((a) => {
      a.orders = [order, ...a.orders];
      if (o.promo) { const pr = a.promos.find((x) => x.code === o.promo); if (pr) pr.uses += 1; }
      o.lines.forEach((l) => { const k = `${l.modelId}:${l.colourId}:${l.size}`; a.stock[k] = Math.max(0, (a.stock[k] ?? baseStock(l.modelId, l.colourId, l.size)) - l.qty); });
      a.events = [{ at: order.at, what: `Order ${order.id} placed · $${order.total.toFixed(2)}` }, ...a.events].slice(0, 200);
      return a;
    }, `Order ${order.id} received`);
    setCart([]); setPromoCode(null);
    return order;
  }, [setAdmin]);
  const value: Ctx = {
    models, cart, add,
    setQty: (k, q) => setCart((c) => q <= 0 ? c.filter((l) => l.key !== k) : c.map((l) => l.key === k ? { ...l, qty: Math.min(10, q) } : l)),
    clearCart: () => setCart([]), wishlist,
    toggleWish: (key) => { setWishlist((w) => w.includes(key) ? w.filter((x) => x !== key) : [...w, key]); },
    currency, setCurrency, money, subtotal, count, promo, applyPromo, removePromo: () => setPromoCode(null),
    stockOf, skuOf, admin, setAdmin, placeOrder, toast, say, logEvent, user, setUser,
  };
  return <C.Provider value={value}>{children}
    {toast && <div role="status" className="pop-in fixed bottom-5 left-1/2 z-[300] max-w-[92vw] -translate-x-1/2 rounded-full bg-[#14161a] px-5 py-3 text-center text-sm font-bold text-white shadow-2xl">{toast}</div>}
  </C.Provider>;
}
