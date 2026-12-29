"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import Chrome from "@/components/Chrome";
import { asset } from "@/lib/data";
import { useStore } from "@/lib/store";

const CATS = ["All", "Road", "Trail", "Court"] as const;
export default function Shoes() {
  const s = useStore();
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");
  const cards = useMemo(() => {
    let list = s.models.filter((m) => !m.hidden)
      .flatMap((m) => m.colourways.map((c) => ({ m, c })));
    if (cat !== "All") list = list.filter(({ m }) => m.cat === cat);
    const t = q.trim().toLowerCase();
    if (t) list = list.filter(({ m, c }) => `${m.name} ${m.cat} ${c.name} ${m.tagline}`.toLowerCase().includes(t));
    if (sort === "low") list = [...list].sort((a, b) => a.m.price - b.m.price);
    if (sort === "high") list = [...list].sort((a, b) => b.m.price - a.m.price);
    if (sort === "rating") list = [...list].sort((a, b) => b.m.rating - a.m.rating);
    return list;
  }, [s.models, cat, q, sort]);
  return (
    <Chrome dark={false}>
      <main className="bg-[#f2f1ec]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
          <p className="mono text-black/50">Shoes · {cards.length} colourways</p>
          <h1 className="display mt-2 text-6xl sm:text-7xl">{s.admin.content.shoesTitle || "Every shoe, every colour."}</h1>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {CATS.map((c) => (
              <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}
                className={`min-h-11 rounded-full px-5 font-black ${cat === c ? "bg-[#14161a] text-white" : "bg-black/5"}`}>{c}</button>
            ))}
            <label className="sr-only" htmlFor="shoe-search">Search shoes</label>
            <input id="shoe-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or colour…"
              className="min-h-11 min-w-44 flex-1 rounded-full bg-white px-4 font-bold sm:max-w-64" />
            <label className="font-bold">Sort
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="ml-2 min-h-11 rounded-full bg-white px-3 font-bold">
                <option value="featured">Featured</option>
                <option value="low">Price low → high</option>
                <option value="high">Price high → low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>
          {cards.length === 0 ? (
            <div className="mt-10 rounded-[2rem] bg-white p-10 text-center">
              <p className="display text-4xl">Nothing matches.</p>
              <p className="mt-2 font-medium text-black/60">Try clearing the search or picking another category.</p>
              <button onClick={() => { setQ(""); setCat("All"); }} className="mt-4 min-h-12 rounded-full bg-[#14161a] px-6 font-black text-white">Reset filters</button>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map(({ m, c }) => {
                const key = `${m.id}:${c.id}`;
                return (
                  <article key={key} className="group relative overflow-hidden rounded-[2rem] transition hover:-translate-y-1" style={{ background: c.bg, color: c.ink }}>
                    <Link href={`/product/${m.id}/?colour=${c.id}`} aria-label={`${m.name} in ${c.name}, view in 3D`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(c.pair)} alt={`${m.name} in ${c.name}`} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                      <div className="flex items-end justify-between gap-3 p-5">
                        <div>
                          <p className="mono opacity-70">{m.cat} · {c.name}</p>
                          <p className="display text-4xl">{m.name}</p>
                          <p className="font-bold opacity-75">★ {m.rating} · {m.weight} g</p>
                        </div>
                        <p className="display text-2xl">{s.money(m.price)}</p>
                      </div>
                    </Link>
                    <button aria-pressed={s.wishlist.includes(key)} aria-label={`Save ${m.name} ${c.name} to wishlist`}
                      onClick={() => { s.toggleWish(key); s.say(s.wishlist.includes(key) ? "Removed from wishlist" : `${m.name} ${c.name} saved`); }}
                      className={`absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full text-lg ${s.wishlist.includes(key) ? "bg-[#cdea45] text-black" : "bg-black/35 text-white backdrop-blur"}`}>
                      {s.wishlist.includes(key) ? "♥" : "♡"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </Chrome>
  );
}
