"use client";
import React, { useEffect, useRef, useState } from "react";
import type { Colourway } from "@/lib/data";
import { asset } from "@/lib/data";

/**
 * Procedural stylised sneaker in Three.js — fluted sole, lofted knit upper,
 * lace tubes, V side mark. Drag to orbit, buttons/wheel-ctrl to zoom.
 * Falls back to the pair photo if WebGL is unavailable.
 */
export default function Shoe3D({ colour, fallbackImg, label }: { colour: Colourway; fallbackImg: string; label: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const matsRef = useRef<Record<string, { color: { set: (c: string) => void } }>>({});
  const colourRef = useRef(colour);
  colourRef.current = colour;
  const [failed, setFailed] = useState(false);
  const [spinning, setSpinning] = useState(true);
  const spinRef = useRef(true);
  const zoomRef = useRef<(d: number) => void>(() => {});

  useEffect(() => {
    const c = colourRef.current;
    const m = matsRef.current;
    if (m.upper) m.upper.color.set(c.upper);
    if (m.accent) m.accent.color.set(c.accent);
    if (m.sole) m.sole.color.set(c.sole);
    if (m.lace) m.lace.color.set(c.lace);
    if (m.flute) m.flute.color.set(c.sole);
  }, [colour]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let disposed = false;
    let cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.domElement.style.touchAction = "pan-y";
        renderer.domElement.setAttribute("role", "img");
        renderer.domElement.setAttribute("aria-label", `Interactive 3D ${label}. Drag sideways to rotate.`);
        mount.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
        let dist = 6.0;
        const camPos = () => camera.position.set(dist * 0.5, dist * 0.27, dist * 0.82);
        camPos(); camera.lookAt(0, 0.32, 0);
        zoomRef.current = (d) => { dist = Math.max(4.2, Math.min(9, dist + d)); camPos(); };

        scene.add(new THREE.HemisphereLight(0xffffff, 0x33404f, 1.45));
        const key = new THREE.DirectionalLight(0xffffff, 3.2);
        key.position.set(3.5, 6, 4); key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -4; key.shadow.camera.right = 4;
        key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xcfe0ff, 1.4);
        rim.position.set(-5, 3, -4); scene.add(rim);
        const fill = new THREE.PointLight(0xffffff, 12, 30);
        fill.position.set(-2, 1.5, 5); scene.add(fill);

        const c0 = colourRef.current;
        const knitTex = (() => {
          const cv = document.createElement("canvas"); cv.width = cv.height = 256;
          const g = cv.getContext("2d")!;
          g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
          for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) {
            const v = 110 + ((x + y) % 8 === 0 ? 50 : 0) + Math.random() * 30;
            g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3, 2);
          }
          const t = new THREE.CanvasTexture(cv);
          t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3);
          return t;
        })();
        const mat = {
          upper: new THREE.MeshStandardMaterial({ color: c0.upper, roughness: 0.92, bumpMap: knitTex, bumpScale: 0.6 }),
          accent: new THREE.MeshStandardMaterial({ color: c0.accent, roughness: 0.55 }),
          sole: new THREE.MeshStandardMaterial({ color: c0.sole, roughness: 0.85 }),
          flute: new THREE.MeshStandardMaterial({ color: c0.sole, roughness: 0.9 }),
          lace: new THREE.MeshStandardMaterial({ color: c0.lace, roughness: 0.8 }),
          dark: new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.95 }),
          rubber: new THREE.MeshStandardMaterial({ color: 0x17191e, roughness: 1 }),
          white: new THREE.MeshStandardMaterial({ color: 0xf5f6f8, roughness: 0.5 }),
        };
        matsRef.current = mat as never;

        const shoe = new THREE.Group();
        // ---- footprint profile: [x, halfWidth]
        const prof: [number, number][] = [
          [-1.58, 0.14], [-1.52, 0.34], [-1.3, 0.42], [-0.8, 0.44], [-0.2, 0.45],
          [0.4, 0.47], [0.9, 0.46], [1.3, 0.36], [1.56, 0.2], [1.68, 0.08],
        ];
        const halfW = (x: number) => {
          for (let i = 0; i < prof.length - 1; i++) {
            const [x1, w1] = prof[i], [x2, w2] = prof[i + 1];
            if (x >= x1 && x <= x2) return w1 + (w2 - w1) * ((x - x1) / (x2 - x1));
          }
          return 0.1;
        };
        const footprint = (scale = 1) => {
          const s = new THREE.Shape();
          prof.forEach(([x, w], i) => i === 0 ? s.moveTo(x, w * scale) : s.lineTo(x, w * scale));
          [...prof].reverse().forEach(([x, w]) => s.lineTo(x, -w * scale));
          s.closePath();
          return s;
        };
        const extrudeFlat = (shape: InstanceType<typeof THREE.Shape>, depth: number, bevel: number) => {
          const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 });
          geo.rotateX(-Math.PI / 2);
          return geo;
        };
        // outsole + plate + midsole
        const outsole = new THREE.Mesh(extrudeFlat(footprint(0.99), 0.07, 0.03), mat.rubber);
        outsole.position.y = 0.1; shoe.add(outsole);
        const midsole = new THREE.Mesh(extrudeFlat(footprint(1), 0.18, 0.09), mat.sole);
        midsole.position.y = 0.36; midsole.castShadow = true; shoe.add(midsole);
        const plate = new THREE.Mesh(extrudeFlat(footprint(0.995), 0.04, 0.01), mat.accent);
        plate.position.y = 0.23; shoe.add(plate);
        // flutes: ribs around sidewall
        const ribGeo = new THREE.BoxGeometry(0.05, 0.22, 0.055);
        for (let i = 0; i < 34; i++) {
          const x = -1.42 + i * 0.09;
          for (const side of [1, -1]) {
            const rib = new THREE.Mesh(ribGeo, mat.flute);
            rib.position.set(x, 0.24, side * (halfW(x) + 0.02));
            rib.rotation.x = side * 0.1;
            shoe.add(rib);
          }
        }
        // ---- lofted upper
        const heightAt = (x: number) => {
          // heel tall, ankle dip, tongue rise, toe taper
          const pts: [number, number][] = [[-1.52, 0.42], [-1.35, 0.8], [-1.05, 0.84], [-0.7, 0.6], [-0.35, 0.66], [0.05, 0.56], [0.5, 0.4], [0.95, 0.28], [1.35, 0.19], [1.62, 0.08]];
          for (let i = 0; i < pts.length - 1; i++) {
            const [x1, h1] = pts[i], [x2, h2] = pts[i + 1];
            if (x >= x1 && x <= x2) return h1 + (h2 - h1) * ((x - x1) / (x2 - x1));
          }
          return 0.1;
        };
        const loft = (xFrom: number, xTo: number, scale: number, material: InstanceType<typeof THREE.MeshStandardMaterial>) => {
          const NX = 40, NA = 22, pos: number[] = [], uv: number[] = [], idx: number[] = [];
          for (let i = 0; i <= NX; i++) {
            const x = xFrom + (xTo - xFrom) * (i / NX);
            const w = halfW(x) * 0.9 * scale, h = heightAt(x) * scale;
            for (let j = 0; j <= NA; j++) {
              const a = (j / NA) * Math.PI;
              const z = Math.cos(a) * w;
              const y = 0.34 + Math.pow(Math.sin(a), 1.18) * h;
              pos.push(x, y, z); uv.push(i / NX * 4, j / NA);
            }
          }
          for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) {
            const a = i * (NA + 1) + j, b = a + NA + 1;
            idx.push(a, b, a + 1, b, b + 1, a + 1);
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
          geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
          geo.setIndex(idx); geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, material);
          mesh.castShadow = true;
          return mesh;
        };
        shoe.add(loft(-1.52, 1.62, 1, mat.upper));
        shoe.add(loft(1.02, 1.16, 1.02, mat.accent)); // toe stripe
        shoe.add(loft(1.3, 1.62, 1.015, mat.dark)); // toe cap
        shoe.add(loft(-1.52, -1.18, 1.015, mat.dark)); // heel counter
        // ankle opening + collar
        const opening = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), mat.dark);
        opening.rotation.x = -Math.PI / 2; opening.scale.set(1.5, 1, 1);
        opening.position.set(-0.85, 1.06, 0); shoe.add(opening);
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 12, 40), mat.upper);
        collar.rotation.x = Math.PI / 2; collar.scale.set(1.5, 1, 1);
        collar.position.set(-0.85, 1.08, 0); shoe.add(collar);
        // tongue
        const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.09, 0.42), mat.upper);
        tongue.position.set(-0.02, 0.82, 0); tongue.rotation.z = -0.3; shoe.add(tongue);
        // laces: crossing tubes + eyelets
        const eyeletGeo = new THREE.SphereGeometry(0.045, 12, 12);
        const rows = 5;
        const eyePt = (i: number, side: number) => {
          const x = -0.38 + i * 0.21;
          return new THREE.Vector3(x, 0.92 - i * 0.07, side * 0.24);
        };
        for (let i = 0; i < rows; i++) for (const side of [1, -1]) {
          const e = new THREE.Mesh(eyeletGeo, mat.white);
          e.position.copy(eyePt(i, side)); shoe.add(e);
        }
        const laceTube = (a: InstanceType<typeof THREE.Vector3>, b: InstanceType<typeof THREE.Vector3>, lift: number) => {
          const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += lift;
          const curve = new THREE.CatmullRomCurve3([a, mid, b]);
          return new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.032, 8), mat.lace);
        };
        for (let i = 0; i < rows - 1; i++) {
          shoe.add(laceTube(eyePt(i, 1), eyePt(i + 1, -1), 0.05));
          shoe.add(laceTube(eyePt(i, -1), eyePt(i + 1, 1), 0.09));
        }
        shoe.add(laceTube(eyePt(0, 1), eyePt(0, -1), 0.04));
        // pull loops
        const loopGeo = new THREE.TorusGeometry(0.11, 0.028, 8, 24, Math.PI);
        const heelLoop = new THREE.Mesh(loopGeo, mat.accent);
        heelLoop.position.set(-1.42, 1.16, 0); heelLoop.rotation.z = 0.5; shoe.add(heelLoop);
        const tongueLoop = new THREE.Mesh(loopGeo, mat.accent);
        tongueLoop.position.set(-0.42, 1.06, 0); tongueLoop.rotation.z = -0.4; shoe.add(tongueLoop);
        // big V side marks
        const vShape = new THREE.Shape();
        vShape.moveTo(-0.42, 0.34); vShape.lineTo(-0.2, 0.34); vShape.lineTo(0.02, -0.08);
        vShape.lineTo(0.34, 0.34); vShape.lineTo(0.52, 0.34); vShape.lineTo(0.1, -0.42);
        vShape.lineTo(-0.08, -0.42); vShape.closePath();
        const vGeo = new THREE.ExtrudeGeometry(vShape, { depth: 0.035, bevelEnabled: false });
        for (const side of [1, -1]) {
          const v = new THREE.Mesh(vGeo, mat.accent);
          v.position.set(-0.15, 0.56, side * 0.43); v.scale.setScalar(0.7);
          if (side < 0) { v.rotation.y = Math.PI; v.position.z = -0.43; }
          v.rotation.x = side * -0.55;
          shoe.add(v);
        }
        shoe.position.y = -0.55;
        shoe.rotation.y = -0.95;
        scene.add(shoe);
        // ground shadow catcher
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.28 }));
        ground.rotation.x = -Math.PI / 2; ground.position.y = -0.56; ground.receiveShadow = true;
        scene.add(ground);

        // interaction
        let rotY = -0.95, rotX = 0.04, velY = 0, dragging = false, px = 0, py = 0, idle = 0;
        const el = renderer.domElement;
        el.style.cursor = "grab";
        const down = (e: PointerEvent) => { dragging = true; px = e.clientX; py = e.clientY; velY = 0; idle = 0; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; };
        const move = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
          rotY += dx * 0.011; velY = dx * 0.011;
          rotX = Math.max(-0.35, Math.min(0.55, rotX + dy * 0.005));
        };
        const up = () => { dragging = false; el.style.cursor = "grab"; };
        const wheel = (e: WheelEvent) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoomRef.current(e.deltaY * 0.01); } };
        el.addEventListener("pointerdown", down);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);
        el.addEventListener("wheel", wheel, { passive: false });

        const resize = () => {
          const w = mount.clientWidth || 600, h = mount.clientHeight || 480;
          renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize); ro.observe(mount);
        let visible = true;
        const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.05 });
        io.observe(mount);
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) { spinRef.current = false; setSpinning(false); }
        let raf = 0; let last = performance.now();
        const tick = (now: number) => {
          raf = requestAnimationFrame(tick);
          const dt = Math.min(50, now - last); last = now;
          if (!visible || document.hidden) return;
          if (!dragging) {
            rotY += velY; velY *= 0.94;
            idle += dt;
            if (spinRef.current && idle > 1600) rotY += dt * 0.00045;
          }
          shoe.rotation.y = rotY;
          shoe.rotation.x = rotX;
          shoe.position.y = -0.55 + (reduced ? 0 : Math.sin(now * 0.0016) * 0.045);
          renderer.render(scene, camera);
        };
        raf = requestAnimationFrame(tick);
        cleanup = () => {
          cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
          el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
          el.removeEventListener("wheel", wheel);
          scene.traverse((o) => {
            const mesh = o as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
            mesh.geometry?.dispose(); mesh.material?.dispose();
          });
          knitTex.dispose(); renderer.dispose();
          el.remove();
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    })();
    return () => { disposed = true; cleanup(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (failed) {
    return (
      <div className="relative grid h-full w-full place-items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(fallbackImg)} alt={`${label} pair`} className="max-h-full w-full object-contain" />
        <p className="absolute bottom-2 rounded-full bg-black/60 px-3 py-1 text-xs font-bold text-white">3D unavailable — showing photos</p>
      </div>
    );
  }
  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} data-testid="shoe-3d" className="h-full w-full [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full" />
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2">
        <button type="button" aria-label="Zoom out" onClick={() => zoomRef.current(0.7)} className="grid h-11 w-11 place-items-center rounded-full bg-black/45 text-lg font-black text-white backdrop-blur">−</button>
        <button type="button" aria-pressed={spinning} onClick={() => { const v = !spinning; setSpinning(v); spinRef.current = v; }} className="min-h-11 rounded-full bg-black/45 px-4 text-sm font-bold text-white backdrop-blur">
          {spinning ? "Pause spin" : "Spin"}
        </button>
        <button type="button" aria-label="Zoom in" onClick={() => zoomRef.current(-0.7)} className="grid h-11 w-11 place-items-center rounded-full bg-black/45 text-lg font-black text-white backdrop-blur">+</button>
      </div>
      <p className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-black/35 px-3 py-1 text-xs font-bold whitespace-nowrap text-white backdrop-blur">Drag to rotate · real 3D</p>
    </div>
  );
}
