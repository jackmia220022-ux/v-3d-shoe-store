"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Chrome, { openBag } from "@/components/Chrome";
import { SLIDES, asset } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function Home() {
  const s = useStore();
  const slides = useMemo(() => SLIDES.map(([mid, cid]) => {
    const m = s.models.find((x) => x.id === mid)!;
    const c = m.colourways.find((x) => x.id === cid)!;
    return { m, c };
  }).filter((x) => !x.m.hidden), [s.models]);
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragX = useRef<number | null>(null);
  const go = useCallback((d: number) => setIdx((i) => (i + d + slides.length) % slides.length), [slides.length]);
  useEffect(() => {
    if (paused || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), 6000);
    return () => clearInterval(t);
  }, [paused, go, idx]);
  const cur = slides[idx % slides.length];
  const prev = slides[(idx - 1 + slides.length) % slides.length];
  const next = slides[(idx + 1) % slides.length];
  const wishKey = `${cur.m.id}:${cur.c.id}`;
  return (
    <Chrome dark={cur.c.dark} overlay>
      <main>
        <section
          aria-label="Featured shoes carousel"
          className="relative flex min-h-[100dvh] flex-col overflow-hidden transition-colors duration-700"
          style={{ background: cur.c.bg, color: cur.c.ink }}
          onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
          onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
          tabIndex={0}
        >
          <p className="mono absolute top-24 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap opacity-70 sm:top-28">
            {s.admin.content.heroKicker || "Real 3D. Drag the shoe."}
          </p>
          {/* neighbours */}
          <button aria-label={`Previous: ${prev.m.name} ${prev.c.name}`} onClick={() => go(-1)}
            className="absolute top-1/2 left-0 z-0 hidden w-[26vw] max-w-72 -translate-x-[38%] -translate-y-1/2 opacity-70 blur-[3px] transition hover:opacity-90 md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(prev.c.pair)} alt="" className="hero-mask aspect-square w-full object-cover" />
          </button>
          <button aria-label={`Next: ${next.m.name} ${next.c.name}`} onClick={() => go(1)}
            className="absolute top-1/2 right-0 z-0 hidden w-[26vw] max-w-72 translate-x-[38%] -translate-y-1/2 opacity-70 blur-[3px] transition hover:opacity-90 md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset(next.c.pair)} alt="" className="hero-mask aspect-square w-full object-cover" />
          </button>
          {/* centre pair */}
          <div className="relative z-[1] mx-auto flex w-full max-w-[1440px] flex-1 items-center justify-center px-4 pt-36 pb-56 sm:pb-48"
            onPointerDown={(e) => { dragX.current = e.clientX; }}
            onPointerUp={(e) => {
              if (dragX.current === null) return;
              const dx = e.clientX - dragX.current; dragX.current = null;
              if (dx < -50) go(1); else if (dx > 50) go(-1);
            }}>
            <Link href={`/product/${cur.m.id}/?colour=${cur.c.id}`} aria-label={`Open ${cur.m.name} in ${cur.c.name} — 3D product view`}
              className="floaty block w-[min(78vw,560px)]" draggable={false}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={wishKey} src={asset(cur.c.pair)} alt={`${cur.m.name} in ${cur.c.name}, floating crossed pair`}
                className="hero-mask fade-up aspect-square w-full object-cover" draggable={false} />
            </Link>
          </div>
          {/* name + actions */}
          <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-end justify-between gap-4 px-4 pb-8 sm:px-8">
            <div className="min-w-0">
              <p className="mono opacity-70">{cur.m.cat} · {cur.c.name} · {idx + 1} / {slides.length}</p>
              <h1 key={cur.m.id + cur.c.id} className="display fade-up text-[clamp(3.4rem,11vw,8.5rem)] leading-[0.9]">{cur.m.name}</h1>
              <p className="mt-1 text-lg font-bold opacity-80">{cur.m.tagline} <span className="opacity-70">{s.money(cur.m.price)}</span></p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="flex gap-2">
                <button aria-label="Previous shoe" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center rounded-full border border-current text-xl font-black">←</button>
                <button aria-label="Next shoe" onClick={() => go(1)} className="grid h-12 w-12 place-items-center rounded-full border border-current text-xl font-black">→</button>
                <button aria-pressed={s.wishlist.includes(wishKey)} aria-label="Save to wishlist"
                  onClick={() => { s.toggleWish(wishKey); s.say(s.wishlist.includes(wishKey) ? "Removed from wishlist" : `${cur.m.name} saved to wishlist`); }}
                  className={`grid h-12 w-12 place-items-center rounded-full border text-xl ${s.wishlist.includes(wishKey) ? "border-transparent bg-[#cdea45] text-black" : "border-current"}`}>
                  {s.wishlist.includes(wishKey) ? "♥" : "♡"}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/product/${cur.m.id}/?colour=${cur.c.id}`} className="min-h-12 rounded-full bg-[#cdea45] px-6 py-3 font-black text-black">View in 3D</Link>
                <button onClick={() => { s.add(cur.m, cur.c, 42); openBag(); }} className="min-h-12 rounded-full border border-current px-6 font-black">
                  Quick add EU 42
                </button>
              </div>
              <div className="flex gap-1.5" role="tablist" aria-label="Choose shoe">
                {slides.map((sl, i) => (
                  <button key={sl.m.id + sl.c.id} role="tab" aria-selected={i === idx} aria-label={`${sl.m.name} ${sl.c.name}`}
                    onClick={() => setIdx(i)} className={`h-2.5 rounded-full transition-all ${i === idx ? "w-8 bg-[#cdea45]" : "w-2.5 bg-current opacity-40"}`} />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#f2f1ec] px-4 py-16 sm:px-8" aria-label="All models">
          <div className="mx-auto max-w-[1440px]">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="display text-5xl sm:text-6xl">Pick your fighter.</h2>
              <Link href="/shoes/" className="min-h-12 rounded-full bg-[#14161a] px-6 py-3 font-black text-white">All shoes + filters</Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {s.models.filter((m) => !m.hidden).map((m) => (
                <Link key={m.id} href={`/product/${m.id}/`} className="group overflow-hidden rounded-[2rem] transition hover:-translate-y-1" style={{ background: m.colourways[0].bg, color: m.colourways[0].ink }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(m.colourways[0].pair)} alt={`${m.name} pair`} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="flex items-end justify-between gap-3 p-5">
                    <div>
                      <p className="mono opacity-70">{m.cat} · {m.weight} g</p>
                      <p className="display text-4xl">{m.name}</p>
                      <p className="font-bold opacity-75">{m.tagline}</p>
                    </div>
                    <p className="display text-2xl">{s.money(m.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-[#14161a] px-4 py-16 text-white sm:px-8" aria-label="Inside the shoe teaser">
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 lg:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/img/foam-flutes.jpg")} alt="Fluted foam midsole close-up" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
            <div>
              <p className="mono text-[#cdea45]">Inside</p>
              <h2 className="display mt-2 text-5xl sm:text-6xl">{s.admin.content.insideTitle || "Inside the flutes."}</h2>
              <p className="mt-4 max-w-lg text-lg font-medium text-white/75">
                Flutes cut into the sidewall let the heel compress on landing, then firm up as you roll forward.
                A thin contrast plate keeps the ride steady. Every model, annotated.
              </p>
              <dl className="mt-8 grid grid-cols-3 gap-3">
                {[["33/25", "mm heel/toe"], ["248 g", "Drift weight"], ["11", "flutes per side"]].map(([v, l]) => (
                  <div key={l} className="rounded-3xl bg-white/5 p-4"><dt className="sr-only">{l}</dt><dd className="display text-3xl text-[#cdea45]">{v}</dd><dd className="text-sm font-bold text-white/60">{l}</dd></div>
                ))}
              </dl>
              <Link href="/inside/" className="mt-8 inline-block min-h-12 rounded-full bg-[#cdea45] px-6 py-3 font-black text-black">See how it works</Link>
            </div>
          </div>
        </section>
      </main>
    </Chrome>
  );
}
