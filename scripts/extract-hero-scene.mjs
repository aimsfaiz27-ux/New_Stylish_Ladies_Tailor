import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = path.resolve(process.cwd());
const HERO_WEBP = path.join(ROOT, "public", "Hero", "Hero.webp");
const ROOM_CLEAN_SRC =
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/room_clean_1796927959757.jpg";
const FRONT_SHEET_SRC =
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/hero_cutout_sheet_2x3_v2_1796929691966.jpg";
const REAR_SHEET_SRC =
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/hero_items_rear_view_sheet_v2_1796928554810.jpg";
const MID_SHEET_SRC =
  "C:/Users/Faiz/.gemini/antigravity/brain/53704441-4fc6-4027-98df-04d413ed2eda/mid_row_mannequins_sheet_v2_1796929705619.jpg";

const OUT_HERO_DIR = path.join(ROOT, "public", "Hero");
const OUT_ITEMS_DIR = path.join(OUT_HERO_DIR, "items");
fs.mkdirSync(OUT_ITEMS_DIR, { recursive: true });

const W = 2720;
const H = 1530;

async function buildCleanRoomBg() {
  const { data: heroRaw } = await sharp(HERO_WEBP)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data: roomRaw } = await sharp(ROOM_CLEAN_SRC)
    .resize(W, H, { kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Blend ultra-sharp Hero.webp upper arch & lettering (y < 515) seamlessly onto room_clean
  const out = Buffer.from(roomRaw);
  for (let y = 0; y < 525; y++) {
    const t = y < 485 ? 1 : 1 - (y - 485) / 40;
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 3;
      out[idx] = Math.round(heroRaw[idx] * t + roomRaw[idx] * (1 - t));
      out[idx + 1] = Math.round(heroRaw[idx + 1] * t + roomRaw[idx + 1] * (1 - t));
      out[idx + 2] = Math.round(heroRaw[idx + 2] * t + roomRaw[idx + 2] * (1 - t));
    }
  }
  await sharp(out, { raw: { width: W, height: H, channels: 3 } })
    .webp({ quality: 92 })
    .toFile(path.join(OUT_HERO_DIR, "room-clean.webp"));
  console.log("Generated public/Hero/room-clean.webp");
}

function findRowSplitForCol(data, width, height, xStart, xEnd, isWhiteFn) {
  const rowCounts = new Int32Array(height);
  for (let y = 0; y < height; y++) {
    let cnt = 0;
    for (let x = xStart; x <= xEnd; x++) {
      const i = (y * width + x) * 4;
      if (!isWhiteFn(data[i], data[i + 1], data[i + 2])) cnt++;
    }
    rowCounts[y] = cnt;
  }
  let bestY = Math.floor(height / 2);
  let bestVal = Infinity;
  for (let y = Math.floor(height * 0.36); y <= Math.floor(height * 0.64); y++) {
    if (rowCounts[y] < bestVal) {
      bestVal = rowCounts[y];
      bestY = y;
    }
  }
  return bestY;
}

function findColSplits(data, width, y0, y1, isWhiteFn) {
  const colCounts = new Int32Array(width);
  for (let x = 0; x < width; x++) {
    let cnt = 0;
    for (let y = y0; y <= y1; y++) {
      const i = (y * width + x) * 4;
      if (!isWhiteFn(data[i], data[i + 1], data[i + 2])) cnt++;
    }
    colCounts[x] = cnt;
  }
  const splits = [];
  for (const frac of [1 / 3, 2 / 3]) {
    const center = Math.floor(width * frac);
    let bestX = center;
    let bestVal = Infinity;
    for (let x = center - Math.floor(width * 0.08); x <= center + Math.floor(width * 0.08); x++) {
      if (colCounts[x] < bestVal) {
        bestVal = colCounts[x];
        bestX = x;
      }
    }
    splits.push(bestX);
  }
  return splits;
}

async function extractGridSheet(srcPath, cells, options = {}) {
  const { clearInteriorGaps = true, stripNeutralFloorShadow = false } = options;
  const { data, info } = await sharp(srcPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  const isSheetBg = (r, g, b) => {
    const chroma = Math.max(r, g, b) - Math.min(r, g, b);
    if (stripNeutralFloorShadow) {
      return r >= 220 && g >= 220 && b >= 220 && chroma <= 10;
    }
    return r >= 242 && g >= 242 && b >= 242 && chroma <= 13;
  };

  const midY = Math.floor(height * 0.5);
  const topCols = findColSplits(data, width, 0, midY - 1, isSheetBg);
  const botCols = findColSplits(data, width, midY, height - 1, isSheetBg);

  for (let idx = 0; idx < cells.length; idx++) {
    const cell = cells[idx];
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const splits = row === 0 ? topCols : botCols;
    const x0 = col === 0 ? 0 : splits[col - 1];
    const x1 = col === 2 ? width - 1 : splits[col];
    const colRowSplit = findRowSplitForCol(
      data,
      width,
      height,
      Math.max(x0, topCols[col - 1] ?? 0),
      Math.min(x1, topCols[col] ?? width - 1),
      isSheetBg
    );
    const y0 = row === 0 ? 0 : colRowSplit;
    const y1 = row === 0 ? colRowSplit - 1 : height - 1;

    const cw = x1 - x0 + 1;
    const ch = y1 - y0 + 1;
    const buf = Buffer.alloc(cw * ch * 4);
    for (let r = 0; r < ch; r++) {
      const y = y0 + r;
      for (let c = 0; c < cw; c++) {
        const x = x0 + c;
        const sIdx = (y * width + x) * 4;
        const dIdx = (r * cw + c) * 4;
        buf[dIdx] = data[sIdx];
        buf[dIdx + 1] = data[sIdx + 1];
        buf[dIdx + 2] = data[sIdx + 2];
        buf[dIdx + 3] = 255;
      }
    }

    const total = cw * ch;
    const isBg = new Uint8Array(total);
    const vis = new Uint8Array(total);
    const q = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const isWhiteBg = (p) => {
      const i = p * 4;
      const r = buf[i];
      const g = buf[i + 1];
      const b = buf[i + 2];
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      if (stripNeutralFloorShadow) {
        const y = Math.floor(p / cw);
        // Strip soft neutral gray floor cast shadows near the bottom stand zone
        if (y > ch * 0.84 && r >= 205 && g >= 205 && b >= 205 && chroma <= 11) {
          return true;
        }
      }
      return r >= 242 && g >= 242 && b >= 242 && chroma <= 13;
    };

    const push = (x, y) => {
      if (x < 0 || x >= cw || y < 0 || y >= ch) return;
      const p = y * cw + x;
      if (!vis[p] && isWhiteBg(p)) {
        vis[p] = 1;
        isBg[p] = 1;
        q[tail++] = p;
      }
    };

    for (let x = 0; x < cw; x++) {
      push(x, 0);
      push(x, ch - 1);
    }
    for (let y = 0; y < ch; y++) {
      push(0, y);
      push(cw - 1, y);
    }

    while (head < tail) {
      const p = q[head++];
      const x = p % cw;
      const y = (p - x) / cw;
      if (x > 0) push(x - 1, y);
      if (x < cw - 1) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y < ch - 1) push(x, y + 1);
    }

    if (clearInteriorGaps || cell.clearGaps) {
      const hVis = new Uint8Array(total);
      const hQ = new Int32Array(total);
      for (let p = 0; p < total; p++) {
        if (isBg[p] || hVis[p]) continue;
        const i = p * 4;
        if (!(buf[i] >= 247 && buf[i + 1] >= 247 && buf[i + 2] >= 247 && Math.max(buf[i], buf[i + 1], buf[i + 2]) - Math.min(buf[i], buf[i + 1], buf[i + 2]) <= 10)) {
          continue;
        }
        let hh = 0,
          ht = 0;
        hVis[p] = 1;
        hQ[ht++] = p;
        while (hh < ht) {
          const cp = hQ[hh++];
          const cx = cp % cw;
          const cy = (cp - cx) / cw;
          const chk = (np) => {
            if (!isBg[np] && !hVis[np]) {
              const ni = np * 4;
              if (
                buf[ni] >= 245 &&
                buf[ni + 1] >= 245 &&
                buf[ni + 2] >= 245 &&
                Math.max(buf[ni], buf[ni + 1], buf[ni + 2]) -
                  Math.min(buf[ni], buf[ni + 1], buf[ni + 2]) <=
                  11
              ) {
                hVis[np] = 1;
                hQ[ht++] = np;
              }
            }
          };
          if (cx > 0) chk(cp - 1);
          if (cx < cw - 1) chk(cp + 1);
          if (cy > 0) chk(cp - cw);
          if (cy < ch - 1) chk(cp + cw);
        }
        if (ht > 55) {
          for (let k = 0; k < ht; k++) isBg[hQ[k]] = 1;
        }
      }
    }

    // Keep largest connected foreground component (plus close parts like wheel/table details)
    // Wait: remove tiny isolated dust specks < 45px
    const fgVis = new Uint8Array(total);
    const fgQ = new Int32Array(total);
    for (let p = 0; p < total; p++) {
      if (isBg[p] || fgVis[p]) continue;
      let fh = 0,
        ft = 0;
      fgVis[p] = 1;
      fgQ[ft++] = p;
      while (fh < ft) {
        const cp = fgQ[fh++];
        const cx = cp % cw;
        const cy = (cp - cx) / cw;
        const pFg = (np) => {
          if (!isBg[np] && !fgVis[np]) {
            fgVis[np] = 1;
            fgQ[ft++] = np;
          }
        };
        if (cx > 0) pFg(cp - 1);
        if (cx < cw - 1) pFg(cp + 1);
        if (cy > 0) pFg(cp - cw);
        if (cy < ch - 1) pFg(cp + cw);
      }
      if (ft < (stripNeutralFloorShadow ? 900 : 80)) {
        for (let k = 0; k < ft; k++) isBg[fgQ[k]] = 1;
      }
    }

    let minX = cw,
      maxX = 0,
      minY = ch,
      maxY = 0;
    for (let p = 0; p < total; p++) {
      if (isBg[p]) {
        buf[p * 4 + 3] = 0;
        continue;
      }
      const x = p % cw;
      const y = (p - x) / cw;
      const edge =
        (x > 0 && isBg[p - 1]) ||
        (x < cw - 1 && isBg[p + 1]) ||
        (y > 0 && isBg[p - cw]) ||
        (y < ch - 1 && isBg[p + cw]);
      if (edge) {
        const i = p * 4;
        const lum = (buf[i] + buf[i + 1] + buf[i + 2]) / 3;
        if (lum > 224) {
          buf[i + 3] = 95;
        } else {
          buf[i + 3] = 200;
        }
      }
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }

    const tw = maxX - minX + 1;
    const th = maxY - minY + 1;
    const outPath = path.join(OUT_ITEMS_DIR, `${cell.id}.png`);
    await sharp(buf, { raw: { width: cw, height: ch, channels: 4 } })
      .extract({ left: minX, top: minY, width: tw, height: th })
      .png({ compressionLevel: 9 })
      .toFile(outPath);
    console.log(`Extracted ${cell.id}.png (${tw}x${th})`);
  }
}

async function main() {
  // Clean previous rough crops first
  for (const f of fs.readdirSync(OUT_ITEMS_DIR)) {
    fs.unlinkSync(path.join(OUT_ITEMS_DIR, f));
  }

  await buildCleanRoomBg();

  await extractGridSheet(
    FRONT_SHEET_SRC,
    [
      { id: "cream-left-front", clearGaps: false },
      { id: "emerald-center-front", clearGaps: false },
      { id: "teal-maxi-front", clearGaps: false },
      { id: "ivory-right-front", clearGaps: false },
      { id: "sewing-machine-front", clearGaps: true },
      { id: "cutting-table-front", clearGaps: true },
    ],
    { clearInteriorGaps: false }
  );

  await extractGridSheet(
    REAR_SHEET_SRC,
    [
      { id: "cream-left-back", clearGaps: false },
      { id: "emerald-center-back", clearGaps: false },
      { id: "teal-maxi-back", clearGaps: false },
      { id: "ivory-right-back", clearGaps: false },
      { id: "sewing-machine-back", clearGaps: true },
      { id: "cutting-table-back", clearGaps: true },
    ],
    { clearInteriorGaps: false }
  );

  await extractGridSheet(
    MID_SHEET_SRC,
    [
      { id: "yellow-front", clearGaps: false },
      { id: "maroon-front", clearGaps: false },
      { id: "green-saree-front", clearGaps: false },
      { id: "lavender-front", clearGaps: false },
      { id: "pink-maxi-front", clearGaps: false },
      { id: "peach-front", clearGaps: false },
    ],
    { clearInteriorGaps: false, stripNeutralFloorShadow: true }
  );

  console.log("All 18 high-precision studio PNGs ready.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
