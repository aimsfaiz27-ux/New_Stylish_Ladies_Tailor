import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = path.resolve(process.cwd());
const OUT_DIR = path.join(ROOT, "public", "images", "footer-cutoo");

const SOURCES = [
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/tailorbot_isolated_1796978181708.jpg",
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/tailorbot_isolated_1796978177398.jpg",
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/tailorbot_star_isolated_1796978184534.jpg",
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/isolated_peach_tailor_mascot_1796978176798.jpg",
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/tailorbot_isolated_white_1796978177784.jpg",
];

function keyOutWhiteBg(data, w, h) {
  const visited = new Uint8Array(w * h);
  const bg = new Uint8Array(w * h);
  const q = new Int32Array(w * h);

  const isOuterWhite = (idx) => {
    const p = idx * 4;
    const r = data[p],
      g = data[p + 1],
      b = data[p + 2];
    const minc = Math.min(r, g, b);
    const maxc = Math.max(r, g, b);
    return minc >= 242 && maxc - minc <= 14;
  };

  let head = 0,
    tail = 0;
  const seed = (x, y) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isOuterWhite(idx)) {
      bg[idx] = 1;
      q[tail++] = idx;
    }
  };
  for (let x = 0; x < w; x++) {
    seed(x, 0);
    seed(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    seed(0, y);
    seed(w - 1, y);
  }

  while (head < tail) {
    const cur = q[head++];
    const cx = cur % w;
    const cy = (cur / w) | 0;
    const nbs = [
      cx > 0 ? cur - 1 : -1,
      cx < w - 1 ? cur + 1 : -1,
      cy > 0 ? cur - w : -1,
      cy < h - 1 ? cur + w : -1,
    ];
    for (const ni of nbs) {
      if (ni < 0 || visited[ni]) continue;
      visited[ni] = 1;
      if (isOuterWhite(ni)) {
        bg[ni] = 1;
        q[tail++] = ni;
      }
    }
  }

  // Also clear pure flat #FFFFFF interior holes larger than 180px (ear loops, scissors loops, sewing frame hole)
  const holeVisited = new Uint8Array(w * h);
  const comp = new Int32Array(w * h);
  const isPureWhite = (idx) => {
    const p = idx * 4;
    const r = data[p],
      g = data[p + 1],
      b = data[p + 2];
    return Math.min(r, g, b) >= 251 && Math.max(r, g, b) - Math.min(r, g, b) <= 6;
  };
  for (let i = 0; i < w * h; i++) {
    if (bg[i] || holeVisited[i] || !isPureWhite(i)) continue;
    let ch = 0,
      ct = 0;
    holeVisited[i] = 1;
    comp[ct++] = i;
    while (ch < ct) {
      const cur = comp[ch++];
      const cx = cur % w;
      const cy = (cur / w) | 0;
      const nbs = [
        cx > 0 ? cur - 1 : -1,
        cx < w - 1 ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy < h - 1 ? cur + w : -1,
      ];
      for (const ni of nbs) {
        if (ni < 0 || bg[ni] || holeVisited[ni] || !isPureWhite(ni)) continue;
        holeVisited[ni] = 1;
        comp[ct++] = ni;
      }
    }
    if (ct >= 180) {
      for (let k = 0; k < ct; k++) {
        bg[comp[k]] = 1;
      }
    }
  }

  for (let i = 0; i < w * h; i++) {
    if (bg[i]) data[i * 4 + 3] = 0;
  }

  // Soft 1px feather on remaining bright pixels touching background
  const edge = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (bg[i]) continue;
      if (bg[i - 1] || bg[i + 1] || bg[i - w] || bg[i + w]) {
        const p = i * 4;
        const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
        if (lum > 232) edge[i] = 1;
      }
    }
  }
  for (let i = 0; i < w * h; i++) {
    if (edge[i]) data[i * 4 + 3] = Math.round(data[i * 4 + 3] * 0.4);
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  for (let idx = 0; idx < SOURCES.length; idx++) {
    const src = SOURCES[idx];
    const { data, info } = await sharp(src)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    keyOutWhiteBg(data, info.width, info.height);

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

    const cw = Math.max(1, maxX - minX + 1);
    const ch = Math.max(1, maxY - minY + 1);
    const resized = await sharp(data, {
      raw: { width: info.width, height: info.height, channels: 4 },
    })
      .extract({ left: minX, top: minY, width: cw, height: ch })
      .resize(468, 468, { fit: "inside" })
      .png()
      .toBuffer({ resolveWithObject: true });

    const outPath = path.join(OUT_DIR, `${idx + 1}.png`);
    await sharp({
      create: {
        width: 512,
        height: 512,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([
        {
          input: resized.data,
          left: Math.round((512 - resized.info.width) / 2),
          top: Math.round((512 - resized.info.height) / 2),
        },
      ])
      .png()
      .toFile(outPath);

    console.log(`Saved Cutoo ${idx + 1} -> ${outPath}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
