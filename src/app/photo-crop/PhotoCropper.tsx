"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MAX_INPUT,
  autoCrop,
  compress,
  decode,
  drawCrop,
  makeSidewaysSample,
  moveCrop,
  rotate,
  zoomCrop,
  type Crop,
  type Output,
} from "./crop";
import styles from "./PhotoCropper.module.css";

type Photo = {
  id: number; // changes per upload, so the arrival animations replay
  source: HTMLCanvasElement;
  name: string;
  bytes: number;
  notes: string[];
  turned: boolean;
};

const formatSize = (n: number) =>
  n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(2)} MB`;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs the number from the old file size down to the new one. */
function SizeCounter({ from, to }: { from: number; to: number }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (reducedMotion()) {
      el.textContent = formatSize(to);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / 800);
      el.textContent = formatSize(to + (from - to) * (1 - t) ** 4);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [from, to]);
  return <b ref={ref}>{formatSize(to)}</b>;
}

export function PhotoCropper() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [crop, setCrop] = useState<Crop | null>(null);
  const [zoom, setZoom] = useState(1);
  const [output, setOutput] = useState<Output | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState({ text: "", error: false });
  const [over, setOver] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [saved, setSaved] = useState(0);

  const fileRef = useRef<HTMLInputElement>(null);
  const fullRef = useRef<HTMLCanvasElement>(null);
  const printRef = useRef<HTMLCanvasElement>(null);
  const job = useRef(0); // newer work cancels older results
  const grab = useRef<{ px: number; py: number; crop: Crop } | null>(null);

  const say = (text: string, error = false) => setStatus({ text, error });

  const finish = useCallback(async (source: HTMLCanvasElement, box: Crop) => {
    const id = ++job.current;
    setBusy(true);
    say("Compressing…");
    const out = await compress(source, box);
    if (id !== job.current) return;
    setOutput(out);
    setBusy(false);
    say("Ready to download");
  }, []);

  const open = useCallback(
    async (file?: File) => {
      if (!file) return;
      if (file.size > MAX_INPUT) return say("That file is over 60 MB. Choose a smaller photo.", true);
      const id = ++job.current;
      setBusy(true);
      say("Opening photo…");
      try {
        const { source, fromHeic, turned } = await decode(file, () =>
          say("Converting HEIC. The first one takes a few seconds."),
        );
        if (id !== job.current) return;
        const box = autoCrop(source);
        setPhoto({
          id,
          source,
          turned,
          name: file.name.replace(/\.[^.]+$/, "") || "photo",
          bytes: file.size,
          notes: [fromHeic && "Converted from HEIC", turned && "Turned upright"].filter((n): n is string => !!n),
        });
        setCrop(box);
        setZoom(1);
        setOutput(null);
        await finish(source, box);
      } catch {
        if (id !== job.current) return;
        setBusy(false);
        say("That file is not a photo this page can read. Try a JPG, PNG, WebP or HEIC.", true);
      }
    },
    [finish],
  );

  /* Drop and paste work anywhere on the page. */
  useEffect(() => {
    const onOver = (e: DragEvent) => {
      e.preventDefault();
      setOver(true);
    };
    const onLeave = (e: DragEvent) => {
      if (!e.relatedTarget) setOver(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      setOver(false);
      open(e.dataTransfer?.files[0]);
    };
    const onPaste = (e: ClipboardEvent) => open(e.clipboardData?.files[0]);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    window.addEventListener("paste", onPaste);
    return () => {
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
      window.removeEventListener("paste", onPaste);
    };
  }, [open]);

  /* The whole photo, scaled for the screen. */
  useEffect(() => {
    if (!photo || !fullRef.current) return;
    const { source } = photo;
    const k = Math.min(1, 1400 / Math.max(source.width, source.height));
    const canvas = fullRef.current;
    canvas.width = source.width * k;
    canvas.height = source.height * k;
    canvas.getContext("2d")!.drawImage(source, 0, 0, canvas.width, canvas.height);
  }, [photo]);

  /* Live preview of the crop. */
  useEffect(() => {
    if (photo && crop && printRef.current) drawCrop(photo.source, crop, printRef.current);
  }, [photo, crop]);

  const recrop = (source: HTMLCanvasElement) => {
    const box = autoCrop(source);
    setCrop(box);
    setZoom(1);
    finish(source, box);
  };

  const turn = () => {
    if (!photo) return;
    const source = rotate(photo.source);
    setPhoto({ ...photo, source, turned: true, id: ++job.current });
    recrop(source);
  };

  const download = () => {
    if (!output || !photo) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(output.blob);
    a.download = `${photo.name}-4x6.jpg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    setSaved((n) => n + 1);
    say("Saved to your downloads");
  };

  const onFrameKey = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step || !photo || !crop) return;
    e.preventDefault();
    const d = Math.max(photo.source.width, photo.source.height) / 50;
    const next = moveCrop(photo.source, crop, crop.x + step[0] * d, crop.y + step[1] * d);
    setCrop(next);
    finish(photo.source, next);
  };

  const W = photo?.source.width ?? 1;
  const H = photo?.source.height ?? 1;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <main id="main" className={styles.page}>
      <div className={styles.sky} aria-hidden="true">
        <i />
        <i />
        <i />
      </div>

      <header className={styles.head}>
        <h1>Any photo, cropped to 4:6</h1>
        <p>Upload a photo and get a portrait JPEG under 2 MB. Sideways and iPhone HEIC photos work too.</p>
      </header>

      <div className={styles.bench}>
        <section className={`${styles.stage} ${over ? styles.over : ""}`} aria-label="Your photo">
          {photo && crop ? (
            <>
              <div className={styles.work}>
                <div
                  key={photo.id}
                  className={`${styles.photo} ${photo.turned ? styles.turned : ""}`}
                  style={{ aspectRatio: `${W} / ${H}`, width: `min(100%, calc(min(56vh, 500px) * ${W / H}))` }}
                >
                  <canvas ref={fullRef} />
                  <div
                    className={`${styles.frame} ${dragging ? styles.held : ""}`}
                    style={{ left: pct(crop.x, W), top: pct(crop.y, H), width: pct(crop.w, W), height: pct(crop.h, H) }}
                    tabIndex={0}
                    role="group"
                    aria-label="Crop area. Drag it, or use the arrow keys."
                    onKeyDown={onFrameKey}
                    onPointerDown={(e) => {
                      grab.current = { px: e.clientX, py: e.clientY, crop };
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDragging(true);
                    }}
                    onPointerMove={(e) => {
                      const g = grab.current;
                      if (!g) return;
                      const k = W / e.currentTarget.parentElement!.clientWidth;
                      setCrop(
                        moveCrop(photo.source, g.crop, g.crop.x + (e.clientX - g.px) * k, g.crop.y + (e.clientY - g.py) * k),
                      );
                    }}
                    onLostPointerCapture={() => {
                      if (!grab.current) return;
                      grab.current = null;
                      setDragging(false);
                      finish(photo.source, crop);
                    }}
                  />
                  <span className={styles.scan} aria-hidden="true" />
                </div>
              </div>
              <div className={styles.tools}>
                <label>
                  Zoom
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.01"
                    value={zoom}
                    onChange={(e) => {
                      const z = Number(e.target.value);
                      setZoom(z);
                      setCrop(zoomCrop(photo.source, crop, z));
                    }}
                    onPointerUp={() => finish(photo.source, crop)}
                    onKeyUp={() => finish(photo.source, crop)}
                  />
                </label>
                <button type="button" onClick={turn}>
                  Rotate
                </button>
                <button type="button" onClick={() => recrop(photo.source)}>
                  Auto crop
                </button>
                <button type="button" onClick={() => fileRef.current?.click()}>
                  New photo
                </button>
              </div>
            </>
          ) : (
            <div className={styles.empty}>
              <svg viewBox="0 0 180 112" fill="none" aria-hidden="true">
                <rect x="2" y="12" width="176" height="88" rx="10" fill="#e4f2fa" />
                <circle cx="42" cy="40" r="11" fill="#ffd9a0" />
                <path d="M2 90l44-36 26 22 38-42 68 56v0a10 10 0 0 1-10 10H12a10 10 0 0 1-10-10z" fill="#bfe0cf" />
                <rect className={styles.seek} x="8" y="4" width="70" height="104" rx="5" stroke="#f0741f" strokeWidth="4" />
              </svg>
              <strong>Drop a photo here</strong>
              <p>or paste one. JPG, PNG, WebP, HEIC.</p>
              <button type="button" className={styles.primary} disabled={busy} onClick={() => fileRef.current?.click()}>
                Choose a photo
              </button>
              <button type="button" disabled={busy} onClick={async () => open(await makeSidewaysSample())}>
                Try a sideways sample
              </button>
            </div>
          )}
          <input
            ref={fileRef}
            className={styles.file}
            type="file"
            accept="image/*,.heic,.heif"
            aria-label="Choose a photo"
            tabIndex={-1}
            onChange={(e) => {
              open(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </section>

        <aside className={styles.result} aria-label="Result">
          {photo ? (
            <div key={`print-${photo.id}`} className={styles.print}>
              {/* A new key per download replays the "saved" bounce; the ref redraws the fresh canvas. */}
              <canvas
                key={saved}
                ref={(el) => {
                  printRef.current = el;
                  if (el && crop) drawCrop(photo.source, crop, el);
                }}
                width={464}
                height={696}
                className={saved ? styles.saved : ""}
              />
            </div>
          ) : (
            <div className={styles.blank}>
              Your 4:6 photo
              <br />
              appears here
            </div>
          )}

          {photo && output && (
            <div className={styles.size}>
              <s>{formatSize(photo.bytes)}</s>
              <SizeCounter from={photo.bytes} to={output.blob.size} />
            </div>
          )}

          <p role="status" className={`${styles.status} ${status.error ? styles.error : ""}`}>
            {status.text}
          </p>

          {photo && output && (
            <ul key={`did-${photo.id}`} className={styles.did}>
              {[
                ...photo.notes,
                `Cropped to 4:6, ${output.w} × ${output.h} pixels`,
                `Saved at ${Math.round(output.quality * 100)}% JPEG quality`,
              ].map((text, i) => (
                <li key={i} style={{ animationDelay: `${0.15 + i * 0.12}s` }}>
                  {text}
                </li>
              ))}
            </ul>
          )}

          <button type="button" className={styles.save} disabled={busy || !output} onClick={download}>
            Download JPEG
          </button>
        </aside>
      </div>

      <p className={styles.foot}>
        Your photo stays on this device. Nothing is uploaded, and location data is removed from the download.
      </p>
    </main>
  );
}
