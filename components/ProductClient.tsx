"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import Chrome, { openBag, Sheet } from "@/components/Chrome";
import { SIZES, asset } from "@/lib/data";
import { useStore } from "@/lib/store";

const Shoe3D = dynamic(() => import("@/components/Shoe3D"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center font-black opacity-60">Loading 3D shoe…</div>,
});

export default function ProductClient({ slug }: { slug: string }) {
  const s = useStore();
  const model = s.models.find((m) => m.id === slug) ?? s.models[0];
  const [colourId, setColourId] = useState(model.colourways[0].id);
  const [size, setSize] = useState<number | null>(null);
  const [mode, setMode] = useState<"3d" | "photos">("3d");
  const [photo, setPhoto] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [openPart, setOpenPart] = useState(0);
  const [sizeErr, setSizeErr] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("colour");
    if (q && model.colourways.some((c) => c.id === q)) setColourId(q);
    s.logEvent(`Viewed ${model.name}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);
  const colour = model.colourways.find((c) => c.id === colourId) ?? model.colourways[0];
  const gallery = useMemo(() => [
    { src: colour.pair, label: `${model.name} ${colour.name} pair` },
    { src: model.side, label: `${model.name} side profile` },
    { src: model.detail, label: `${model.name} heel and fluted sole detail` },
    ...(model.extra ? [{ src: model.extra, label: `${model.name} outsole` }] : []),
  ], [colour, model]);
  const pickColour = (id: string) => {
    setColourId(id); setPhoto(0);
    const url = new URL(location.href); url.searchParams.set("colour", id);
    history.replaceState(null, "", url);
    const c = model.colourways.find((x) => x.id === id);
    if (c) s.say(`${model.name} · ${c.name}`);
  };
  const stock = size ? s.stockOf(model, colour, size) : null;
  const wishKey = `${model.id}:${colour.id}`;
  const addToBag = () => {
    if (!size) { setSizeErr("Pick a size first — EU 39 to 46."); return; }
    if (stock === 0) { setSizeErr("That size is sold out in this colour."); return; }
    setSizeErr("");
    s.add(model, colour, size);
    openBag();
  };
  return (
    <Chrome dark={colour.dark}>
      <main style={{ background: colour.bg, color: colour.ink }} className="transition-colors duration-700">
        <div className="mx-auto max-w-[1440px] px-4 pt-2 pb-16 sm:px-8">
          <div className="flex justify-center">
            <Link href="/shoes/" className="min-h-11 rounded-full border border-current px-5 py-2.5 font-black">← Back</Link>
          </div>
          <div className="mt-6 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <div className="relative h-[52dvh] min-h-[380px] overflow-hidden rounded-[2rem] bg-black/10 lg:h-[68dvh]">
                {mode === "3d" ? (
                  <Shoe3D colour={colour} fallbackImg={colour.pair} label={`${model.name} ${colour.name}`} />
                ) : (
                  <div className="relative h-full">
                    <button onClick={() => setLightbox(true)} aria-label="Zoom photo" className="block h-full w-full">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(gallery[photo].src)} alt={gallery[photo].label} className="h-full w-full object-cover" />
                    </button>
                    <span className="absolute right-4 bottom-4 rounded-full bg-black/55 px-3 py-1 text-sm font-black text-white">{photo + 1} / {gallery.length}</span>
                    <button aria-label="Previous photo" onClick={() => setPhoto((photo - 1 + gallery.length) % gallery.length)} className="absolute top-1/2 left-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 font-black text-white">←</button>
                    <button aria-label="Next photo" onClick={() => setPhoto((photo + 1) % gallery.length)} className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-black/50 font-black text-white">→</button>
                  </div>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2" role="tablist" aria-label="View mode">
                <button role="tab" aria-selected={mode === "3d"} onClick={() => setMode("3d")} className={`min-h-11 rounded-full px-5 font-black ${mode === "3d" ? "bg-[#cdea45] text-black" : "border border-current"}`}>3D · drag me</button>
                <button role="tab" aria-selected={mode === "photos"} onClick={() => setMode("photos")} className={`min-h-11 rounded-full px-5 font-black ${mode === "photos" ? "bg-[#cdea45] text-black" : "border border-current"}`}>Photos · {gallery.length}</button>
                {mode === "photos" && gallery.map((g, i) => (
                  <button key={g.src + i} onClick={() => setPhoto(i)} aria-label={`Photo ${i + 1}: ${g.label}`} aria-pressed={photo === i}
                    className={`overflow-hidden rounded-2xl ${photo === i ? "outline outline-3 outline-[#cdea45]" : "opacity-70"}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(g.src)} alt="" className="h-14 w-14 object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
              <p className="mt-3 text-sm font-medium opacity-70">Procedural 3D — stylised, recolours live with the colourway. Photos show the main colourway details.</p>
            </div>

            <div>
              <p className="mono opacity-70">{model.cat} · ★ {model.rating} · {model.reviews.toLocaleString()} reviews · {model.weight} g</p>
              <h1 className="display mt-1 text-[clamp(3.2rem,8vw,6rem)] leading-[0.92]">{model.name}</h1>
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xl font-black">{model.cat === "Road" ? "Road runner" : model.cat === "Trail" ? "Trail runner" : "Court shoe"}</p>
                <p className="display text-3xl">{s.money(model.price)}</p>
              </div>
              <p className="mt-1 text-lg font-medium opacity-80">{model.tagline}</p>

              <p className="mt-6 font-black">Colour <span className="font-medium opacity-70">{colour.name}</span></p>
              <div className="mt-2 flex gap-3">
                {model.colourways.map((c) => (
                  <button key={c.id} onClick={() => pickColour(c.id)} aria-pressed={c.id === colour.id} aria-label={`Colour ${c.name}`}
                    className={`h-12 w-12 shrink-0 rounded-full transition ${c.id === colour.id ? "outline outline-3 outline-offset-2 outline-[#cdea45]" : "outline outline-1 outline-black/20"}`}
                    style={{ background: `linear-gradient(135deg, ${c.swatch[0]} 50%, ${c.swatch[1]} 50%)` }} />
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between">
                <p className="font-black">Size <span className="font-medium opacity-70">EU</span></p>
                <Link href="/about/#size-guide" className="min-h-9 py-1 font-bold underline">Size guide</Link>
              </div>
              <div className="mt-2 grid grid-cols-4 gap-2" role="radiogroup" aria-label="Size EU">
                {SIZES.map((z) => {
                  const st = s.stockOf(model, colour, z);
                  return (
                    <button key={z} role="radio" aria-checked={size === z} disabled={st === 0}
                      onClick={() => { setSize(z); setSizeErr(""); }}
                      aria-label={`EU ${z}${st === 0 ? " sold out" : st <= s.admin.settings.lowStock ? ` only ${st} left` : ""}`}
                      className={`min-h-12 rounded-xl border font-black transition ${size === z ? "border-transparent bg-[#cdea45] text-black" : "border-current/40 border-current"} ${st === 0 ? "cursor-not-allowed line-through opacity-35" : ""}`}>
                      {z}
                    </button>
                  );
                })}
              </div>
              {sizeErr && <p role="alert" className="mt-2 font-bold text-red-600">{sizeErr}</p>}
              {size && stock !== null && (
                <p className="mt-2 font-bold" role="status">
                  {stock === 0 ? "Sold out in this colour." : stock <= s.admin.settings.lowStock ? `Only ${stock} left in EU ${size}.` : `In stock · EU ${size}`}
                  <span className="mono ml-2 opacity-60">{s.skuOf(model, colour, size)}</span>
                </p>
              )}
              {size && stock === 0 && (
                <button onClick={() => s.say(`We'll flag EU ${size} ${colour.name} for you (demo — no email sent)`)} className="mt-2 min-h-11 rounded-full border border-current px-5 font-black">Notify me</button>
              )}
              <div className="mt-5 flex gap-2">
                <button onClick={addToBag} className="min-h-14 flex-1 rounded-full bg-[#cdea45] text-lg font-black text-black transition hover:brightness-110">Add to bag</button>
                <button aria-pressed={s.wishlist.includes(wishKey)} aria-label="Save to wishlist"
                  onClick={() => { s.toggleWish(wishKey); s.say(s.wishlist.includes(wishKey) ? "Removed from wishlist" : `${model.name} ${colour.name} saved`); }}
                  className={`min-h-14 rounded-full px-6 font-black ${s.wishlist.includes(wishKey) ? "bg-[#14161a] text-[#cdea45]" : "border border-current"}`}>
                  {s.wishlist.includes(wishKey) ? "♥ Saved" : "Save"}
                </button>
              </div>
              <p className="mt-3 text-sm font-medium opacity-70">Free shipping over {s.money(s.admin.settings.freeOver)} · 30-day returns · demo checkout, no real payment.</p>
            </div>
          </div>

          {/* details scroll */}
          <section aria-label={`${model.name} details`} className="mt-20 grid gap-4 lg:grid-cols-2">
            <div className="overflow-hidden rounded-[2rem]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(model.detail)} alt={`${model.name} heel and fluted sole close-up`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="flex flex-col justify-center rounded-[2rem] bg-black/10 p-7 sm:p-10">
              <p className="mono opacity-70">The ride</p>
              <p className="mt-3 text-2xl leading-snug font-bold">{model.desc}</p>
              <dl className="mt-8 space-y-0">
                {[["Heel/forefoot", model.specs.heel], ["Upper", model.specs.upper], ["Best for", model.specs.best], ["Weight", `${model.weight} g (EU 42)`]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-t border-current/20 border-current py-3 font-bold">
                    <dt className="opacity-70">{k}</dt><dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="overflow-hidden rounded-[2rem] lg:order-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(model.side)} alt={`${model.name} side view`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="rounded-[2rem] bg-black/10 p-7 sm:p-10 lg:order-3">
              <p className="mono opacity-70">Parts</p>
              <div className="mt-3 divide-y divide-current/20">
                {model.parts.map(([title, body], i) => (
                  <div key={title}>
                    <button aria-expanded={openPart === i} onClick={() => setOpenPart(openPart === i ? -1 : i)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 py-3 text-left text-lg font-black">
                      {title}<span aria-hidden="true">{openPart === i ? "−" : "+"}</span>
                    </button>
                    {openPart === i && <p className="pb-4 font-medium opacity-80">{body}</p>}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section aria-label="More shoes" className="mt-16">
            <h2 className="display text-4xl">Keep looking.</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {s.models.filter((m) => m.id !== model.id && !m.hidden).slice(0, 3).map((m) => (
                <Link key={m.id} href={`/product/${m.id}/`} className="overflow-hidden rounded-[2rem] transition hover:-translate-y-1" style={{ background: m.colourways[0].bg, color: m.colourways[0].ink }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(m.colourways[0].pair)} alt={`${m.name} pair`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <div className="flex items-end justify-between p-5">
                    <p className="display text-3xl">{m.name}</p><p className="font-black">{s.money(m.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </main>
      {lightbox && (
        <Sheet title={gallery[photo].label} close={() => setLightbox(false)} wide>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(gallery[photo].src)} alt={gallery[photo].label} className="w-full rounded-3xl object-cover" />
          <div className="mt-3 flex items-center justify-between">
            <button aria-label="Previous photo" onClick={() => setPhoto((photo - 1 + gallery.length) % gallery.length)} className="min-h-11 rounded-full bg-black/5 px-5 font-black">← Prev</button>
            <span className="font-black">{photo + 1} / {gallery.length}</span>
            <button aria-label="Next photo" onClick={() => setPhoto((photo + 1) % gallery.length)} className="min-h-11 rounded-full bg-black/5 px-5 font-black">Next →</button>
          </div>
        </Sheet>
      )}
    </Chrome>
  );
}
