import sharp from "sharp";

const size = 1152;
const diameter = Math.round((size * 192) / 288);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
  <circle cx="${size / 2}" cy="${size / 2}" r="${diameter / 2 - 3}" fill="none" stroke="#e10600" stroke-width="6"/>
</svg>`;

await sharp("android/app/src/main/res/drawable-xxxhdpi/splash_icon.png")
  .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
  .png()
  .toFile("branding/splash-mask-preview.png");

console.log({ diameter });
