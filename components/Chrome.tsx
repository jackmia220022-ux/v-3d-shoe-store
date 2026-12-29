"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { asset, BASE } from "@/lib/data";
import { useStore, round2, Order } from "@/lib/store";

export const openBag = () => dispatchEvent(new CustomEvent("v-open-bag"));

export function VLogo({ className = "h-7 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true" fill="currentColor">
      <path d="M2 2h13l13 24L44 2h18L34 38H24L2 2z" />
    </svg>
  );
}

function useEsc(close: () => void, open: boolean) {
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", on);
    document.body.style.overflow = "hidden";
    return () => { removeEventListener("keydown", on); document.body.style.overflow = ""; };
  }, [open, close]);
}

export default function Chrome({ children, dark = true, overlay = false }: { children: React.ReactNode; dark?: boolean; overlay?: boolean }) {
  const s = useStore();
  const path = usePathname();
  const [bag, setBag] = useState(false);
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [account, setAccount] = useState(false);
  const [checkout, setCheckout] = useState(false);
  useEffect(() => {
    const on = () => setBag(true);
    addEventListener("v-open-bag", on);
    return () => removeEventListener("v-open-bag", on);
  }, []);
  const ink = dark ? "text-white" : "text-[#14161a]";
  const pill = dark ? "border-white/50 text-white" : "border-black/30 text-[#14161a]";
  const links: [string, string][] = [["Shoes", "/shoes/"], ["Inside", "/inside/"], ["About", "/about/"]];
  return (
    <div className="min-h-screen">
      {s.admin.settings.demoBanner && (
        <p className="bg-[#14161a] px-4 py-2 text-center text-xs font-bold text-white">
          Demo storefront — real 3D, demo checkout · promo <span className="text-[#cdea45]">DRIFT10</span> takes 10% off over $100 · free shipping over $150
        </p>
      )}
      <header className={`${overlay ? "absolute inset-x-0 top-8 z-40" : "sticky top-0 z-40 bg-inherit backdrop-blur"} ${ink}`}>
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-4 sm:px-8">
          <Link href="/" aria-label="V home" className="flex items-center gap-2">
            <VLogo />
            <span className="sr-only">V — 3D Shoe Store</span>
          </Link>
          <nav aria-label="Main" className={`mx-auto hidden items-center gap-1 rounded-full border px-2 py-1.5 sm:flex ${pill}`}>
            {links.map(([label, href]) => (
              <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-bold transition hover:bg-[#cdea45] hover:text-black ${path === href ? "bg-[#cdea45] text-black" : ""}`}>{label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <label className="sr-only" htmlFor="currency">Currency</label>
            <select id="currency" value={s.currency} onChange={(e) => s.setCurrency(e.target.value as never)}
              className={`hidden min-h-11 rounded-full border bg-transparent px-3 text-sm font-bold md:block ${pill} [&>option]:text-black`}>
              <option value="USD">$ USD</option><option value="EUR">€ EUR</option><option value="BDT">৳ BDT</option>
            </select>
            <button onClick={() => setSearch(true)} aria-label="Search shoes" className={`grid h-11 w-11 place-items-center rounded-full border ${pill}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </button>
            <button onClick={() => setAccount(true)} aria-label={s.user ? `Account ${s.user}` : "Sign in"} className={`hidden h-11 w-11 place-items-center rounded-full border sm:grid ${pill}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>
            </button>
            <button onClick={() => setBag(true)} className="min-h-11 rounded-full bg-[#cdea45] px-5 font-black text-black transition hover:brightness-110">
              Bag{s.count > 0 ? ` · ${s.count}` : ""}
            </button>
            <button onClick={() => setMenu(true)} aria-label="Open menu" className={`grid h-11 w-11 place-items-center rounded-full border ${pill}`}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
            </button>
          </div>
        </div>
      </header>
      {children}
      <Footer />
      {menu && <MenuSheet close={() => setMenu(false)} openSearch={() => { setMenu(false); setSearch(true); }} openAccount={() => { setMenu(false); setAccount(true); }} />}
      {search && <SearchOverlay close={() => setSearch(false)} />}
      {account && <AccountModal close={() => setAccount(false)} />}
      {bag && <BagDrawer close={() => setBag(false)} checkout={() => { setBag(false); setCheckout(true); }} />}
      {checkout && <CheckoutModal close={() => setCheckout(false)} />}
    </div>
  );
}

function Footer() {
  const s = useStore();
  const [email, setEmail] = useState(""); const [msg, setMsg] = useState("");
  return (
    <footer className="bg-[#14161a] text-white">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <VLogo className="h-12 w-20 text-[#cdea45]" />
          <p className="mt-4 max-w-xs font-medium text-white/70">V — 3D Shoe Store. This is not a video. Drag the shoe, switch the colour, check the specs, then decide.</p>
          <p className="mono mt-4 text-white/50">Demo storefront · no real payments</p>
        </div>
        <nav aria-label="Shop" className="space-y-2">
          <p className="mono text-[#cdea45]">Shop</p>
          {s.models.filter((m) => !m.hidden).map((m) => (
            <Link key={m.id} href={`/product/${m.id}/`} className="block min-h-8 font-bold text-white/85 hover:text-white">{m.name} · {m.cat}</Link>
          ))}
        </nav>
        <nav aria-label="Company" className="space-y-2">
          <p className="mono text-[#cdea45]">Company</p>
          <Link href="/shoes/" className="block min-h-8 font-bold text-white/85">All shoes</Link>
          <Link href="/inside/" className="block min-h-8 font-bold text-white/85">Inside the shoe</Link>
          <Link href="/about/" className="block min-h-8 font-bold text-white/85">About + size guide</Link>
          <a href={`${BASE}/admin/`} className="block min-h-8 font-bold text-white/85">Admin (demo)</a>
        </nav>
        <form onSubmit={(e) => {
          e.preventDefault();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg("Enter a valid email."); return; }
          setMsg("You're on the list. First drop news soon (demo — nothing is sent)."); setEmail(""); s.logEvent("Newsletter signup");
        }}>
          <p className="mono text-[#cdea45]">Drop list</p>
          <p className="mt-2 font-medium text-white/70">New colourways first. No spam, ever.</p>
          <div className="mt-3 flex gap-2">
            <label className="sr-only" htmlFor="news-email">Email</label>
            <input id="news-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
              className="min-h-12 min-w-0 flex-1 rounded-full bg-white/10 px-4 font-bold text-white placeholder:text-white/40" />
            <button className="min-h-12 shrink-0 rounded-full bg-[#cdea45] px-5 font-black text-black">Join</button>
          </div>
          {msg && <p role="status" className="mt-2 text-sm font-bold text-[#cdea45]">{msg}</p>}
        </form>
      </div>
      <p className="border-t border-white/10 px-4 py-4 text-center text-xs font-medium text-white/50">
        Concept store inspired by a reel. Procedural 3D is stylised, not a photoreal scan. Prices/stock are demo data.
      </p>
    </footer>
  );
}

function Sheet({ title, close, children, wide }: { title: string; close: () => void; children: React.ReactNode; wide?: boolean }) {
  useEsc(close, true);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.querySelector<HTMLElement>("input,button:not([data-close])")?.focus(); }, []);
  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={close}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`fade-up max-h-[92dvh] w-full overflow-y-auto rounded-t-[2rem] bg-white p-6 shadow-2xl sm:rounded-[2rem] ${wide ? "max-w-2xl" : "max-w-lg"}`}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="display text-3xl">{title}</h2>
          <button data-close onClick={close} aria-label="Close" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-black/5 text-xl font-black">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function MenuSheet({ close, openSearch, openAccount }: { close: () => void; openSearch: () => void; openAccount: () => void }) {
  const s = useStore();
  return (
    <Sheet title="Menu" close={close}>
      <nav className="space-y-1" aria-label="Menu">
        {[["Home", "/"], ["Shoes", "/shoes/"], ["Inside", "/inside/"], ["About + size guide", "/about/"]].map(([l, h]) => (
          <Link key={h} href={h} onClick={close} className="display block rounded-2xl px-4 py-3 text-3xl hover:bg-[#cdea45]/40">{l}</Link>
        ))}
        <button onClick={openSearch} className="display block w-full rounded-2xl px-4 py-3 text-left text-3xl hover:bg-[#cdea45]/40">Search</button>
        <button onClick={openAccount} className="display block w-full rounded-2xl px-4 py-3 text-left text-3xl hover:bg-[#cdea45]/40">{s.user ? `Hi, ${s.user}` : "Sign in"}</button>
      </nav>
      <div className="mt-5 flex items-center gap-2 border-t pt-5">
        <span className="mono">Currency</span>
        {(["USD", "EUR", "BDT"] as const).map((c) => (
          <button key={c} aria-pressed={s.currency === c} onClick={() => s.setCurrency(c)}
            className={`min-h-11 rounded-full px-4 font-black ${s.currency === c ? "bg-[#14161a] text-white" : "bg-black/5"}`}>{c === "USD" ? "$" : c === "EUR" ? "€" : "৳"} {c}</button>
        ))}
      </div>
      <p className="mt-4 font-bold text-black/60">Wishlist: {s.wishlist.length} saved · Bag: {s.count} item{s.count === 1 ? "" : "s"}</p>
    </Sheet>
  );
}

function SearchOverlay({ close }: { close: () => void }) {
  const s = useStore();
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    return s.models.filter((m) => !m.hidden && (!t || `${m.name} ${m.cat} ${m.tagline} ${m.colourways.map((c) => c.name).join(" ")}`.toLowerCase().includes(t)));
  }, [q, s.models]);
  return (
    <Sheet title="Search" close={close} wide>
      <label className="sr-only" htmlFor="search-q">Search shoes</label>
      <input id="search-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “trail”, “volt”, “Drift”…"
        className="min-h-14 w-full rounded-full bg-black/5 px-5 text-lg font-bold" />
      <div className="mt-4 space-y-2">
        {results.length === 0 && <p className="rounded-2xl bg-black/5 p-5 font-bold">No shoes match “{q}”. Try a category — road, trail, court.</p>}
        {results.map((m) => (
          <Link key={m.id} href={`/product/${m.id}/`} onClick={close} className="flex items-center gap-4 rounded-3xl bg-black/[0.04] p-3 transition hover:bg-[#cdea45]/35">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(m.colourways[0].pair)} alt="" className="h-16 w-16 rounded-2xl object-cover" />
            <span className="flex-1"><span className="display block text-2xl">{m.name}</span><span className="font-medium text-black/60">{m.cat} · {m.tagline}</span></span>
            <span className="font-black">{s.money(m.price)}</span>
          </Link>
        ))}
      </div>
    </Sheet>
  );
}

function AccountModal({ close }: { close: () => void }) {
  const s = useStore();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [err, setErr] = useState("");
  if (s.user) return (
    <Sheet title={`Hi, ${s.user}`} close={close}>
      <p className="font-medium text-black/70">Demo account — your bag, wishlist and orders live in this browser only. No password, no server.</p>
      <p className="mt-3 font-bold">Wishlist {s.wishlist.length} · Bag {s.count} · Orders {s.admin.orders.filter((o) => !o.sample).length}</p>
      <button onClick={() => { s.setUser(""); s.say("Signed out"); close(); }} className="mt-5 min-h-12 w-full rounded-full bg-[#14161a] font-black text-white">Sign out</button>
    </Sheet>
  );
  return (
    <Sheet title="Sign in" close={close}>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (name.trim().length < 2) return setErr("Tell us your name (2+ characters).");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("Enter a valid email.");
        s.setUser(name.trim()); s.say(`Welcome, ${name.trim()} (demo account)`); close();
      }} className="space-y-3">
        <p className="font-medium text-black/70">Demo sign-in — no password, nothing leaves this browser.</p>
        <label className="block font-bold">Name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="mt-1 min-h-12 w-full rounded-2xl bg-black/5 px-4" /></label>
        <label className="block font-bold">Email<input value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" className="mt-1 min-h-12 w-full rounded-2xl bg-black/5 px-4" /></label>
        {err && <p role="alert" className="font-bold text-red-700">{err}</p>}
        <button className="min-h-12 w-full rounded-full bg-[#cdea45] font-black text-black">Sign in (demo)</button>
      </form>
    </Sheet>
  );
}

export function totals(s: ReturnType<typeof useStore>) {
  const discount = s.promo ? round2(s.subtotal * s.promo.pct / 100) : 0;
  const after = round2(s.subtotal - discount);
  const shipping = s.cart.length === 0 || after >= s.admin.settings.freeOver ? 0 : s.admin.settings.shippingFee;
  const tax = round2(after * s.admin.settings.taxPct / 100);
  return { discount, after, shipping, tax, total: round2(after + shipping + tax) };
}

function BagDrawer({ close, checkout }: { close: () => void; checkout: () => void }) {
  const s = useStore();
  const [code, setCode] = useState(""); const [err, setErr] = useState("");
  const t = totals(s);
  const toFree = Math.max(0, s.admin.settings.freeOver - t.after);
  return (
    <Sheet title={`Bag${s.count ? ` · ${s.count}` : ""}`} close={close} wide>
      {s.cart.length === 0 ? (
        <div className="rounded-3xl bg-black/[0.04] p-6 text-center">
          <p className="display text-3xl">Your bag is empty.</p>
          <p className="mt-2 font-medium text-black/60">Drag a shoe in 3D, pick a colour and size, and it lands here.</p>
          <Link href="/shoes/" onClick={close} className="mt-4 inline-block min-h-12 rounded-full bg-[#14161a] px-6 py-3 font-black text-white">Browse shoes</Link>
        </div>
      ) : (<>
        <div className="mb-4">
          <p className="text-sm font-bold">{toFree > 0 ? `${s.money(toFree)} away from free shipping` : "Free shipping unlocked"}</p>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-black/10" role="progressbar" aria-valuenow={Math.min(100, t.after / s.admin.settings.freeOver * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping">
            <div className="h-full rounded-full bg-[#9dc41f] transition-all" style={{ width: `${Math.min(100, t.after / s.admin.settings.freeOver * 100)}%` }} />
          </div>
        </div>
        <ul className="space-y-3">
          {s.cart.map((l) => (
            <li key={l.key} className="flex gap-3 rounded-3xl bg-black/[0.04] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(l.img)} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="display text-xl">{l.name}</p>
                <p className="text-sm font-medium text-black/60">{l.colour} · EU {l.size} · {l.sku}</p>
                <p className="font-black">{s.money(l.price * l.qty)} <span className="font-medium text-black/50">({s.money(l.price)} each)</span></p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => s.setQty(l.key, 0)} aria-label={`Remove ${l.name}`} className="grid h-9 w-9 place-items-center rounded-full bg-black/5 font-black">×</button>
                <div className="flex items-center gap-1">
                  <button aria-label="Decrease quantity" onClick={() => s.setQty(l.key, l.qty - 1)} className="grid h-10 w-10 place-items-center rounded-full bg-black/5 font-black">−</button>
                  <span className="w-6 text-center font-black" aria-label={`Quantity ${l.qty}`}>{l.qty}</span>
                  <button aria-label="Increase quantity" onClick={() => s.setQty(l.key, l.qty + 1)} className="grid h-10 w-10 place-items-center rounded-full bg-black/5 font-black">+</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        {s.promo ? (
          <p className="mt-4 flex items-center justify-between rounded-2xl bg-[#cdea45]/40 px-4 py-3 font-bold">
            {s.promo.code} · −{s.promo.pct}%
            <button onClick={s.removePromo} className="min-h-10 rounded-full bg-black/10 px-3 font-black">Remove</button>
          </p>
        ) : (
          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); setErr(s.applyPromo(code)); }}>
            <label className="sr-only" htmlFor="promo">Promo code</label>
            <input id="promo" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code (DRIFT10)" className="min-h-12 min-w-0 flex-1 rounded-full bg-black/5 px-4 font-bold uppercase" />
            <button className="min-h-12 shrink-0 rounded-full bg-[#14161a] px-5 font-black text-white">Apply</button>
          </form>
        )}
        {err && <p role="alert" className="mt-2 font-bold text-red-700">{err}</p>}
        <dl className="mt-5 space-y-1.5 border-t border-dashed pt-4 font-bold">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{s.money(s.subtotal)}</dd></div>
          {t.discount > 0 && <div className="flex justify-between text-green-800"><dt>Promo discount</dt><dd>−{s.money(t.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{t.shipping === 0 ? "Free" : s.money(t.shipping)}</dd></div>
          <div className="flex justify-between"><dt>Tax ({s.admin.settings.taxPct}%)</dt><dd>{s.money(t.tax)}</dd></div>
          <div className="display flex justify-between pt-2 text-3xl"><dt>Total</dt><dd>{s.money(t.total)}</dd></div>
        </dl>
        <button onClick={checkout} className="mt-4 min-h-14 w-full rounded-full bg-[#cdea45] text-lg font-black text-black">Checkout (demo)</button>
        <p className="mt-2 text-center text-xs font-medium text-black/50">Demo checkout — no real payment is taken.</p>
      </>)}
    </Sheet>
  );
}

function CheckoutModal({ close }: { close: () => void }) {
  const s = useStore();
  const t = totals(s);
  const [f, setF] = useState({ name: s.user, email: "", phone: "", address: "", city: "", pay: "Card (demo)" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Order | null>(null);
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  if (done) return (
    <Sheet title="Order confirmed" close={close}>
      <div className="rounded-3xl bg-[#cdea45]/35 p-6 text-center">
        <p className="display text-4xl">{done.id}</p>
        <p className="mt-2 font-bold">Thanks {done.name.split(" ")[0]} — {done.lines.reduce((a, l) => a + l.qty, 0)} pair(s), {s.money(done.total)} total.</p>
        <p className="mt-1 font-medium text-black/65">Demo order saved to the admin panel. No payment was taken and nothing ships.</p>
      </div>
      <Link href="/shoes/" onClick={close} className="mt-4 block min-h-12 rounded-full bg-[#14161a] py-3 text-center font-black text-white">Keep browsing</Link>
    </Sheet>
  );
  const field = (k: keyof typeof f, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block font-bold">{label}
      <input value={f[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errs[k]} {...props}
        className={`mt-1 min-h-12 w-full rounded-2xl bg-black/5 px-4 ${errs[k] ? "outline outline-2 outline-red-600" : ""}`} />
      {errs[k] && <span role="alert" className="mt-1 block text-sm font-bold text-red-700">{errs[k]}</span>}
    </label>
  );
  return (
    <Sheet title="Checkout" close={close} wide>
      <form onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        const er: Record<string, string> = {};
        if (f.name.trim().length < 2) er.name = "Enter your full name.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) er.email = "Enter a valid email.";
        if (f.phone.replace(/\D/g, "").length < 7) er.phone = "Enter a valid phone number.";
        if (f.address.trim().length < 6) er.address = "Enter your street address.";
        if (f.city.trim().length < 2) er.city = "Enter your city.";
        setErrs(er);
        if (Object.keys(er).length) return;
        setBusy(true);
        setTimeout(() => {
          const order = s.placeOrder({
            name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim(), address: f.address.trim(), city: f.city.trim(),
            lines: s.cart, subtotal: s.subtotal, discount: t.discount, shipping: t.shipping, tax: t.tax, total: t.total,
            promo: s.promo?.code,
          });
          setDone(order); setBusy(false);
        }, 700);
      }} className="space-y-3" noValidate>
        <div className="grid gap-3 sm:grid-cols-2">
          {field("name", "Full name", { autoComplete: "name" })}
          {field("email", "Email", { autoComplete: "email", inputMode: "email" })}
          {field("phone", "Phone", { autoComplete: "tel", inputMode: "tel" })}
          {field("city", "City", { autoComplete: "address-level2" })}
        </div>
        {field("address", "Street address", { autoComplete: "street-address" })}
        <fieldset>
          <legend className="font-bold">Payment (demo)</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Card (demo)", "Cash on delivery", "Wallet (demo)"].map((p) => (
              <button type="button" key={p} aria-pressed={f.pay === p} onClick={() => set("pay", p)}
                className={`min-h-11 rounded-full px-4 font-black ${f.pay === p ? "bg-[#14161a] text-white" : "bg-black/5"}`}>{p}</button>
            ))}
          </div>
        </fieldset>
        <dl className="space-y-1 rounded-3xl bg-black/[0.04] p-4 font-bold">
          {s.cart.map((l) => <div key={l.key} className="flex justify-between gap-3"><dt>{l.name} · {l.colour} · EU {l.size} × {l.qty}</dt><dd>{s.money(l.price * l.qty)}</dd></div>)}
          {t.discount > 0 && <div className="flex justify-between text-green-800"><dt>Promo {s.promo?.code}</dt><dd>−{s.money(t.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Shipping</dt><dd>{t.shipping === 0 ? "Free" : s.money(t.shipping)}</dd></div>
          <div className="flex justify-between"><dt>Tax</dt><dd>{s.money(t.tax)}</dd></div>
          <div className="display flex justify-between border-t border-dashed pt-2 text-3xl"><dt>Total</dt><dd>{s.money(t.total)}</dd></div>
        </dl>
        <button disabled={busy || s.cart.length === 0} className="min-h-14 w-full rounded-full bg-[#cdea45] text-lg font-black text-black disabled:opacity-50">
          {busy ? "Placing order…" : `Place demo order · ${s.money(t.total)}`}
        </button>
        <p className="text-center text-xs font-medium text-black/50">No real payment, no real shipment. The order appears in Admin → Orders.</p>
      </form>
    </Sheet>
  );
}
export { Sheet };
