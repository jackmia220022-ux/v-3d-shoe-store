"use client";
import React, { useEffect, useMemo, useState } from "react";
import { SIZES, asset, BASE } from "@/lib/data";
import { defaultAdmin, useStore } from "@/lib/store";

const SECTIONS = ["Dashboard", "Products", "Variants & inventory", "Media", "Orders", "Customers", "Promotions", "Content", "Settings", "Analytics", "Backup"] as const;
type Section = (typeof SECTIONS)[number];
const STATUSES = ["Confirmed", "Packing", "Shipped", "Delivered", "Cancelled"];
const usd = (n: number) => `$${n.toFixed(2)}`;

export default function AdminClient() {
  const s = useStore();
  const [pin, setPin] = useState(""); const [unlocked, setUnlocked] = useState(false);
  const [tries, setTries] = useState(0); const [lockUntil, setLockUntil] = useState(0); const [pinErr, setPinErr] = useState("");
  const [section, setSection] = useState<Section>("Dashboard");
  useEffect(() => { if (sessionStorage.getItem("vshoes-admin") === "1") setUnlocked(true); }, []);
  if (!unlocked) return (
    <main className="grid min-h-screen place-items-center bg-[#232833] p-4">
      <form className="w-full max-w-sm rounded-[2rem] bg-white p-8 shadow-2xl" onSubmit={(e) => {
        e.preventDefault();
        if (Date.now() < lockUntil) return setPinErr("Too many tries — wait a few seconds.");
        if (pin === "2468") { sessionStorage.setItem("vshoes-admin", "1"); setUnlocked(true); }
        else {
          const t = tries + 1; setTries(t);
          if (t >= 3) { setLockUntil(Date.now() + 10000); setTries(0); setPinErr("Wrong PIN. Paused 10 seconds."); }
          else setPinErr("Wrong PIN. Hint for Olivia: 2468 (demo gate, not security).");
        }
      }}>
        <p className="display text-5xl">V <span className="text-[#7ba30d]">ADMIN</span></p>
        <p className="mt-2 font-medium text-black/65">Demo panel. PIN <b>2468</b> — a demo gate, not real security. Data lives in this browser only.</p>
        <label className="mt-5 block font-bold">PIN
          <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" autoComplete="off"
            className="mt-1 min-h-12 w-full rounded-2xl bg-black/5 px-4 text-center text-2xl tracking-[.5em]" />
        </label>
        {pinErr && <p role="alert" className="mt-2 font-bold text-red-700">{pinErr}</p>}
        <button className="mt-4 min-h-12 w-full rounded-full bg-[#cdea45] font-black text-black">Unlock</button>
        <a href={`${BASE}/`} className="mt-3 block min-h-11 py-2 text-center font-bold underline">← Back to store</a>
      </form>
    </main>
  );
  return (
    <main className="min-h-screen bg-[#f2f1ec]">
      <header className="sticky top-0 z-40 flex flex-wrap items-center gap-3 bg-[#14161a] px-4 py-3 text-white">
        <p className="display text-3xl">V <span className="text-[#cdea45]">ADMIN</span></p>
        <span className="rounded-full bg-[#cdea45] px-3 py-1 text-xs font-black text-black">DEMO · browser data · PIN not security</span>
        <div className="ml-auto flex gap-2">
          <a href={`${BASE}/`} className="min-h-11 rounded-full bg-white px-4 py-2.5 font-black text-black">View store</a>
          <button onClick={() => { sessionStorage.removeItem("vshoes-admin"); setUnlocked(false); }} className="min-h-11 rounded-full bg-[#cdea45] px-4 font-black text-black">Lock</button>
        </div>
      </header>
      <div className="mx-auto grid max-w-[1440px] lg:grid-cols-[240px_1fr]">
        <nav aria-label="Admin sections" className="no-scrollbar flex gap-2 overflow-x-auto p-4 lg:flex-col lg:overflow-visible">
          {SECTIONS.map((x) => (
            <button key={x} aria-current={section === x} onClick={() => setSection(x)}
              className={`min-h-11 shrink-0 rounded-full px-4 text-left font-black ${section === x ? "bg-[#14161a] text-white" : "bg-white"}`}>{x}</button>
          ))}
        </nav>
        <section className="min-w-0 p-4 pt-0 lg:pt-4">
          <h1 className="display text-5xl">{section}</h1>
          {section === "Dashboard" && <Dashboard go={setSection} />}
          {section === "Products" && <Products />}
          {section === "Variants & inventory" && <Inventory />}
          {section === "Media" && <Media />}
          {section === "Orders" && <Orders />}
          {section === "Customers" && <Customers />}
          {section === "Promotions" && <Promos />}
          {section === "Content" && <Content />}
          {section === "Settings" && <Settings />}
          {section === "Analytics" && <Analytics />}
          {section === "Backup" && <Backup />}
        </section>
      </div>
    </main>
  );
}

function Card({ title, children }: { title?: string; children: React.ReactNode }) {
  return <div className="rounded-3xl bg-white p-5 shadow-sm">{title && <h2 className="display mb-3 text-3xl">{title}</h2>}{children}</div>;
}
const inputCls = "min-h-11 rounded-xl bg-[#f2f1ec] px-3 font-bold";

function Dashboard({ go }: { go: (s: Section) => void }) {
  const s = useStore(); const orders = s.admin.orders;
  const live = orders.filter((o) => (s.admin.orderStatus[o.id] ?? o.status) !== "Cancelled");
  const revenue = live.reduce((a, o) => a + o.total, 0);
  const low = s.models.flatMap((m) => m.colourways.flatMap((c) => SIZES
    .map((z) => ({ m, c, z, stock: s.stockOf(m, c, z) }))
    .filter((x) => x.stock <= s.admin.settings.lowStock)));
  const top = useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach((o) => o.lines.forEach((l) => map.set(`${l.name} · ${l.colour}`, (map.get(`${l.name} · ${l.colour}`) ?? 0) + l.qty)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [orders]);
  const maxTop = Math.max(1, ...top.map(([, n]) => n));
  const byStatus = STATUSES.map((st) => [st, orders.filter((o) => (s.admin.orderStatus[o.id] ?? o.status) === st).length] as const);
  return (
    <div className="mt-4 space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[["Revenue", usd(revenue)], ["Orders", String(orders.length)], ["Avg order", usd(orders.length ? revenue / orders.length : 0)], ["Wishlist saves", String(s.wishlist.length)], ["Low-stock variants", String(low.length)]].map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-[#14161a] p-5 text-white"><p className="mono text-[#cdea45]">{k}</p><p className="display mt-1 text-4xl">{v}</p></div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Top colourways">
          {top.length === 0 ? <p className="font-medium">No orders yet.</p> : top.map(([n, c]) => (
            <div key={n} className="mb-2"><div className="flex justify-between font-bold"><span>{n}</span><span>{c}</span></div>
              <div className="h-3 rounded-full bg-black/10"><div className="h-full rounded-full bg-[#9dc41f]" style={{ width: `${c / maxTop * 100}%` }} /></div></div>
          ))}
          <p className="mono mt-4 text-black/50">Funnel · views → bag → checkout → orders (events in Analytics)</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {byStatus.map(([st, n]) => <span key={st} className="rounded-full bg-black/5 px-3 py-1.5 text-sm font-black">{st}: {n}</span>)}
          </div>
        </Card>
        <Card title={`Low stock (${low.length})`}>
          {low.slice(0, 8).map(({ m, c, z, stock }) => (
            <p key={`${m.id}${c.id}${z}`} className="flex justify-between border-b border-dashed py-1.5 font-bold">
              <span>{m.name} · {c.name} · EU {z}</span>
              <span className={stock === 0 ? "text-red-700" : ""}>{stock === 0 ? "Sold out" : `${stock} left`}</span>
            </p>
          ))}
          <button onClick={() => go("Variants & inventory")} className="mt-3 min-h-11 rounded-full bg-[#14161a] px-5 font-black text-white">Open inventory</button>
        </Card>
      </div>
      <Card title="Recent orders">
        {orders.slice(0, 5).map((o) => (
          <p key={o.id} className="flex flex-wrap justify-between gap-2 border-b border-dashed py-2 font-bold">
            <span>{o.id} {o.sample && <span className="rounded bg-[#cdea45] px-1 text-xs">SAMPLE</span>} · {o.name}</span>
            <span>{usd(o.total)} · {s.admin.orderStatus[o.id] ?? o.status}</span>
          </p>
        ))}
        <button onClick={() => go("Orders")} className="mt-3 min-h-11 rounded-full bg-[#14161a] px-5 font-black text-white">All orders</button>
      </Card>
    </div>
  );
}

function Products() {
  const s = useStore();
  const upd = (id: string, patch: object, what: string) => s.setAdmin((a) => { a.overrides[id] = { ...a.overrides[id], ...patch }; return a; }, what);
  return (
    <div className="mt-4 space-y-3">
      <p className="font-medium text-black/65">Edits reflect on the storefront in this browser instantly. Existing bag lines keep their add-time prices.</p>
      {s.models.map((m) => (
        <Card key={m.id}>
          <div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(m.colourways[0].pair)} alt="" className="h-14 w-14 rounded-xl object-cover" />
            <div className="min-w-36 flex-1"><p className="font-black">{m.name}</p><p className="mono text-black/50">{m.cat} · {usd(m.price)} · {m.colourways.length} colourways</p></div>
            <label className="font-bold">Name<input defaultValue={m.name} key={m.name} onBlur={(e) => e.target.value.trim() && upd(m.id, { name: e.target.value.trim() }, `Renamed ${m.id}`)} className={`${inputCls} ml-2`} /></label>
            <label className="font-bold">Price ×<input type="number" step="0.05" min="0.1" max="5" defaultValue={s.admin.overrides[m.id]?.priceMul ?? 1} key={String(s.admin.overrides[m.id]?.priceMul ?? 1)}
              onBlur={(e) => { const n = Number(e.target.value); if (n >= 0.1 && n <= 5) { upd(m.id, { priceMul: n }, `Price ×${n} for ${m.name}`); s.say(`${m.name} price updated on storefront`); } }} className={`${inputCls} ml-2 w-24`} /></label>
            <label className="font-bold">Order<input type="number" min="0" max="99" defaultValue={m.order ?? 99} onBlur={(e) => upd(m.id, { order: Number(e.target.value) || 99 }, `Reordered ${m.name}`)} className={`${inputCls} ml-2 w-20`} /></label>
            <button aria-pressed={!!m.hidden} onClick={() => upd(m.id, { hidden: !m.hidden }, `${m.hidden ? "Shown" : "Hidden"} ${m.name}`)}
              className={`min-h-11 rounded-full px-4 font-black ${m.hidden ? "bg-red-700 text-white" : "bg-[#7ba30d] text-white"}`}>{m.hidden ? "Hidden" : "Live"}</button>
          </div>
          <label className="mt-3 block font-bold">Description
            <textarea defaultValue={m.desc} key={m.desc} rows={2} onBlur={(e) => upd(m.id, { desc: e.target.value }, `Description edited ${m.name}`)} className="mt-1 w-full rounded-xl bg-[#f2f1ec] px-3 py-2 font-medium" />
          </label>
        </Card>
      ))}
    </div>
  );
}

function Inventory() {
  const s = useStore();
  const [modelId, setModelId] = useState(s.models[0].id);
  const m = s.models.find((x) => x.id === modelId) ?? s.models[0];
  const setStock = (cid: string, z: number, n: number) =>
    s.setAdmin((a) => { a.stock[`${m.id}:${cid}:${z}`] = Math.max(0, Math.min(999, n)); return a; }, `Stock ${m.name}/${cid}/EU${z} → ${n}`);
  const value = s.models.reduce((sum, mm) => sum + mm.colourways.reduce((a, c) => a + SIZES.reduce((b, z) => b + mm.price * s.stockOf(mm, c, z), 0), 0), 0);
  return (
    <div className="mt-4 space-y-4">
      <Card>
        <p className="font-bold">Inventory value at list prices: <span className="display text-3xl">{usd(value)}</span> · low-stock threshold {s.admin.settings.lowStock}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {s.models.map((x) => (
            <button key={x.id} aria-pressed={modelId === x.id} onClick={() => setModelId(x.id)}
              className={`min-h-11 rounded-full px-4 font-black ${modelId === x.id ? "bg-[#14161a] text-white" : "bg-black/5"}`}>{x.name}</button>
          ))}
          <button onClick={() => s.setAdmin((a) => {
            s.models.forEach((mm) => mm.colourways.forEach((c) => SIZES.forEach((z) => { a.stock[`${mm.id}:${c.id}:${z}`] = s.stockOf(mm, c, z) + 10; })));
            return a;
          }, "Bulk restock +10 everything")} className="min-h-11 rounded-full bg-[#7ba30d] px-5 font-black text-white">Restock everything +10</button>
        </div>
      </Card>
      <Card title={`${m.name} — colour × size`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left font-bold">
            <thead><tr className="mono text-black/50"><th className="py-2">Colourway</th>{SIZES.map((z) => <th key={z}>EU {z}</th>)}</tr></thead>
            <tbody>
              {m.colourways.map((c) => (
                <tr key={c.id} className="border-t border-dashed">
                  <td className="py-2 pr-2">
                    <span className="mr-2 inline-block h-5 w-5 rounded-full align-middle" style={{ background: `linear-gradient(135deg, ${c.swatch[0]} 50%, ${c.swatch[1]} 50%)` }} />
                    {c.name}
                    <span className="mono block text-black/45">{s.skuOf(m, c, 42).replace(/-42$/, "-··")}</span>
                  </td>
                  {SIZES.map((z) => {
                    const st = s.stockOf(m, c, z);
                    return (
                      <td key={z} className="py-2">
                        <div className="flex items-center gap-1">
                          <button aria-label={`Decrease ${c.name} EU ${z}`} onClick={() => setStock(c.id, z, st - 1)} className="grid h-9 w-8 place-items-center rounded-lg bg-black/5 font-black">−</button>
                          <input aria-label={`Stock ${c.name} EU ${z}`} type="number" min="0" value={st}
                            onChange={(e) => setStock(c.id, z, Number(e.target.value) || 0)}
                            className={`h-9 w-14 rounded-lg px-1 text-center font-black ${st === 0 ? "bg-red-100 text-red-700" : st <= s.admin.settings.lowStock ? "bg-amber-100" : "bg-[#f2f1ec]"}`} />
                          <button aria-label={`Increase ${c.name} EU ${z}`} onClick={() => setStock(c.id, z, st + 1)} className="grid h-9 w-8 place-items-center rounded-lg bg-black/5 font-black">+</button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 font-medium text-black/60">Stock 0 disables that size on the storefront immediately. SKU pattern editable per variant in Backup JSON.</p>
      </Card>
    </div>
  );
}

function Media() {
  const s = useStore();
  return (
    <div className="mt-4 space-y-3">
      <p className="font-medium text-black/65">Replace a model&apos;s side photo by URL or upload (max 900 KB). Pair/detail photos stay as generated originals.</p>
      {s.models.map((m) => (
        <Card key={m.id}>
          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(m.side)} alt={s.admin.overrides[m.id]?.alt ?? `${m.name} side`} className="h-20 w-28 rounded-2xl object-cover" />
            <div className="min-w-52 flex-1 space-y-2">
              <p className="font-black">{m.name} · side photo</p>
              <label className="block font-bold">Image URL
                <input placeholder="https://…" className={`${inputCls} mt-1 w-full`} onBlur={(e) => {
                  const v = e.target.value.trim();
                  if (v) { s.setAdmin((a) => { a.overrides[m.id] = { ...a.overrides[m.id], img: v }; return a; }, `Media URL replaced ${m.name}`); s.say(`${m.name} photo updated`); }
                }} />
              </label>
              <label className="block font-bold">Alt text
                <input defaultValue={s.admin.overrides[m.id]?.alt ?? `${m.name} side profile`} className={`${inputCls} mt-1 w-full`}
                  onBlur={(e) => s.setAdmin((a) => { a.overrides[m.id] = { ...a.overrides[m.id], alt: e.target.value }; return a; }, `Alt text ${m.name}`)} />
              </label>
            </div>
            <div className="flex flex-col gap-2">
              <label className="min-h-11 cursor-pointer rounded-full bg-[#14161a] px-5 py-2.5 text-center font-black text-white">
                Upload
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
                  const f = e.target.files?.[0]; if (!f) return;
                  if (f.size > 900_000) { s.say("Image too large — max 900 KB for browser storage."); return; }
                  const r = new FileReader();
                  r.onload = () => { s.setAdmin((a) => { a.overrides[m.id] = { ...a.overrides[m.id], img: String(r.result) }; return a; }, `Media upload ${m.name}`); s.say(`${m.name} photo uploaded`); };
                  r.readAsDataURL(f);
                }} />
              </label>
              <button onClick={() => s.setAdmin((a) => { const o = { ...a.overrides[m.id] }; delete o.img; a.overrides[m.id] = o; return a; }, `Media restored ${m.name}`)}
                className="min-h-11 rounded-full bg-black/5 px-5 font-black">Restore default</button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Orders() {
  const s = useStore();
  const [q, setQ] = useState(""); const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const statusOf = (o: (typeof s.admin.orders)[number]) => s.admin.orderStatus[o.id] ?? o.status;
  const list = s.admin.orders.filter((o) =>
    (filter === "All" || statusOf(o) === filter) &&
    `${o.id} ${o.name} ${o.email}`.toLowerCase().includes(q.trim().toLowerCase()));
  const csv = () => {
    const rows = [["id", "date", "customer", "email", "items", "subtotal", "discount", "shipping", "tax", "total", "status", "sample"],
      ...s.admin.orders.map((o) => [o.id, o.at, o.name, o.email, o.lines.map((l) => `${l.name} ${l.colour} EU${l.size} x${l.qty}`).join("; "), o.subtotal, o.discount, o.shipping, o.tax, o.total, statusOf(o), o.sample ? "sample" : ""])];
    const blob = new Blob([rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "v-orders.csv"; a.click();
    URL.revokeObjectURL(a.href); s.say("Orders CSV downloaded");
  };
  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="order-q">Search orders</label>
        <input id="order-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search id, name, email…" className={`${inputCls} min-w-52 flex-1 bg-white`} />
        <label className="font-bold">Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${inputCls} ml-2 bg-white`}>
            <option>All</option>{STATUSES.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <button onClick={csv} className="min-h-11 rounded-full bg-[#14161a] px-5 font-black text-white">Export CSV</button>
      </div>
      {list.length === 0 && <Card><p className="font-bold">No orders match.</p></Card>}
      {list.map((o) => (
        <Card key={o.id}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-52 flex-1">
              <p className="font-black">{o.id} {o.sample && <span className="rounded bg-[#cdea45] px-1 text-xs">SAMPLE</span>} · {o.name}</p>
              <p className="text-sm font-medium text-black/55">{new Date(o.at).toLocaleString()} · {o.lines.reduce((a, l) => a + l.qty, 0)} item(s) · {usd(o.total)}</p>
            </div>
            <label className="font-bold">Status
              <select value={statusOf(o)} onChange={(e) => s.setAdmin((a) => { a.orderStatus[o.id] = e.target.value; return a; }, `Order ${o.id} → ${e.target.value}`)} className={`${inputCls} ml-2`}>
                {STATUSES.map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
            <button aria-expanded={open === o.id} onClick={() => setOpen(open === o.id ? null : o.id)} className="min-h-11 rounded-full bg-black/5 px-4 font-black">{open === o.id ? "Hide" : "Details"}</button>
            {o.sample && <button onClick={() => s.setAdmin((a) => { a.orders = a.orders.filter((x) => x.id !== o.id); return a; }, `Deleted sample ${o.id}`)} className="min-h-11 rounded-full bg-red-100 px-4 font-black text-red-800">Delete sample</button>}
          </div>
          {open === o.id && (
            <div className="mt-3 rounded-2xl bg-[#f2f1ec] p-4 font-medium">
              <p>{o.email} · {o.phone} · {o.address}, {o.city}</p>
              {o.lines.map((l) => <p key={l.key} className="mt-1 flex justify-between font-bold"><span>{l.name} · {l.colour} · EU {l.size} × {l.qty} <span className="mono text-black/45">{l.sku}</span></span><span>{usd(l.price * l.qty)}</span></p>)}
              <p className="mt-2 flex justify-between border-t border-dashed pt-2 font-black"><span>Subtotal {usd(o.subtotal)} · discount −{usd(o.discount)} · shipping {usd(o.shipping)} · tax {usd(o.tax)}</span><span>{usd(o.total)}</span></p>
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}

function Customers() {
  const s = useStore();
  const [q, setQ] = useState("");
  const map = new Map<string, { name: string; email: string; orders: number; spent: number; last: string }>();
  s.admin.orders.forEach((o) => {
    const cur = map.get(o.email) ?? { name: o.name, email: o.email, orders: 0, spent: 0, last: o.at };
    cur.orders += 1; cur.spent += o.total; if (o.at > cur.last) cur.last = o.at;
    map.set(o.email, cur);
  });
  const list = [...map.values()].filter((c) => `${c.name} ${c.email}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="mt-4 space-y-3">
      <p className="font-medium text-black/65">Derived from orders only — no invented customers. Sample-order customers are marked in Orders.</p>
      <label className="sr-only" htmlFor="cust-q">Search customers</label>
      <input id="cust-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers…" className={`${inputCls} w-full bg-white sm:max-w-sm`} />
      {list.length === 0 && <Card><p className="font-bold">No customers match.</p></Card>}
      {list.map((c) => (
        <Card key={c.email}>
          <div className="flex flex-wrap justify-between gap-2 font-bold">
            <span>{c.name} <span className="font-medium text-black/55">{c.email}</span></span>
            <span>{c.orders} order(s) · {usd(c.spent)} · last {new Date(c.last).toLocaleDateString()}</span>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Promos() {
  const s = useStore();
  const [form, setForm] = useState({ code: "", pct: 15, min: 0, expiry: "2027-12-31" });
  const [err, setErr] = useState("");
  return (
    <div className="mt-4 space-y-3">
      <Card title="New promotion">
        <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => {
          e.preventDefault();
          const code = form.code.trim().toUpperCase();
          if (!/^[A-Z0-9]{3,16}$/.test(code)) return setErr("Code: 3–16 letters/numbers.");
          if (s.admin.promos.some((p) => p.code === code)) return setErr("That code already exists.");
          if (form.pct < 1 || form.pct > 90) return setErr("Percent must be 1–90.");
          setErr("");
          s.setAdmin((a) => { a.promos = [{ code, pct: form.pct, min: form.min, expiry: form.expiry, active: true, uses: 0 }, ...a.promos]; return a; }, `Promo ${code} created`);
          s.say(`Promo ${code} live at checkout`); setForm({ ...form, code: "" });
        }}>
          <label className="font-bold">Code<input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className={`${inputCls} ml-2 w-36 uppercase`} placeholder="SPRING15" /></label>
          <label className="font-bold">% off<input type="number" min="1" max="90" value={form.pct} onChange={(e) => setForm({ ...form, pct: Number(e.target.value) })} className={`${inputCls} ml-2 w-20`} /></label>
          <label className="font-bold">Min $ <input type="number" min="0" value={form.min} onChange={(e) => setForm({ ...form, min: Number(e.target.value) })} className={`${inputCls} ml-2 w-24`} /></label>
          <label className="font-bold">Expiry<input type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} className={`${inputCls} ml-2`} /></label>
          <button className="min-h-11 rounded-full bg-[#14161a] px-5 font-black text-white">Create</button>
          {err && <p role="alert" className="w-full font-bold text-red-700">{err}</p>}
        </form>
      </Card>
      {s.admin.promos.map((p) => (
        <Card key={p.code}>
          <div className="flex flex-wrap items-center gap-3 font-bold">
            <span className="display text-2xl">{p.code}</span>
            <span>−{p.pct}% · min {usd(p.min)} · expires {p.expiry} · used {p.uses}×</span>
            <span className="ml-auto flex gap-2">
              <button aria-pressed={p.active} onClick={() => s.setAdmin((a) => { const x = a.promos.find((y) => y.code === p.code); if (x) x.active = !x.active; return a; }, `Promo ${p.code} ${p.active ? "off" : "on"}`)}
                className={`min-h-11 rounded-full px-4 font-black ${p.active ? "bg-[#7ba30d] text-white" : "bg-red-700 text-white"}`}>{p.active ? "Active" : "Off"}</button>
              <button onClick={() => s.setAdmin((a) => { a.promos = a.promos.filter((y) => y.code !== p.code); return a; }, `Promo ${p.code} deleted`)}
                className="min-h-11 rounded-full bg-red-100 px-4 font-black text-red-800">Delete</button>
            </span>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Content() {
  const s = useStore();
  const fields: [string, string][] = [
    ["heroKicker", "Home hero kicker"], ["shoesTitle", "Shoes page title"],
    ["insideTitle", "Inside page title"], ["aboutTitle", "About page title"],
  ];
  return (
    <div className="mt-4 space-y-3">
      <p className="font-medium text-black/65">Headlines feed the storefront instantly. Keep them short — big type, small screens.</p>
      {fields.map(([key, label]) => (
        <Card key={key}>
          <label className="block font-bold">{label} <span className="font-medium text-black/45">({(s.admin.content[key] ?? "").length}/60)</span>
            <input defaultValue={s.admin.content[key] ?? ""} key={s.admin.content[key]} maxLength={60}
              onBlur={(e) => { const v = e.target.value.trim(); if (v) s.setAdmin((a) => { a.content[key] = v; return a; }, `Content ${key} edited`); }}
              className={`${inputCls} mt-1 w-full`} />
          </label>
        </Card>
      ))}
    </div>
  );
}

function Settings() {
  const s = useStore();
  const st = s.admin.settings;
  const num = (key: keyof typeof st, label: string, step = "1", min = "0") => (
    <label className="block font-bold">{label}
      <input type="number" step={step} min={min} defaultValue={st[key] as number} key={String(st[key])}
        onBlur={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n) && n >= 0) { s.setAdmin((a) => { (a.settings[key] as number) = n; return a; }, `Setting ${key} → ${n}`); s.say("Settings saved"); }
        }} className={`${inputCls} mt-1 w-full`} />
    </label>
  );
  return (
    <div className="mt-4">
      <Card title="Store settings">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {num("eur", "EUR per $1", "0.01")}
          {num("bdt", "BDT per $1", "0.5")}
          {num("shippingFee", "Shipping fee ($)")}
          {num("freeOver", "Free shipping over ($)")}
          {num("taxPct", "Tax %", "0.5")}
          {num("lowStock", "Low-stock threshold")}
        </div>
        <label className="mt-5 flex min-h-11 items-center gap-3 font-bold">
          <input type="checkbox" checked={st.demoBanner} className="h-6 w-6"
            onChange={(e) => s.setAdmin((a) => { a.settings.demoBanner = e.target.checked; return a; }, `Demo banner ${e.target.checked ? "on" : "off"}`)} />
          Show demo banner on storefront
        </label>
        <p className="mt-2 font-medium text-black/60">Currency rates are indicative demo rates, labelled as such at checkout.</p>
      </Card>
    </div>
  );
}

function Analytics() {
  const s = useStore();
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-2">
      <Card title={`Events (${s.admin.events.length})`}>
        {s.admin.events.slice(0, 20).map((e, i) => (
          <p key={i} className="flex justify-between gap-3 border-b border-dashed py-1.5 font-medium">
            <span>{e.what}</span><span className="shrink-0 text-black/45">{new Date(e.at).toLocaleTimeString()}</span>
          </p>
        ))}
        <button onClick={() => s.setAdmin((a) => { a.events = []; return a; }, "Event log cleared")} className="mt-3 min-h-11 rounded-full bg-black/5 px-5 font-black">Clear events</button>
      </Card>
      <Card title={`Admin audit (${s.admin.audit.length})`}>
        {s.admin.audit.length === 0 && <p className="font-medium">No admin changes yet this browser.</p>}
        {s.admin.audit.slice(0, 20).map((e, i) => (
          <p key={i} className="flex justify-between gap-3 border-b border-dashed py-1.5 font-medium">
            <span>{e.what}</span><span className="shrink-0 text-black/45">{new Date(e.at).toLocaleTimeString()}</span>
          </p>
        ))}
      </Card>
    </div>
  );
}

function Backup() {
  const s = useStore();
  const [msg, setMsg] = useState("");
  const [confirmReset, setConfirmReset] = useState("");
  const size = useMemo(() => { try { return Math.round((localStorage.getItem("vshoes-admin-v1") ?? "").length / 102.4) / 10; } catch { return 0; } }, [s.admin]);
  return (
    <div className="mt-4 space-y-3">
      <Card title="Export / import">
        <p className="font-medium text-black/65">Admin data in this browser: about {size} KB. Export before clearing browser data.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => {
            const blob = new Blob([JSON.stringify(s.admin, null, 2)], { type: "application/json" });
            const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "v-admin-backup.json"; a.click();
            URL.revokeObjectURL(a.href); setMsg("Backup downloaded.");
          }} className="min-h-11 rounded-full bg-[#14161a] px-5 font-black text-white">Export JSON</button>
          <label className="min-h-11 cursor-pointer rounded-full bg-black/5 px-5 py-2.5 font-black">
            Import JSON
            <input type="file" accept="application/json" className="sr-only" onChange={(e) => {
              const f = e.target.files?.[0]; if (!f) return;
              f.text().then((text) => {
                try {
                  const parsed = JSON.parse(text);
                  if (!parsed || typeof parsed !== "object" || !("promos" in parsed) || !("orders" in parsed)) throw new Error("shape");
                  if (!confirm("Replace all admin data with this backup?")) return;
                  s.setAdmin(() => ({ ...defaultAdmin(), ...parsed }), "Backup imported");
                  setMsg("Backup imported — storefront updated.");
                } catch { setMsg("That file is not a valid V admin backup."); }
              });
            }} />
          </label>
        </div>
        {msg && <p role="status" className="mt-3 font-bold">{msg}</p>}
      </Card>
      <Card title="Reset to defaults">
        <p className="font-medium text-black/65">Restores products, stock, promos and sample orders. Type RESET to confirm.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="reset-confirm">Type RESET</label>
          <input id="reset-confirm" value={confirmReset} onChange={(e) => setConfirmReset(e.target.value)} placeholder="RESET" className={`${inputCls} uppercase`} />
          <button disabled={confirmReset !== "RESET"} onClick={() => { s.setAdmin(() => defaultAdmin(), "Admin reset to defaults"); setConfirmReset(""); setMsg("Reset done — defaults restored."); }}
            className="min-h-11 rounded-full bg-red-700 px-5 font-black text-white disabled:opacity-40">Reset everything</button>
        </div>
      </Card>
    </div>
  );
}
