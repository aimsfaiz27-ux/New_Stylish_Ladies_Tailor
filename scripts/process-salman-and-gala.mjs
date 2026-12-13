import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = path.resolve(process.cwd());
const SALMAN_SRC =
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/salman_editorial_portrait_v2_1796965701245.jpg";
const GALA_SRC =
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/pakistani_kameez_gala_grid_3x2_noshadow_1796965708253.jpg";

const SALMAN_OUT = path.join(ROOT, "public", "images", "salman-atelier.webp");
const GALA_DIR = path.join(ROOT, "public", "images", "garments", "gala");

async function buildSalmanPortrait() {
  const meta = await sharp(SALMAN_SRC).metadata();
  const w = meta.width;
  const h = meta.height;
  // Crop 4:5 portrait emphasizing head and blazer
  const targetW = w;
  const targetH = Math.min(h, Math.round(targetW * 1.25));
  await sharp(SALMAN_SRC)
    .extract({ left: 0, top: 0, width: targetW, height: targetH })
    .resize(800, 1000, { fit: "cover", position: "top" })
    .webp({ quality: 90 })
    .toFile(SALMAN_OUT);
  console.log("Saved Salman portrait ->", SALMAN_OUT);
}

function removeWhiteBgBFS(data, w, h, lumThresh = 247, satThresh = 14) {
  const visited = new Uint8Array(w * h);
  const bg = new Uint8Array(w * h);
  const q = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isBg = (idx) => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const maxc = Math.max(r, g, b);
    const minc = Math.min(r, g, b);
    const lum = (r + g + b) / 3;
    return minc >= lumThresh && maxc - minc <= satThresh && lum >= lumThresh;
  };

  const push = (x, y) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBg(idx)) {
      bg[idx] = 1;
      q[tail++] = idx;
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
    const cur = q[head++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    const neighbors = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1,
    ];
    for (const ni of neighbors) {
      if (ni < 0 || visited[ni]) continue;
      visited[ni] = 1;
      if (isBg(ni)) {
        bg[ni] = 1;
        q[tail++] = ni;
      }
    }
  }

  for (let i = 0; i < w * h; i++) {
    if (bg[i]) {
      data[i * 4 + 3] = 0;
    }
  }

  // Soft 1px fringe fade for pixels directly adjacent to background that are near-white
  const edgeAlpha = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (bg[i]) continue;
      if (bg[i - 1] || bg[i + 1] || bg[i - w] || bg[i + w]) {
        const p = i * 4;
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (lum > 236) {
          edgeAlpha[i] = 1;
        }
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    if (edgeAlpha[i]) {
      data[i * 4 + 3] = Math.round(data[i * 4 + 3] * 0.45);
    }
  }
}

async function buildGalaCutouts() {
  fs.mkdirSync(GALA_DIR, { recursive: true });
  const meta = await sharp(GALA_SRC).metadata();
  const cellW = Math.floor(meta.width / 3);
  const cellH = Math.floor(meta.height / 2);

  let idx = 1;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const left = col * cellW;
      const top = row * cellH;
      const w = col === 2 ? meta.width - left : cellW;
      const h = row === 1 ? meta.height - top : cellH;

      const { data, info } = await sharp(GALA_SRC)
        .extract({ left, top, width: w, height: h })
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      // Slightly tighter threshold on cell 1 (ivory gala) so cream fabric stays 100% intact
      const lumThresh = idx === 1 ? 250 : 244;
      const satThresh = idx === 1 ? 7 : 15;
      removeWhiteBgBFS(data, info.width, info.height, lumThresh, satThresh);

      // Find opaque bounding box
      let minX = info.width,
        minY = info.height,
        maxX = 0,
        maxY = 0;
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          if (data[(y * info.width + x) * 4 + 3] > 20) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      const cropW = Math.max(1, maxX - minX + 1);
      const cropH = Math.max(1, maxY - minY + 1);

      const croppedBuf = await sharp(data, {
        raw: { width: info.width, height: info.height, channels: 4 },
      })
        .extract({ left: minX, top: minY, width: cropW, height: cropH })
        .resize(318, 290, { fit: "inside", withoutEnlargement: false })
        .png()
        .toBuffer({ resolveWithObject: true });

      const destPath = path.join(GALA_DIR, `${idx}.png`);
      const pasteLeft = Math.round((400 - croppedBuf.info.width) / 2);
      const pasteTop = 74;

      await sharp({
        create: {
          width: 400,
          height: 620,
          channels: 4,
          background: { r: 0, g: 0, b: 0, alpha: 0 },
        },
      })
        .composite([
          {
            input: croppedBuf.data,
            left: pasteLeft,
            top: pasteTop,
          },
        ])
        .png()
        .toFile(destPath);

      console.log(`Saved Gala ${idx} -> ${destPath} (${croppedBuf.info.width}x${croppedBuf.info.height})`);
      idx++;
    }
  }
}

async function main() {
  await buildSalmanPortrait();
  await buildGalaCutouts();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
