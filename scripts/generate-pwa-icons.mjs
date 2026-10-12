import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateSync } from "node:zlib";

const IVORY = [248, 245, 242, 255];
const INK = [47, 40, 34, 255];
const CANVAS = [235, 230, 224, 255];

function createPng(width, height, paint) {
  const pixels = Buffer.alloc(width * height * 4);

  function fill(x, y, w, h, color) {
    const x0 = Math.max(0, Math.floor(x));
    const y0 = Math.max(0, Math.floor(y));
    const x1 = Math.min(width, Math.ceil(x + w));
    const y1 = Math.min(height, Math.ceil(y + h));
    const [r, g, b, a] = color;

    for (let py = y0; py < y1; py += 1) {
      for (let px = x0; px < x1; px += 1) {
        const index = (py * width + px) * 4;
        pixels[index] = r;
        pixels[index + 1] = g;
        pixels[index + 2] = b;
        pixels[index + 3] = a;
      }
    }
  }

  paint({ fill, width, height });

  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const offset = y * (width * 4 + 1);
    raw[offset] = 0;
    pixels.copy(raw, offset + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = deflateSync(raw, { level: 9 });
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", compressed),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, "ascii");
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])) >>> 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function drawMark({ fill, width, height }, maskable) {
  fill(0, 0, width, height, IVORY);

  const size = width;
  const content = Math.round(size * (maskable ? 0.62 : 0.54));
  const frameWidth = content;
  const frameHeight = Math.round(content * 0.78);
  const stroke = Math.max(4, Math.round(size * (maskable ? 0.038 : 0.042)));
  const labelWidth = Math.round(frameWidth * 0.56);
  const labelHeight = Math.max(6, Math.round(size * 0.034));
  const gap = Math.max(6, Math.round(size * 0.04));
  const stackHeight = frameHeight + gap + labelHeight;
  const frameX = Math.round((width - frameWidth) / 2);
  const frameY = Math.round((height - stackHeight) / 2);

  fill(frameX, frameY, frameWidth, frameHeight, INK);
  fill(
    frameX + stroke,
    frameY + stroke,
    frameWidth - stroke * 2,
    frameHeight - stroke * 2,
    CANVAS,
  );
  fill(
    Math.round((width - labelWidth) / 2),
    frameY + frameHeight + gap,
    labelWidth,
    labelHeight,
    INK,
  );
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const iconsDir = join(root, "public", "icons");
mkdirSync(iconsDir, { recursive: true });

const files = [
  ["icon-192.png", 192, false],
  ["icon-512.png", 512, false],
  ["icon-maskable-512.png", 512, true],
];

for (const [name, size, maskable] of files) {
  writeFileSync(
    join(iconsDir, name),
    createPng(size, size, (ctx) => drawMark(ctx, maskable)),
  );
}

writeFileSync(
  join(root, "public", "apple-touch-icon.png"),
  createPng(180, 180, (ctx) => drawMark(ctx, false)),
);

console.log("Wrote PWA icons to public/icons and public/apple-touch-icon.png");
