/* Everything that touches pixels. No React here, so each step can be read and tested alone:
   decode → autoCrop → compress. */

export const MAX_BYTES = 2_000_000; // 2 MB, by the stricter definition
export const MAX_INPUT = 60_000_000; // larger files can crash a phone tab
const MAX_WIDTH = 1600; // 1600 × 2400 prints 4 × 6 inches at 400 dpi
const MAX_PIXELS = 16_000_000; // iPhones refuse canvases above about 16.7 megapixels

export type Crop = { x: number; y: number; w: number; h: number };
export type Decoded = { source: HTMLCanvasElement; fromHeic: boolean; turned: boolean };
export type Output = { blob: Blob; w: number; h: number; quality: number };

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function newCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  return canvas;
}

/* ── 1. Decode ─────────────────────────────────────────── */

/** Trust the bytes, not the file name: phones often send HEIC with the wrong type. */
async function isHeic(file: Blob) {
  const brand = new TextDecoder("latin1").decode(await file.slice(4, 12).arrayBuffer());
  return /^ftyp(heic|heix|hevc|hevx|heim|heis|mif1|msf1)$/.test(brand);
}

/** EXIF orientation of a JPEG (1 = upright). Only used to tell the user what was fixed. */
async function jpegOrientation(file: Blob) {
  const v = new DataView(await file.slice(0, 131_072).arrayBuffer());
  try {
    if (v.getUint16(0) !== 0xffd8) return 1;
    for (let p = 2; v.getUint8(p) === 0xff; p += 2 + v.getUint16(p + 2)) {
      if (v.getUint16(p) !== 0xffe1 || v.getUint32(p + 4) !== 0x45786966) continue; // "Exif"
      const t = p + 10;
      const le = v.getUint16(t) === 0x4949;
      const dir = t + v.getUint32(t + 4, le);
      for (let i = 0; i < v.getUint16(dir, le); i++) {
        const entry = dir + 2 + i * 12;
        if (v.getUint16(entry, le) === 0x0112) return v.getUint16(entry + 8, le);
      }
    }
  } catch {
    /* cut-off or unusual header: treat as upright */
  }
  return 1;
}

export async function decode(file: File, onConvert: () => void): Promise<Decoded> {
  const fromHeic = await isHeic(file);
  let bitmap: ImageBitmap;
  try {
    // "from-image" applies the saved rotation, so a sideways photo comes out upright.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch (error) {
    if (!fromHeic) throw error;
    // Safari reads HEIC itself. Other browsers load a decoder, only when one is needed.
    onConvert();
    const { heicTo } = await import("heic-to");
    bitmap = await createImageBitmap(await heicTo({ blob: file, type: "image/jpeg", quality: 0.95 }));
  }

  const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)));
  const source = newCanvas(bitmap.width * scale, bitmap.height * scale);
  const c = source.getContext("2d")!;
  c.fillStyle = "#fff"; // JPEG has no transparency, so clear areas become white
  c.fillRect(0, 0, source.width, source.height);
  c.imageSmoothingQuality = "high";
  c.drawImage(bitmap, 0, 0, source.width, source.height);
  bitmap.close(); // free the full-size copy
  return { source, fromHeic, turned: !fromHeic && (await jpegOrientation(file)) > 1 };
}

export function rotate(source: HTMLCanvasElement) {
  const turned = newCanvas(source.height, source.width);
  const c = turned.getContext("2d")!;
  c.translate(turned.width, 0);
  c.rotate(Math.PI / 2);
  c.drawImage(source, 0, 0);
  return turned;
}

/* ── 2. Crop ───────────────────────────────────────────── */

const fullWidth = (s: HTMLCanvasElement) => Math.min(s.width, (s.height * 4) / 6);

/** The largest 4:6 box that fits, placed where the photo has most detail and skin tones.
    Only one side has room to move, so score each row or column and slide a window along it. */
export function autoCrop(source: HTMLCanvasElement): Crop {
  const W = source.width;
  const H = source.height;
  const w = fullWidth(source);
  const h = w * 1.5;
  const k = 160 / Math.max(W, H);
  const sw = Math.max(3, Math.round(W * k));
  const sh = Math.max(3, Math.round(H * k));
  const c = newCanvas(sw, sh).getContext("2d", { willReadFrequently: true })!;
  c.imageSmoothingQuality = "high";
  c.drawImage(source, 0, 0, sw, sh);
  const px = c.getImageData(0, 0, sw, sh).data;
  const light = (i: number) => px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;

  const sideways = W - w > H - h;
  const score = new Float64Array(sideways ? sw : sh);
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const i = (y * sw + x) * 4;
      const edge = Math.abs(4 * light(i) - light(i - 4) - light(i + 4) - light(i - sw * 4) - light(i + sw * 4));
      const m = Math.hypot(px[i], px[i + 1], px[i + 2]) || 1;
      const skin =
        m > 60 ? Math.max(0, 1 - Math.hypot(px[i] / m - 0.78, px[i + 1] / m - 0.57, px[i + 2] / m - 0.44) * 6) : 0;
      score[sideways ? x : y] += Math.max(0, edge - 12) + skin * 14;
    }
  }

  // Detail near the middle of the window counts more, so the subject is not left at its edge.
  const n = score.length;
  const win = Math.min(n, Math.round((sideways ? w / W : h / H) * n));
  let best = -1;
  let at = 0;
  for (let s = 0; s <= n - win; s++) {
    let sum = 0;
    for (let j = 0; j < win; j++) sum += score[s + j] * (1 - 0.7 * Math.abs((2 * j) / win - 1));
    sum *= 1 - 0.15 * Math.abs((2 * (s + win / 2)) / n - 1); // slight pull to the centre
    if (sum > best) {
      best = sum;
      at = s;
    }
  }
  const f = n > win ? at / (n - win) : 0.5;
  return { x: sideways ? (W - w) * f : 0, y: sideways ? 0 : (H - h) * f, w, h };
}

export function moveCrop(source: HTMLCanvasElement, crop: Crop, x: number, y: number): Crop {
  return { ...crop, x: clamp(x, 0, source.width - crop.w), y: clamp(y, 0, source.height - crop.h) };
}

/** Zoom around the middle of the current crop. */
export function zoomCrop(source: HTMLCanvasElement, crop: Crop, zoom: number): Crop {
  const w = fullWidth(source) / zoom;
  const h = w * 1.5;
  return moveCrop(source, { ...crop, w, h }, crop.x + (crop.w - w) / 2, crop.y + (crop.h - h) / 2);
}

export function drawCrop(source: HTMLCanvasElement, crop: Crop, canvas: HTMLCanvasElement | OffscreenCanvas) {
  const c = canvas.getContext("2d") as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
  c.imageSmoothingQuality = "high";
  c.drawImage(source, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
}

/* ── 3. Compress ───────────────────────────────────────── */

/** OffscreenCanvas encodes at once; canvas.toBlob can wait seconds for the browser to be idle. */
function toJpeg(canvas: HTMLCanvasElement | OffscreenCanvas, quality: number): Promise<Blob> {
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type: "image/jpeg", quality });
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode"))), "image/jpeg", quality),
  );
}

/** The best JPEG quality that fits in 2 MB. If even low quality is too big, use fewer pixels. */
export async function compress(source: HTMLCanvasElement, crop: Crop): Promise<Output> {
  for (let width = Math.min(MAX_WIDTH, crop.w); ; width *= 0.8) {
    const w = Math.max(2, Math.floor(width / 2) * 2); // an even width gives an exact 4:6
    const h = w * 1.5;
    const canvas = typeof OffscreenCanvas === "undefined" ? newCanvas(w, h) : new OffscreenCanvas(w, h);
    drawCrop(source, crop, canvas);
    let lo = 0.5;
    let hi = 0.95;
    const top = await toJpeg(canvas, hi);
    if (top.size <= MAX_BYTES) return { blob: top, w, h, quality: hi };
    let best: Blob | null = null;
    for (let i = 0; i < 6; i++) {
      const mid = (lo + hi) / 2;
      const blob = await toJpeg(canvas, mid);
      if (blob.size <= MAX_BYTES) {
        best = blob;
        lo = mid;
      } else hi = mid;
    }
    if (best) return { blob: best, w, h, quality: lo };
  }
}

/* ── Sample ────────────────────────────────────────────── */

/** A drawn scene stored on its side with an EXIF rotation tag, the way a phone stores a photo. */
export async function makeSidewaysSample(): Promise<File> {
  const canvas = newCanvas(2000, 3000);
  const c = canvas.getContext("2d")!;
  c.translate(0, 3000);
  c.rotate(-Math.PI / 2);
  const box = (color: string, x: number, y: number, w: number, h: number) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const shape = (color: string, ...points: [number, number][]) => {
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.fill();
  };
  const sky = c.createLinearGradient(0, 0, 0, 1350);
  sky.addColorStop(0, "#8fc7e8");
  sky.addColorStop(0.55, "#f9c9c0");
  sky.addColorStop(1, "#ffe3ad");
  c.fillStyle = sky;
  c.fillRect(0, 0, 3000, 1350);
  c.fillStyle = "#fff6d8";
  c.beginPath();
  c.arc(760, 1190, 130, 0, 7);
  c.fill();
  box("#5fa8c4", 0, 1350, 3000, 650);
  for (let i = 0; i < 26; i++) {
    box(`rgba(255,246,216,${0.7 - i * 0.024})`, 700 - ((i * 47) % 150), 1365 + i * 23, 120 + ((i * 61) % 210), 7);
  }
  shape("#4c7a5d", [1500, 2000], [1720, 1640], [1960, 1500], [2500, 1470], [3000, 1600], [3000, 2000]);
  shape("#fffaf0", [2090, 1490], [2130, 660], [2290, 660], [2330, 1490]);
  for (const y of [760, 1010, 1260]) {
    const d = ((y - 660) / 830) * 40;
    shape("#e4572e", [2130 - d, y], [2290 + d, y], [2296 + d, y + 125], [2124 - d, y + 125]);
  }
  box("#3b3f58", 2105, 630, 210, 34);
  box("#3b3f58", 2150, 490, 120, 140);
  box("#ffe08a", 2166, 510, 88, 104);
  shape("#e4572e", [2130, 494], [2210, 400], [2290, 494]);
  box("#fffaf0", 2360, 1370, 230, 130);
  shape("#b8432a", [2335, 1376], [2475, 1270], [2615, 1376]);
  box("#5fa8c4", 2410, 1410, 46, 46);
  box("#5fa8c4", 2500, 1410, 46, 46);

  const jpeg = await toJpeg(canvas, 0.95);
  // APP1 segment: big-endian TIFF header with one tag, 0x0112 (orientation) = 6.
  const exif = new Uint8Array([
    0xff, 0xe1, 0, 34, 69, 120, 105, 102, 0, 0, 77, 77, 0, 42, 0, 0, 0, 8, 0, 1, 1, 18, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0,
    0, 0, 0,
  ]);
  return new File([jpeg.slice(0, 2), exif, jpeg.slice(2)], "sample.jpg", { type: "image/jpeg" });
}
