"use client";
import React, { useEffect, useRef, useState } from "react";
import type { Colourway } from "@/lib/data";
import { asset } from "@/lib/data";

/**
 * Procedural stylised sneaker in Three.js — rockered fluted sole, smooth
 * lofted knit upper with tapered toe, slim ankle collar, angled tongue,
 * crossing laces and surface-hugging V side marks. Drag to orbit,
 * buttons/wheel-ctrl to zoom. Falls back to the pair photo without WebGL.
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
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
        // side three-quarter, toe right, slight top view; fit distance by aspect
        let zoomDelta = 0;
        const fitDist = () => {
          const a = camera.aspect || 1;
          const base = a >= 1.25 ? 5.05 : Math.min(7.6, 5.05 * (1.25 / Math.max(a, 0.55)));
          return Math.max(3.9, Math.min(9, base + zoomDelta));
        };
        const camPos = () => {
          const d = fitDist();
          camera.position.set(d * 0.3, d * 0.31, d * 0.9);
          camera.lookAt(0.02, 0.26, 0);
        };
        camPos();
        zoomRef.current = (d) => { zoomDelta = Math.max(-1.4, Math.min(3.4, zoomDelta + d)); camPos(); };

        scene.add(new THREE.HemisphereLight(0xffffff, 0x3a4656, 1.7));
        const key = new THREE.DirectionalLight(0xffffff, 3.0);
        key.position.set(3.5, 6, 4); key.castShadow = true;
        key.shadow.mapSize.set(1024, 1024);
        key.shadow.camera.left = -4; key.shadow.camera.right = 4;
        key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
        key.shadow.radius = 6;
        scene.add(key);
        const rim = new THREE.DirectionalLight(0xcfe0ff, 1.9);
        rim.position.set(-5, 3.5, -4); scene.add(rim);
        const fill = new THREE.PointLight(0xffffff, 14, 30);
        fill.position.set(-2.5, 1.6, 5); scene.add(fill);
        const under = new THREE.PointLight(0xffffff, 5, 20);
        under.position.set(2.5, -0.5, 3.5); scene.add(under);

        const c0 = colourRef.current;
        const knitTex = (() => {
          const cv = document.createElement("canvas"); cv.width = cv.height = 256;
          const g = cv.getContext("2d")!;
          g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
          for (let y = 0; y < 256; y += 4) for (let x = 0; x < 256; x += 4) {
            const v = 118 + ((x + y) % 8 === 0 ? 34 : 0) + Math.random() * 18;
            g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3, 2);
          }
          const t = new THREE.CanvasTexture(cv);
          t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 4);
          return t;
        })();
        const mat = {
          upper: new THREE.MeshStandardMaterial({ color: c0.upper, roughness: 0.88, bumpMap: knitTex, bumpScale: 0.12 }),
          accent: new THREE.MeshStandardMaterial({ color: c0.accent, roughness: 0.45, side: THREE.DoubleSide }),
          sole: new THREE.MeshStandardMaterial({ color: c0.sole, roughness: 0.8 }),
          flute: new THREE.MeshStandardMaterial({ color: c0.sole, roughness: 0.85 }),
          lace: new THREE.MeshStandardMaterial({ color: c0.lace, roughness: 0.75 }),
          dark: new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.92 }),
          rubber: new THREE.MeshStandardMaterial({ color: 0x17191e, roughness: 1 }),
          white: new THREE.MeshStandardMaterial({ color: 0xf5f6f8, roughness: 0.5 }),
        };
        matsRef.current = mat as never;

        const shoe = new THREE.Group();
        // ---- smooth 1D profile interpolation (Catmull-Rom)
        const profile = (pts: [number, number][]) => (x: number) => {
          if (x <= pts[0][0]) return pts[0][1];
          if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
          let i = 0;
          while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
          const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
          const t = (x - p1[0]) / (p2[0] - p1[0]), t2 = t * t, t3 = t2 * t;
          return 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        };
        // footprint half-width: heel x=-1.58 … toe x=+1.68
        const halfW = profile([
          [-1.58, 0.1], [-1.5, 0.3], [-1.28, 0.39], [-0.8, 0.42], [-0.2, 0.43],
          [0.4, 0.45], [0.9, 0.44], [1.28, 0.35], [1.55, 0.19], [1.68, 0.05],
        ]);
        // upper height: tall heel collar, ankle dip, instep, low tapered toe
        const heightAt = profile([
          [-1.55, 0.36], [-1.42, 0.66], [-1.18, 0.76], [-0.92, 0.72], [-0.62, 0.58],
          [-0.3, 0.58], [0.05, 0.54], [0.45, 0.45], [0.85, 0.34], [1.2, 0.21], [1.5, 0.12], [1.68, 0.04],
        ]);
        // sole rocker: toe spring + heel bevel lift
        const rocker = (x: number) =>
          (x > 0.9 ? 0.17 * Math.pow((x - 0.9) / 0.78, 2) : 0) +
          (x < -1.22 ? 0.06 * Math.pow((-1.22 - x) / 0.36, 2) : 0);
        const baseY = (x: number) => 0.3 + rocker(x);

        const footprint = (scale = 1) => {
          const s = new THREE.Shape();
          const N = 48;
          for (let i = 0; i <= N; i++) {
            const x = -1.58 + (3.26 * i) / N;
            if (i === 0) s.moveTo(x, halfW(x) * scale); else s.lineTo(x, halfW(x) * scale);
          }
          for (let i = N; i >= 0; i--) {
            const x = -1.58 + (3.26 * i) / N;
            s.lineTo(x, -halfW(x) * scale);
          }
          s.closePath();
          return s;
        };
        const extrudeFlat = (scale: number, depth: number, bevel: number) => {
          const geo = new THREE.ExtrudeGeometry(footprint(scale), {
            depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.9,
            bevelSegments: 3, curveSegments: 8,
          });
          geo.rotateX(-Math.PI / 2);
          const p = geo.attributes.position;
          for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + rocker(p.getX(i)) * 0.92);
          geo.computeVertexNormals();
          return geo;
        };
        // sole stack: rubber outsole, contrast plate line, fluted foam midsole
        const outsole = new THREE.Mesh(extrudeFlat(0.985, 0.055, 0.025), mat.rubber);
        outsole.position.y = 0.02; shoe.add(outsole);
        const plate = new THREE.Mesh(extrudeFlat(1.025, 0.035, 0.008), mat.accent);
        plate.position.y = 0.105; shoe.add(plate);
        const midsole = new THREE.Mesh(extrudeFlat(1.0, 0.15, 0.032), mat.sole);
        midsole.position.y = 0.16; midsole.castShadow = true; shoe.add(midsole);
        // flutes: slim ribs leaning along the sidewall
        const ribGeo = new THREE.BoxGeometry(0.042, 0.18, 0.065);
        for (let i = 0; i < 36; i++) {
          const x = -1.4 + i * 0.082;
          for (const side of [1, -1]) {
            const rib = new THREE.Mesh(ribGeo, mat.flute);
            rib.position.set(x, 0.215 + rocker(x) * 0.92, side * (halfW(x) + 0.032));
            rib.rotation.z = -0.16;
            rib.rotation.x = side * 0.06;
            shoe.add(rib);
          }
        }

        // ---- lofted upper (superellipse sections, smooth)
        const sectionZ = (x: number, y: number) => {
          // flank z of the upper surface at height y (for hugging decals)
          const h = Math.max(0.02, heightAt(x));
          const n = Math.max(0, Math.min(1, (y - baseY(x)) / h));
          const sinA = Math.pow(n, 1 / 1.45);
          const cosA = Math.sqrt(Math.max(0, 1 - sinA * sinA));
          return Math.pow(cosA, 0.78) * halfW(x) * 0.92;
        };
        const loft = (xFrom: number, xTo: number, scale: number, material: InstanceType<typeof THREE.MeshStandardMaterial>) => {
          const NX = 64, NA = 30, pos: number[] = [], uv: number[] = [], idx: number[] = [];
          for (let i = 0; i <= NX; i++) {
            const x = xFrom + (xTo - xFrom) * (i / NX);
            const w = halfW(x) * 0.92 * scale, h = heightAt(x) * scale;
            for (let j = 0; j <= NA; j++) {
              const a = (j / NA) * Math.PI;
              const c = Math.cos(a), s = Math.sin(a);
              const z = Math.sign(c) * Math.pow(Math.abs(c), 0.78) * w;
              const y = baseY(x) + Math.pow(s, 1.45) * h;
              pos.push(x, y, z); uv.push((i / NX) * 4, j / NA);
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
        shoe.add(loft(-1.55, 1.68, 1, mat.upper));
        shoe.add(loft(-1.55, -1.02, 1.018, mat.dark)); // heel counter cup
        shoe.add(loft(1.2, 1.68, 1.014, mat.dark)); // toe cap
        shoe.add(loft(1.08, 1.2, 1.02, mat.accent)); // toe cap stripe
        // heel back closure + accent spine stripe
        const heelBack = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat.dark);
        heelBack.scale.set(0.2, 0.44, 0.34);
        heelBack.position.set(-1.46, 0.64, 0); heelBack.castShadow = true; shoe.add(heelBack);
        const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.52, 0.09), mat.accent);
        spine.position.set(-1.6, 0.66, 0); spine.rotation.z = 0.1; shoe.add(spine);

        // ---- ankle opening: dark inset + slim collar rim (no thick torus)
        const opening = new THREE.Mesh(new THREE.CircleGeometry(1, 40), mat.dark);
        opening.scale.set(0.4, 0.23, 1);
        opening.rotation.set(-Math.PI / 2, 0, 0.16);
        opening.position.set(-0.9, 1.0, 0); shoe.add(opening);
        const collarPts: InstanceType<typeof THREE.Vector3>[] = [];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const x = -0.9 + Math.cos(a) * 0.41;
          collarPts.push(new THREE.Vector3(x, 1.015 - Math.cos(a) * 0.045, Math.sin(a) * 0.24));
        }
        const collar = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(collarPts, true), 72, 0.032, 10, true),
          mat.upper,
        );
        collar.castShadow = true; shoe.add(collar);

        // ---- tongue: rounded slab rising at an angle in front of the opening
        const tongueShape = new THREE.Shape();
        const tw = 0.21, tl = 0.5;
        tongueShape.moveTo(-tl, -tw);
        tongueShape.lineTo(tl - 0.12, -tw);
        tongueShape.quadraticCurveTo(tl, -tw, tl, 0);
        tongueShape.quadraticCurveTo(tl, tw, tl - 0.12, tw);
        tongueShape.lineTo(-tl, tw);
        tongueShape.quadraticCurveTo(-tl - 0.06, 0, -tl, -tw);
        const tongueGeo = new THREE.ExtrudeGeometry(tongueShape, {
          depth: 0.055, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 12,
        });
        tongueGeo.rotateX(-Math.PI / 2);
        const tongue = new THREE.Mesh(tongueGeo, mat.upper);
        tongue.position.set(-0.1, 0.84, 0);
        tongue.rotation.z = -0.34;
        tongue.castShadow = true; shoe.add(tongue);
        const tongueLabel = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.16), mat.accent);
        tongueLabel.position.set(-0.47, 1.045, 0); tongueLabel.rotation.z = -0.34; shoe.add(tongueLabel);

        // ---- laces: crossing tubes over the tongue + eyelet rings
        const rows = 6;
        const eyePt = (i: number, side: number) => {
          const x = -0.44 + i * 0.19;
          const y = 0.9 - 0.35 * x - 0.045; // just below tongue surface line
          return new THREE.Vector3(x, y, side * (0.235 - i * 0.008));
        };
        const eyeletGeo = new THREE.TorusGeometry(0.034, 0.012, 8, 20);
        for (let i = 0; i < rows; i++) for (const side of [1, -1]) {
          const e = new THREE.Mesh(eyeletGeo, mat.dark);
          e.position.copy(eyePt(i, side));
          e.rotation.set(Math.PI / 2 - 0.34, 0, side * 0.35);
          shoe.add(e);
        }
        const laceTube = (a: InstanceType<typeof THREE.Vector3>, b: InstanceType<typeof THREE.Vector3>, lift: number) => {
          const mid = a.clone().add(b).multiplyScalar(0.5); mid.y += lift;
          const curve = new THREE.CatmullRomCurve3([a, mid, b]);
          const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.034, 10), mat.lace);
          mesh.castShadow = true;
          return mesh;
        };
        for (let i = 0; i < rows - 1; i++) {
          shoe.add(laceTube(eyePt(i, 1), eyePt(i + 1, -1), 0.045));
          shoe.add(laceTube(eyePt(i, -1), eyePt(i + 1, 1), 0.085));
        }
        shoe.add(laceTube(eyePt(0, 1), eyePt(0, -1), 0.05));
        shoe.add(laceTube(eyePt(rows - 1, 1), eyePt(rows - 1, -1), 0.04));
        // eyestay seam lines
        for (const side of [1, -1]) {
          const pts: InstanceType<typeof THREE.Vector3>[] = [];
          for (let i = 0; i < rows; i++) {
            const p = eyePt(i, side);
            pts.push(new THREE.Vector3(p.x, p.y - 0.015, p.z + side * 0.075));
          }
          const seam = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.016, 8),
            mat.accent,
          );
          shoe.add(seam);
        }
        // small pull loops
        const heelLoop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 24, Math.PI), mat.accent);
        heelLoop.position.set(-1.48, 1.06, 0); heelLoop.rotation.z = 0.45; shoe.add(heelLoop);
        const tongueLoop = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 24, Math.PI), mat.accent);
        tongueLoop.position.set(-0.56, 1.05, 0); tongueLoop.rotation.z = -0.35; shoe.add(tongueLoop);

        // ---- bold continuous V marks hugging both flanks (ribbon geometry)
        const vRibbon = (side: number) => {
          const ctrl: [number, number][] = [[-0.85, 0.84], [-0.46, 0.58], [-0.08, 0.42], [0.28, 0.49], [0.62, 0.57]];
          const curve = new THREE.CatmullRomCurve3(ctrl.map(([x, y]) => new THREE.Vector3(x, y, 0)));
          const N = 42, width = 0.165, pos: number[] = [], idx: number[] = [];
          for (let i = 0; i <= N; i++) {
            const t = i / N;
            const p = curve.getPoint(t);
            const tan = curve.getTangent(t);
            const nx = -tan.y, ny = tan.x;
            const taper = Math.min(1, Math.min(t, 1 - t) * 5 + 0.35);
            const hw = (width / 2) * taper;
            for (const s of [1, -1]) {
              const vx = p.x + nx * hw * s, vy = p.y + ny * hw * s;
              pos.push(vx, vy, side * (sectionZ(vx, vy) + 0.028));
            }
            if (i < N) {
              const a = i * 2;
              if (side > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
              else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
            }
          }
          const geo = new THREE.BufferGeometry();
          geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
          geo.setIndex(idx); geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, mat.accent);
          mesh.castShadow = true;
          return mesh;
        };
        shoe.add(vRibbon(1));
        shoe.add(vRibbon(-1));

        shoe.position.y = -0.52;
        shoe.rotation.y = -0.16;
        scene.add(shoe);
        // ground shadow catcher
        const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.24 }));
        ground.rotation.x = -Math.PI / 2; ground.position.y = -0.53; ground.receiveShadow = true;
        scene.add(ground);

        // interaction
        let rotY = -0.16, rotX = 0.02, velY = 0, dragging = false, px = 0, py = 0, idle = 0;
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
          renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); camPos();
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
          shoe.position.y = -0.52 + (reduced ? 0 : Math.sin(now * 0.0016) * 0.035);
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
