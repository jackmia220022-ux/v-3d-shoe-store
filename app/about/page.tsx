"use client";
import React, { useState } from "react";
import Link from "next/link";
import Chrome from "@/components/Chrome";
import { asset, SIZES } from "@/lib/data";
import { useStore } from "@/lib/store";

const CM: Record<number, number> = { 39: 24.5, 40: 25.0, 41: 25.7, 42: 26.4, 43: 27.1, 44: 27.8, 45: 28.5, 46: 29.2 };
export default function About() {
  const s = useStore();
  const [cm, setCm] = useState("");
  const [fit, setFit] = useState("");
  const find = () => {
    const v = Number(cm);
    if (!v || v < 20 || v > 32) { setFit("Enter your foot length in cm (20–32). Measure heel to longest toe, standing."); return; }
    const size = SIZES.find((z) => CM[z] >= v + 0.29) ?? 46;
    setFit(`Your foot is ${v} cm → start with EU ${size} (about 0.4–0.7 cm of toe room). Between sizes or wide feet? Go one up.`);
    s.logEvent(`Fit finder ${v}cm → EU ${size}`);
  };
  return (
    <Chrome dark={false}>
      <main className="bg-[#f2f1ec]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
          <p className="mono text-black/50">About</p>
          <h1 className="display mt-2 text-6xl sm:text-7xl">{s.admin.content.aboutTitle || "Built around a V."}</h1>
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/img/runner-about.jpg")} alt="Runner mid-stride at dawn" loading="lazy" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
            <div>
              <p className="text-xl leading-relaxed font-medium text-black/75">
                V started with one question: why does buying shoes online feel like guessing?
                So we built the store around the shoe itself — real 3D you can drag, colourways that
                recolour live, honest specs, and stock you can actually see per size.
              </p>
              <p className="mt-4 text-xl leading-relaxed font-medium text-black/75">
                The V on the side is the flute profile of our midsole, turned on its side.
                Everything else follows from that cut.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-3">
                {[["6", "models"], ["18", "colourways"], ["100%", "draggable"]].map(([v, l]) => (
                  <div key={l} className="rounded-3xl bg-white p-4"><p className="display text-4xl">{v}</p><p className="font-bold text-black/55">{l}</p></div>
                ))}
              </div>
            </div>
          </div>

          <section aria-label="Sustainability" className="mt-14 grid gap-4 md:grid-cols-3">
            {[
              ["Recycled knit", "Terra's upper is spun from reclaimed ocean plastic; every model's knit is mono-material for easier recycling."],
              ["Foam that lasts", "Fluted geometry spreads load, so the foam keeps its bounce past 500 km instead of packing out early."],
              ["Take-back", "Send worn pairs back (demo programme) — foam is reground into playground surfacing, knit into insulation."],
            ].map(([t, b]) => (
              <article key={t} className="rounded-[2rem] bg-white p-7">
                <h2 className="display text-3xl">{t}</h2>
                <p className="mt-2 font-medium text-black/65">{b}</p>
              </article>
            ))}
          </section>

          <section id="size-guide" aria-label="Size guide" className="mt-14 scroll-mt-28 rounded-[2rem] bg-[#14161a] p-5 text-white sm:p-10">
            <h2 className="display text-5xl">Size guide + fit finder</h2>
            <div className="mt-6 grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="min-w-0 overflow-x-auto">
                <table className="w-full min-w-[240px] text-left font-bold">
                  <thead><tr className="mono text-[#cdea45]"><th className="py-2">EU</th><th>Foot (cm)</th><th>US men</th><th>US women</th></tr></thead>
                  <tbody>
                    {SIZES.map((z) => (
                      <tr key={z} className="border-t border-white/10">
                        <td className="py-2.5">{z}</td><td>{CM[z].toFixed(1)}</td><td>{(z - 33).toFixed(1).replace(".0", "")}</td><td>{(z - 31.5).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-sm font-medium text-white/60">V shoes run true to size with a roomy toe box. Wide feet: go half a size up (next EU).</p>
              </div>
              <div>
                <label className="font-bold" htmlFor="foot-cm">Your foot length (cm)</label>
                <div className="mt-2 flex gap-2">
                  <input id="foot-cm" value={cm} onChange={(e) => setCm(e.target.value)} inputMode="decimal" placeholder="e.g. 26.1"
                    className="min-h-14 min-w-0 flex-1 rounded-full bg-white/10 px-5 text-lg font-bold text-white placeholder:text-white/40" />
                  <button onClick={find} className="min-h-14 shrink-0 rounded-full bg-[#cdea45] px-6 font-black text-black">Find my size</button>
                </div>
                {fit && <p role="status" className="mt-4 rounded-3xl bg-white/10 p-5 text-lg font-bold">{fit}</p>}
                <Link href="/shoes/" className="mt-6 inline-block min-h-12 rounded-full bg-white px-6 py-3 font-black text-black">Shop with my size</Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </Chrome>
  );
}
