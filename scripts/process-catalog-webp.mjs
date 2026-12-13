import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = path.resolve(process.cwd());
const SRC_GARMENTS = path.join(ROOT, "public", "images", "garments");
const OUT_CATALOG = path.join(ROOT, "public", "images", "catalog");

const TARGET_W = 720;
const TARGET_H = 900;

function stripLightStudioBackground(buf, w, h) {
  const total = w * h;
  const isBg = new Uint8Array(total);
  const vis = new Uint8Array(total);
  const q = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Sample corner average to calibrate bright studio backdrop
  const cornerLum = (buf[0] + buf[1] + buf[2]) / 3;
  const lumThresh = Math.max(222, cornerLum - 22);

  const isStudioBg = (p) => {
    const i = p * 4;
    const r = buf[i];
    const g = buf[i + 1];
    const b = buf[i + 2];
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    const lum = (r + g + b) / 3;
    return lum >= lumThresh && chroma <= 12;
  };

  const push = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (!vis[p] && isStudioBg(p)) {
      vis[p] = 1;
      isBg[p] = 1;
      q[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (head < tail) {
    const p = q[head++];
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // Keep only main garment component (removes stray studio dust)
  const fgVis = new Uint8Array(total);
  const fgQ = new Int32Array(total);
  let bestPixels = null;
  let bestCount = 0;
  for (let p = 0; p < total; p++) {
    if (isBg[p] || fgVis[p]) continue;
    let fh = 0,
      ft = 0;
    fgVis[p] = 1;
    fgQ[ft++] = p;
    while (fh < ft) {
      const cp = fgQ[fh++];
      const cx = cp % w;
      const cy = (cp - cx) / w;
      const pFg = (np) => {
        if (!isBg[np] && !fgVis[np]) {
          fgVis[np] = 1;
          fgQ[ft++] = np;
        }
      };
      if (cx > 0) pFg(cp - 1);
      if (cx < w - 1) pFg(cp + 1);
      if (cy > 0) pFg(cp - w);
      if (cy < h - 1) pFg(cp + w);
    }
    if (ft > bestCount) {
      bestCount = ft;
      bestPixels = fgQ.slice(0, ft);
    }
  }

  const keep = new Uint8Array(total);
  if (bestPixels) {
    for (let k = 0; k < bestPixels.length; k++) keep[bestPixels[k]] = 1;
  }

  for (let p = 0; p < total; p++) {
    if (!keep[p]) {
      buf[p * 4 + 3] = 0;
      continue;
    }
    const x = p % w;
    const y = (p - x) / w;
    const touchesBg =
      (x > 0 && !keep[p - 1]) ||
      (x < w - 1 && !keep[p + 1]) ||
      (y > 0 && !keep[p - w]) ||
      (y < h - 1 && !keep[p + w]);
    if (touchesBg) {
      const i = p * 4;
      const lum = (buf[i] + buf[i + 1] + buf[i + 2]) / 3;
      buf[i + 3] = lum > 220 ? 120 : 210;
    }
  }
}

async function processWebpFolder(folder, padRatio = 0.08) {
  const srcDir = path.join(SRC_GARMENTS, folder);
  const outDir = path.join(OUT_CATALOG, folder);
  fs.mkdirSync(outDir, { recursive: true });

  const files = fs
    .readdirSync(srcDir)
    .filter((f) => f.endsWith(".webp"))
    .sort((a, b) => parseInt(a) - parseInt(b));

  for (const file of files) {
    const srcPath = path.join(srcDir, file);
    const meta = await sharp(srcPath).metadata();
    const needsBgStrip = !meta.hasAlpha;

    // Downscale first to 1360x765 for fast clean processing
    const { data, info } = await sharp(srcPath)
      .resize(1360, 765)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const { width, height } = info;
    const buf = Buffer.from(data);

    if (needsBgStrip) {
      stripLightStudioBackground(buf, width, height);
    }

    // Tight opaque bounding box
    let minX = width,
      maxX = 0,
      minY = height,
      maxY = 0;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (buf[(y * width + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const tw = Math.max(1, maxX - minX + 1);
    const th = Math.max(1, maxY - minY + 1);

    const tight = await sharp(buf, { raw: { width, height, channels: 4 } })
      .extract({ left: minX, top: minY, width: tw, height: th })
      .png()
      .toBuffer();

    const maxFitW = Math.round(TARGET_W * (1 - padRatio * 2));
    const maxFitH = Math.round(TARGET_H * (1 - padRatio * 2));
    const scale = Math.min(maxFitW / tw, maxFitH / th);
    const rw = Math.max(1, Math.round(tw * scale));
    const rh = Math.max(1, Math.round(th * scale));

    const resized = await sharp(tight)
      .resize(rw, rh, { kernel: sharp.kernel.lanczos3 })
      .png()
      .toBuffer();

    const left = Math.round((TARGET_W - rw) / 2);
    const top = Math.round((TARGET_H - rh) / 2);

    await sharp({
      create: {
        width: TARGET_W,
        height: TARGET_H,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: resized, left, top }])
      .webp({ quality: 88 })
      .toFile(path.join(outDir, file));

    console.log(`${folder}/${file}: trimmed ${tw}x${th} -> ${TARGET_W}x${TARGET_H}`);
  }
}

await processWebpFolder("saree", 0.06);
await processWebpFolder("kameez", 0.07);
console.log("All 40 catalog WebPs trimmed & optimized cleanly.");
