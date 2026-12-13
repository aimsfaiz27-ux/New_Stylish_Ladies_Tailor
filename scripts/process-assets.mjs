import fs from "fs";
import path from "path";
import sharp from "sharp";

const ROOT = path.resolve(process.cwd());
const HANGER_DIR = path.join(ROOT, "Hanger images");
const LOGO_PATH = path.join(ROOT, "logo", "Logo.webp");
const OUT_GARMENTS = path.join(ROOT, "public", "images", "garments");
const OUT_LOGO = path.join(ROOT, "public", "images");

const CANVAS_W = 400;
const CANVAS_H = 620;

const SHEETS = [
  {
    file: "hanger 1 kameez.png",
    category: "kameez",
    topOffset: 76,
    maxHeightRatio: 0.78,
  },
  {
    file: "hanger 1 kameez.png.png",
    category: "shalwar",
    topOffset: 82,
    maxHeightRatio: 0.76,
  },
  {
    file: "Gemini_Generated_Image_2vvap12vvap12vva (2).png",
    category: "dupatta",
    topOffset: 74,
    maxHeightRatio: 0.78,
  },
  {
    file: "Gemini_Generated_Image_2vvap12vvap12vva (3).png",
    category: "maxi",
    topOffset: 68,
    maxHeightRatio: 0.84,
  },
];

function findVerticalGarmentBand(data, width, height) {
  const rowCounts = new Int32Array(height);
  for (let y = 0; y < height; y++) {
    let cnt = 0;
    const rowStart = y * width * 4;
    for (let x = 0; x < width; x++) {
      if (data[rowStart + x * 4 + 3] > 28) cnt++;
    }
    rowCounts[y] = cnt;
  }

  const segments = [];
  let inSeg = false;
  let segStart = 0;
  for (let y = 0; y < height; y++) {
    if (rowCounts[y] > 12) {
      if (!inSeg) {
        inSeg = true;
        segStart = y;
      }
    } else if (inSeg) {
      segments.push({ y0: segStart, y1: y - 1, height: y - segStart });
      inSeg = false;
    }
  }
  if (inSeg) {
    segments.push({ y0: segStart, y1: height - 1, height: height - segStart });
  }

  segments.sort((a, b) => b.height - a.height);
  return { best: segments[0], all: segments };
}

function findColumnSegmentsInRange(data, width, y0, y1) {
  const colCounts = new Int32Array(width);
  for (let x = 0; x < width; x++) {
    let cnt = 0;
    for (let y = y0; y <= y1; y++) {
      if (data[(y * width + x) * 4 + 3] > 28) cnt++;
    }
    colCounts[x] = cnt;
  }

  const segs = [];
  let inSeg = false;
  let segStart = 0;
  for (let x = 0; x < width; x++) {
    if (colCounts[x] > 4) {
      if (!inSeg) {
        inSeg = true;
        segStart = x;
      }
    } else if (inSeg) {
      if (x - segStart > 40) segs.push({ x0: segStart, x1: x - 1 });
      inSeg = false;
    }
  }
  if (inSeg && width - segStart > 40) {
    segs.push({ x0: segStart, x1: width - 1 });
  }
  return segs;
}

function medianSkirtColor(data, width, xStart, xEnd, yStart, yEnd) {
  const rs = [];
  const gs = [];
  const bs = [];
  for (let y = yStart; y <= yEnd; y += 3) {
    for (let x = Math.max(0, xStart); x <= Math.min(width - 1, xEnd); x += 2) {
      const idx = (y * width + x) * 4;
      if (data[idx + 3] > 200) {
        rs.push(data[idx]);
        gs.push(data[idx + 1]);
        bs.push(data[idx + 2]);
      }
    }
  }
  if (rs.length === 0) return null;
  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const m = Math.floor(rs.length / 2);
  return [rs[m], gs[m], bs[m]];
}

function colorDist(data, idx, rgb) {
  const dr = data[idx] - rgb[0];
  const dg = data[idx + 1] - rgb[1];
  const db = data[idx + 2] - rgb[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Computes per-row left[i] and right[i] x-boundaries for 10 items.
 * When full-height segments already isolate all 10 garments cleanly, uses exact vertical corridors.
 * When skirts flare and touch near the bottom (like Maxi), finds the 9 upper-bodice gaps and
 * solves a smooth dynamic-programming seam (|dx| <= 1 per row) separating adjacent garments cleanly.
 */
function computePerRowBoundaries(data, width, band) {
  const fullSegs = findColumnSegmentsInRange(data, width, band.y0, band.y1);
  const heightCount = band.y1 - band.y0 + 1;

  if (fullSegs.length === 10) {
    return fullSegs.map((seg) => ({
      leftByRow: new Int32Array(heightCount).fill(seg.x0),
      rightByRow: new Int32Array(heightCount).fill(seg.x1),
    }));
  }

  const upperEnd = band.y0 + Math.round((band.y1 - band.y0) * 0.52);
  const upperSegs = findColumnSegmentsInRange(data, width, band.y0, upperEnd);
  if (upperSegs.length !== 10) {
    throw new Error(`Expected 10 upper segments, got ${upperSegs.length}`);
  }

  const gapMids = [];
  for (let i = 0; i < 9; i++) {
    gapMids.push(Math.round((upperSegs[i].x1 + upperSegs[i + 1].x0) / 2));
  }

  const skirtY0 = band.y0 + Math.round((band.y1 - band.y0) * 0.68);
  const skirtY1 = band.y1 - 24;

  const seamX = Array.from({ length: 9 }, () => new Int32Array(heightCount));
  const HALF_WIN = 42;
  const WIN_W = HALF_WIN * 2 + 1;

  for (let s = 0; s < 9; s++) {
    const mid = gapMids[s];
    const winStart = Math.max(1, mid - HALF_WIN);
    const leftColor = medianSkirtColor(data, width, mid - 105, mid - 50, skirtY0, skirtY1);
    const rightColor = medianSkirtColor(data, width, mid + 50, mid + 105, skirtY0, skirtY1);

    const dp = Array.from({ length: heightCount }, () => new Float64Array(WIN_W).fill(Infinity));
    const parent = Array.from({ length: heightCount }, () => new Int16Array(WIN_W).fill(-1));

    for (let r = 0; r < heightCount; r++) {
      const y = band.y0 + r;
      const isUpper = y <= upperEnd + 110;
      for (let k = 0; k < WIN_W; k++) {
        const x = winStart + k;
        const idx = (y * width + x) * 4;
        const a = data[idx + 3];

        let nodeCost = 0;
        if (a <= 28) {
          nodeCost = isUpper ? Math.abs(x - mid) * 1.5 : Math.abs(x - mid) * 0.1;
        } else if (isUpper) {
          // Never cross opaque sleeves/bodice in the upper half where a clear gap exists
          nodeCost = 10000 + a * 10;
        } else {
          const prevIdx = (y * width + (x - 1)) * 4;
          const nextIdx = (y * width + (x + 1)) * 4;
          const grad =
            Math.abs(data[nextIdx] - data[prevIdx]) +
            Math.abs(data[nextIdx + 1] - data[prevIdx + 1]) +
            Math.abs(data[nextIdx + 2] - data[prevIdx + 2]);

          let sideMismatch = 0;
          if (leftColor && rightColor) {
            // Check 4px average on each side of candidate split x
            let lErr = 0;
            let rErr = 0;
            for (let d = 1; d <= 4; d++) {
              const li = (y * width + Math.max(0, x - d)) * 4;
              const ri = (y * width + Math.min(width - 1, x + d)) * 4;
              lErr += colorDist(data, li, leftColor) - colorDist(data, li, rightColor);
              rErr += colorDist(data, ri, rightColor) - colorDist(data, ri, leftColor);
            }
            sideMismatch = (lErr + rErr) * 0.55;
          }

          nodeCost = 140 + a * 0.4 - grad * 0.5 + sideMismatch;
        }

        if (r === 0) {
          dp[0][k] = nodeCost + Math.abs(x - mid) * 3;
          continue;
        }

        let bestPrevCost = Infinity;
        let bestPrevK = k;
        for (let dk = -1; dk <= 1; dk++) {
          const pk = k + dk;
          if (pk < 0 || pk >= WIN_W) continue;
          const stepPenalty = dk === 0 ? 0 : 4;
          const c = dp[r - 1][pk] + stepPenalty;
          if (c < bestPrevCost) {
            bestPrevCost = c;
            bestPrevK = pk;
          }
        }
        dp[r][k] = bestPrevCost + nodeCost;
        parent[r][k] = bestPrevK;
      }
    }

    let bestEndK = HALF_WIN;
    let bestEndCost = Infinity;
    for (let k = 0; k < WIN_W; k++) {
      if (dp[heightCount - 1][k] < bestEndCost) {
        bestEndCost = dp[heightCount - 1][k];
        bestEndK = k;
      }
    }

    let curK = bestEndK;
    for (let r = heightCount - 1; r >= 0; r--) {
      seamX[s][r] = winStart + curK;
      curK = parent[r][curK];
      if (curK < 0) curK = HALF_WIN;
    }
  }

  const bounds = [];
  for (let i = 0; i < 10; i++) {
    const centerX = Math.round((upperSegs[i].x0 + upperSegs[i].x1) / 2);
    const leftByRow = new Int32Array(heightCount);
    const rightByRow = new Int32Array(heightCount);
    for (let r = 0; r < heightCount; r++) {
      const y = band.y0 + r;
      let lx = i === 0 ? Math.max(0, upperSegs[0].x0 - 40) : seamX[i - 1][r];
      let rx = i === 9 ? Math.min(width - 1, upperSegs[9].x1 + 40) : seamX[i][r] - 1;

      // On the lower skirt where a neighbor overlaps, prevent stray corner spillover beyond mirror silhouette
      if (y > upperEnd + 160) {
        let actualL = lx;
        while (actualL < centerX && data[(y * width + actualL) * 4 + 3] <= 28) actualL++;
        let actualR = rx;
        while (actualR > centerX && data[(y * width + actualR) * 4 + 3] <= 28) actualR--;

        const leftTouches = i > 0 && data[(y * width + seamX[i - 1][r]) * 4 + 3] > 28;
        const rightTouches = i < 9 && data[(y * width + seamX[i][r]) * 4 + 3] > 28;

        if (rightTouches && !leftTouches) {
          const cleanHalf = centerX - actualL;
          rx = Math.min(rx, centerX + cleanHalf + 3);
        } else if (leftTouches && !rightTouches) {
          const cleanHalf = actualR - centerX;
          lx = Math.max(lx, centerX - cleanHalf - 3);
        }
      }

      leftByRow[r] = lx;
      rightByRow[r] = rx;
    }
    bounds.push({ leftByRow, rightByRow });
  }
  return bounds;
}

function removeSmallIslands(buf, w, h, minPixels = 400) {
  const total = w * h;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);

  for (let p = 0; p < total; p++) {
    if (visited[p] || buf[p * 4 + 3] <= 16) continue;
    let head = 0;
    let tail = 0;
    visited[p] = 1;
    queue[tail++] = p;
    while (head < tail) {
      const cp = queue[head++];
      const cx = cp % w;
      const cy = (cp - cx) / w;
      const pushIf = (np) => {
        if (!visited[np] && buf[np * 4 + 3] > 16) {
          visited[np] = 1;
          queue[tail++] = np;
        }
      };
      if (cx > 0) pushIf(cp - 1);
      if (cx < w - 1) pushIf(cp + 1);
      if (cy > 0) pushIf(cp - w);
      if (cy < h - 1) pushIf(cp + w);
    }
    if (tail < minPixels) {
      for (let i = 0; i < tail; i++) {
        buf[queue[i] * 4 + 3] = 0;
      }
    }
  }
}

function getTightAlphaBounds(buf, w, h) {
  let minX = w;
  let maxX = -1;
  let minY = h;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (buf[(y * w + x) * 4 + 3] > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, maxX, minY, maxY };
}

async function processSheet(sheet) {
  const srcPath = path.join(HANGER_DIR, sheet.file);
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;

  const { best: band } = findVerticalGarmentBand(data, width, height);
  const itemBounds = computePerRowBoundaries(data, width, band);

  const outDir = path.join(OUT_GARMENTS, sheet.category);
  fs.mkdirSync(outDir, { recursive: true });

  const ch = band.y1 - band.y0 + 1;

  for (let i = 0; i < 10; i++) {
    const { leftByRow, rightByRow } = itemBounds[i];
    let minX = width;
    let maxX = 0;
    for (let r = 0; r < ch; r++) {
      if (leftByRow[r] < minX) minX = leftByRow[r];
      if (rightByRow[r] > maxX) maxX = rightByRow[r];
    }
    const cw = maxX - minX + 1;
    const cropBuf = Buffer.alloc(cw * ch * 4);

    for (let r = 0; r < ch; r++) {
      const y = band.y0 + r;
      const rx0 = leftByRow[r];
      const rx1 = rightByRow[r];
      for (let x = rx0; x <= rx1; x++) {
        const srcIdx = (y * width + x) * 4;
        const dstIdx = (r * cw + (x - minX)) * 4;
        const a = data[srcIdx + 3];
        if (a <= 10) continue;
        cropBuf[dstIdx] = data[srcIdx];
        cropBuf[dstIdx + 1] = data[srcIdx + 1];
        cropBuf[dstIdx + 2] = data[srcIdx + 2];
        cropBuf[dstIdx + 3] = a;
      }
    }

    removeSmallIslands(cropBuf, cw, ch, 400);
    const bounds = getTightAlphaBounds(cropBuf, cw, ch);
    const tw = bounds.maxX - bounds.minX + 1;
    const th = bounds.maxY - bounds.minY + 1;

    const tightPng = await sharp(cropBuf, {
      raw: { width: cw, height: ch, channels: 4 },
    })
      .extract({ left: bounds.minX, top: bounds.minY, width: tw, height: th })
      .png()
      .toBuffer();

    const maxW = Math.round(CANVAS_W * 0.86);
    const maxH = Math.round(CANVAS_H * sheet.maxHeightRatio);
    const scale = Math.min(maxW / tw, maxH / th);
    const targetW = Math.max(1, Math.round(tw * scale));
    const targetH = Math.max(1, Math.round(th * scale));

    const resizedPng = await sharp(tightPng)
      .resize(targetW, targetH, { kernel: sharp.kernel.lanczos3 })
      .png()
      .toBuffer();

    const left = Math.round((CANVAS_W - targetW) / 2);
    const top = Math.min(sheet.topOffset, CANVAS_H - targetH - 8);

    const outPath = path.join(outDir, `${i + 1}.png`);
    await sharp({
      create: {
        width: CANVAS_W,
        height: CANVAS_H,
        channels: 4,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      },
    })
      .composite([{ input: resizedPng, left, top }])
      .png({ compressionLevel: 9 })
      .toFile(outPath);
  }
  console.log(`${sheet.category}: exported 10 garments cleanly.`);
}

async function processLogo() {
  fs.mkdirSync(OUT_LOGO, { recursive: true });
  fs.copyFileSync(LOGO_PATH, path.join(OUT_LOGO, "logo.webp"));

  const { data, info } = await sharp(LOGO_PATH).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const total = width * height;

  const bgR = data[0];
  const bgG = data[1];
  const bgB = data[2];

  const buf = Buffer.from(data);
  for (let p = 0; p < total; p++) {
    const idx = p * 4;
    const r = buf[idx];
    const g = buf[idx + 1];
    const b = buf[idx + 2];
    const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
    if (dist < 14) {
      buf[idx + 3] = 0;
    } else if (dist < 42) {
      buf[idx + 3] = Math.min(255, Math.round(((dist - 14) / 28) * 255));
    }
  }

  const bounds = getTightAlphaBounds(buf, width, height);
  const pad = 16;
  const left = Math.max(0, bounds.minX - pad);
  const top = Math.max(0, bounds.minY - pad);
  const w = Math.min(width - left, bounds.maxX - bounds.minX + 1 + pad * 2);
  const h = Math.min(height - top, bounds.maxY - bounds.minY + 1 + pad * 2);

  await sharp(buf, { raw: { width, height, channels: 4 } })
    .extract({ left, top, width: w, height: h })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT_LOGO, "logo-transparent.png"));

  const crestEndY = bounds.minY + Math.round((bounds.maxY - bounds.minY) * 0.67);
  const crestBounds = { minX: width, maxX: 0, minY: height, maxY: 0 };
  for (let y = bounds.minY; y <= crestEndY; y++) {
    for (let x = bounds.minX; x <= bounds.maxX; x++) {
      if (buf[(y * width + x) * 4 + 3] > 20) {
        if (x < crestBounds.minX) crestBounds.minX = x;
        if (x > crestBounds.maxX) crestBounds.maxX = x;
        if (y < crestBounds.minY) crestBounds.minY = y;
        if (y > crestBounds.maxY) crestBounds.maxY = y;
      }
    }
  }
  const cPad = 12;
  const cLeft = Math.max(0, crestBounds.minX - cPad);
  const cTop = Math.max(0, crestBounds.minY - cPad);
  const cw = Math.min(width - cLeft, crestBounds.maxX - crestBounds.minX + 1 + cPad * 2);
  const ch = Math.min(height - cTop, crestBounds.maxY - crestBounds.minY + 1 + cPad * 2);

  await sharp(buf, { raw: { width, height, channels: 4 } })
    .extract({ left: cLeft, top: cTop, width: cw, height: ch })
    .png({ compressionLevel: 9 })
    .toFile(path.join(OUT_LOGO, "logo-mark.png"));

  console.log(`logo-transparent.png (${w}x${h}) and logo-mark.png (${cw}x${ch}) generated.`);
}

async function main() {
  await processLogo();
  for (const sheet of SHEETS) {
    await processSheet(sheet);
  }
  console.log("All 40 garments and logo files processed cleanly.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
