"use client";
import React, { useState } from "react";
import Link from "next/link";
import Chrome from "@/components/Chrome";
import { asset } from "@/lib/data";
import { useStore } from "@/lib/store";

const PARTS = [
  { id: "knit", title: "Open knit upper", x: "62%", y: "30%", img: "/img/knit-texture.jpg", body: "One piece of engineered knit. Open where your foot runs hot, locked where it needs holding. No cage, no overlays, nothing to rub." },
  { id: "flutes", title: "Fluted foam midsole", x: "38%", y: "64%", img: "/img/foam-flutes.jpg", body: "Flutes cut into the sidewall let the heel compress on landing, then firm up as you roll forward. Soft first, steady second." },
  { id: "plate", title: "Contrast mid-plate", x: "55%", y: "72%", img: "/img/drift-detail.jpg", body: "A thin contrast plate sandwiched in the foam keeps the ride steady when your form gets tired late in a run." },
  { id: "outsole", title: "Chevron rubber outsole", x: "78%", y: "76%", img: "/img/drift-sole.jpg", body: "Full-length chevron rubber. Grips wet corners, sheds small stones, and lasts the life of the foam above it." },
];
export default function Inside() {
  const s = useStore();
  const [active, setActive] = useState(PARTS[1]);
  return (
    <Chrome dark>
      <main className="bg-[#232833] text-white">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
          <p className="mono text-[#cdea45]">Inside</p>
          <h1 className="display mt-2 text-6xl sm:text-7xl">{s.admin.content.insideTitle || "Inside the flutes."}</h1>
          <p className="mt-4 max-w-2xl text-lg font-medium text-white/75">
            Four parts, nothing decorative. Tap a marker on the shoe — every layer earns its place.
          </p>
          <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="relative overflow-hidden rounded-[2rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/img/drift-side.jpg")} alt="Drift Night Shift side view with part markers" className="aspect-[4/3] w-full object-cover" />
              {PARTS.map((p, i) => (
                <button key={p.id} onClick={() => setActive(p)} aria-pressed={active.id === p.id} aria-label={p.title}
                  className={`absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full font-black transition ${active.id === p.id ? "scale-110 bg-[#cdea45] text-black" : "bg-black/55 text-white backdrop-blur"}`}
                  style={{ left: p.x, top: p.y }}>{i + 1}</button>
              ))}
            </div>
            <div className="rounded-[2rem] bg-white/5 p-7">
              <div className="flex flex-wrap gap-2">
                {PARTS.map((p, i) => (
                  <button key={p.id} aria-pressed={active.id === p.id} onClick={() => setActive(p)}
                    className={`min-h-11 rounded-full px-4 font-black ${active.id === p.id ? "bg-[#cdea45] text-black" : "bg-white/10"}`}>{i + 1}. {p.title}</button>
                ))}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={active.id} src={asset(active.img)} alt={active.title} className="fade-up mt-5 aspect-[16/9] w-full rounded-3xl object-cover" />
              <h2 className="display mt-5 text-4xl">{active.title}</h2>
              <p className="mt-2 text-lg font-medium text-white/75">{active.body}</p>
            </div>
          </div>
          <dl className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[["33/25 mm", "Drift heel / forefoot"], ["248 g", "Drift, EU 42"], ["8 mm", "Heel-to-toe drop"], ["500 km", "Foam life target"]].map(([v, l]) => (
              <div key={l} className="rounded-[2rem] bg-white/5 p-6">
                <dd className="display text-4xl text-[#cdea45]">{v}</dd>
                <dt className="mt-1 font-bold text-white/60">{l}</dt>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-[#cdea45] p-7 text-black">
            <p className="display text-4xl">Feel it in 3D first.</p>
            <Link href="/product/drift/?colour=night-shift" className="min-h-12 rounded-full bg-black px-6 py-3 font-black text-white">Open Drift in 3D</Link>
          </div>
        </div>
      </main>
    </Chrome>
  );
}
