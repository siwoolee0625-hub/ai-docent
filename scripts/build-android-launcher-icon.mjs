import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const sourcePath = path.resolve("branding/ai-docent-logo-source.png");
const resRoot = path.resolve("android/app/src/main/res");

// Adaptive foreground is 108dp. The system mask may cover the outer 18dp,
// so the symbol sits inside the centered 72dp keyline (66.7%) with a little
// extra inset so the frame corners and magnifying-glass handle stay inside
// Samsung One UI's squircle.
const FOREGROUND_CONTENT_RATIO = 0.62;

const densities = {
  mdpi: { foreground: 108, legacy: 48 },
  hdpi: { foreground: 162, legacy: 72 },
  xhdpi: { foreground: 216, legacy: 96 },
  xxhdpi: { foreground: 324, legacy: 144 },
  xxxhdpi: { foreground: 432, legacy: 192 },
};

function isInk(r, g, b, a) {
  if (a < 16) return false;
  return r < 248 || g < 248 || b < 248;
}

const { data, info } = await sharp(sourcePath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
const rowInk = new Array(height).fill(0);
const colInk = new Array(width).fill(0);

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * channels;
    if (!isInk(data[i], data[i + 1], data[i + 2], data[i + 3])) continue;
    rowInk[y] += 1;
    colInk[x] += 1;
  }
}

const contentRows = [];
for (let y = 0; y < height; y += 1) {
  if (rowInk[y] > 0) contentRows.push(y);
}

// Split the upper symbol from the wordmark by the widest blank run
// between content bands.
let bestGap = { start: -1, end: -1, size: 0 };
let gapStart = null;
for (let y = contentRows[0]; y <= contentRows[contentRows.length - 1]; y += 1) {
  if (rowInk[y] === 0) {
    if (gapStart === null) gapStart = y;
  } else if (gapStart !== null) {
    const size = y - gapStart;
    if (size > bestGap.size) bestGap = { start: gapStart, end: y - 1, size };
    gapStart = null;
  }
}

if (bestGap.size < 8) {
  throw new Error("Could not find a gap between the symbol and the wordmark.");
}

const symbolBottom = bestGap.start - 1;
let top = contentRows[0];
let bottom = symbolBottom;
let left = width;
let right = 0;
for (let y = top; y <= bottom; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const i = (y * width + x) * channels;
    if (!isInk(data[i], data[i + 1], data[i + 2], data[i + 3])) continue;
    if (x < left) left = x;
    if (x > right) right = x;
  }
}

const crop = {
  left,
  top,
  width: right - left + 1,
  height: bottom - top + 1,
};

const cropped = await sharp(sourcePath)
  .extract(crop)
  .png()
  .toBuffer();

const croppedMeta = await sharp(cropped).metadata();

async function renderIcon(size, contentRatio) {
  const maxSide = Math.round(size * contentRatio);
  const scale = Math.min(maxSide / croppedMeta.width, maxSide / croppedMeta.height);
  const targetW = Math.max(1, Math.round(croppedMeta.width * scale));
  const targetH = Math.max(1, Math.round(croppedMeta.height * scale));
  const resized = await sharp(cropped)
    .resize(targetW, targetH, { fit: "fill", kernel: "lanczos3" })
    .png()
    .toBuffer();
  const leftPad = Math.round((size - targetW) / 2);
  const topPad = Math.round((size - targetH) / 2);
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: resized, left: leftPad, top: topPad }])
    .png()
    .toBuffer();
}

const written = [];
for (const [density, sizes] of Object.entries(densities)) {
  const dir = path.join(resRoot, `mipmap-${density}`);
  fs.mkdirSync(dir, { recursive: true });
  const foreground = await renderIcon(sizes.foreground, FOREGROUND_CONTENT_RATIO);
  const legacy = await renderIcon(sizes.legacy, FOREGROUND_CONTENT_RATIO);
  const files = {
    "ic_launcher_foreground.png": foreground,
    "ic_launcher.png": legacy,
    "ic_launcher_round.png": legacy,
  };
  for (const [name, buffer] of Object.entries(files)) {
    const file = path.join(dir, name);
    fs.writeFileSync(file, buffer);
    written.push({ file, bytes: buffer.length, size: name.includes("foreground") ? sizes.foreground : sizes.legacy });
  }
}

// Android 12+ splash icon, no icon background: 288dp canvas, visible circle 192dp.
// The symbol's bounding-box corners must stay inside that circle. 0.44 of the
// canvas puts the longer side at ~127dp, about 90% of the way to the circle,
// which is larger than the launcher symbol (62% of 108dp) and still has a
// white margin before the mask.
const SPLASH_CANVAS_DP = 288;
const SPLASH_CONTENT_RATIO = 0.44;
const splashDensities = {
  mdpi: 1,
  hdpi: 1.5,
  xhdpi: 2,
  xxhdpi: 3,
  xxxhdpi: 4,
};

const splashWritten = [];
for (const [density, scale] of Object.entries(splashDensities)) {
  const size = Math.round(SPLASH_CANVAS_DP * scale);
  const buffer = await renderIcon(size, SPLASH_CONTENT_RATIO);
  const dir = path.join(resRoot, density === "mdpi" ? "drawable-mdpi" : `drawable-${density}`);
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "splash_icon.png");
  fs.writeFileSync(file, buffer);
  splashWritten.push({ file: path.relative(process.cwd(), file), px: size });
}

const symbolWidthPx = 624;
const symbolHeightPx = Math.round(symbolWidthPx * (croppedMeta.height / croppedMeta.width));
const symbolFile = path.join(resRoot, "drawable-xxxhdpi", "splash_symbol.png");
fs.mkdirSync(path.dirname(symbolFile), { recursive: true });
await sharp(cropped)
  .resize(symbolWidthPx, symbolHeightPx, { fit: "fill", kernel: "lanczos3" })
  .flatten({ background: "#ffffff" })
  .png()
  .toFile(symbolFile);

const removedSplash = [];
for (const entry of fs.readdirSync(resRoot, { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith("drawable")) continue;
  const splashPng = path.join(resRoot, entry.name, "splash.png");
  if (fs.existsSync(splashPng)) {
    fs.unlinkSync(splashPng);
    removedSplash.push(path.relative(process.cwd(), splashPng));
  }
}

const longer = Math.max(croppedMeta.width, croppedMeta.height);
const shorter = Math.min(croppedMeta.width, croppedMeta.height);
const cornerOverRadius =
  (SPLASH_CONTENT_RATIO * SPLASH_CANVAS_DP * Math.sqrt(1 + (shorter / longer) ** 2)) / 192;

console.log(JSON.stringify({
  source: { width, height },
  wordmarkGap: bestGap,
  crop,
  launcherContentRatio: FOREGROUND_CONTENT_RATIO,
  splash: {
    canvasDp: SPLASH_CANVAS_DP,
    safeCircleDp: 192,
    contentRatio: SPLASH_CONTENT_RATIO,
    symbolLongSideDp: Math.round(SPLASH_CANVAS_DP * SPLASH_CONTENT_RATIO * 10) / 10,
    bboxCornerRadiusFraction: Math.round(cornerOverRadius * 1000) / 1000,
    files: splashWritten,
    symbol: {
      file: path.relative(process.cwd(), symbolFile),
      px: [symbolWidthPx, symbolHeightPx],
      windowDp: [156, Math.round(156 * (croppedMeta.height / croppedMeta.width))],
    },
    removedSplash,
  },
}, null, 2));
