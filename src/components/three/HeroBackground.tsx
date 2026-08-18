"use client";

import { useEffect, useRef } from "react";
import type * as THREEType from "three";

const PALETTE_HEX = ["#ffffff", "#fff9f0", "#ffe8cc", "#ffd4a0"];

function makeSprite(THREE: typeof THREEType) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.7)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** Builds the scene and returns its teardown. */
function start(THREE: typeof THREEType, mount: HTMLDivElement) {
  const palette = PALETTE_HEX.map((h) => new THREE.Color(h));
  const randColor = () => palette[Math.floor(Math.random() * palette.length)];

  let W = mount.clientWidth;
  let H = mount.clientHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.domElement.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;";
  mount.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 200);
  camera.position.z = 9;

  const scene = new THREE.Scene();
  const tex = makeSprite(THREE);

  function makeLayer(count: number, spread: [number, number, number, number], size: number, opacity: number, speedBase: number, speedRange: number) {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const off = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread[0];
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2] + spread[3];
      const c = randColor();
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      spd[i] = Math.random() * speedRange + speedBase;
      off[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    scene.add(new THREE.Points(geo, mat));
    return { count, pos, spd, off, geo, mat };
  }

  // Small fast drifters, and large soft bokeh behind them.
  const l1 = makeLayer(65, [18, 11, 5, 0], 0.07, 0.7, 0.12, 0.45);
  const l2 = makeLayer(22, [16, 10, 3, -3], 0.55, 0.15, 0.05, 0.18);

  const mouse = { x: 0, y: 0 };
  const cam = { x: 0, y: 0 };

  function onMove(e: MouseEvent) {
    const r = mount.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.y = -((e.clientY - r.top) / r.height - 0.5) * 2;
  }
  const section = mount.parentElement;
  section?.addEventListener("mousemove", onMove);

  const timer = new THREE.Timer();
  timer.update(performance.now());

  let raf = 0;
  function tick() {
    raf = requestAnimationFrame(tick);
    timer.update(performance.now());
    const dt = Math.min(timer.getDelta(), 0.05);
    const elapsed = timer.getElapsed();

    cam.x += (mouse.x * 0.55 - cam.x) * 0.05;
    cam.y += (mouse.y * 0.32 - cam.y) * 0.05;
    camera.position.x = cam.x;
    camera.position.y = cam.y;

    for (const layer of [l1, l2]) {
      const drift = layer === l1 ? 0.75 : 0.55;
      const wobble = layer === l1 ? 0.12 : 0.09;
      const freq = layer === l1 ? 0.7 : 0.5;
      for (let i = 0; i < layer.count; i++) {
        layer.pos[i * 3 + 1] += layer.spd[i] * dt * drift;
        layer.pos[i * 3] += Math.sin(elapsed * layer.spd[i] * freq + layer.off[i]) * dt * wobble;
        if (layer.pos[i * 3 + 1] > 6) layer.pos[i * 3 + 1] = -6;
      }
      layer.geo.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }
  tick();

  const ro = new ResizeObserver(() => {
    W = mount.clientWidth;
    H = mount.clientHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  });
  ro.observe(mount);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    section?.removeEventListener("mousemove", onMove);
    l1.geo.dispose();
    l2.geo.dispose();
    l1.mat.dispose();
    l2.mat.dispose();
    tex.dispose();
    renderer.dispose();
    if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
  };
}

export default function HeroBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Ambient drift is decoration. If the visitor asked for reduced motion, skip
    // the renderer entirely rather than paying for a canvas that must not move.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    // Imported here, not at module scope, so Three.js never lands in the initial
    // bundle and never evaluates during prerender.
    import("three").then((THREE) => {
      if (disposed) return;
      cleanup = start(THREE, mount);
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}
    />
  );
}
