#!/usr/bin/env node
/**
 * Frame a UI screenshot with the site's standard Figma template:
 * - Background: #E0E0E0
 * - Standard width: 2280px (2160px inner screenshot + 60px padding on all sides)
 * - Inner corner radius: 16 | 32 | 48 (48px recommended for mobile screenshots)
 * - Drop shadow: #000000 at 15% opacity, X: 0, Y: 0, Blur: 20px
 *
 * Usage:
 *   node scripts/frame-screenshot.mjs <input> <output> [--radius 16|32|48] [--width 2160]
 */
import sharp from "sharp";
import path from "path";

const args = process.argv.slice(2);
const positional = [];
let radius = 32;
let innerWidth = 2160;
const pad = 60;

for (let i = 0; i < args.length; i++) {
  if (args[i] === "--radius" && args[i + 1]) {
    radius = Number(args[++i]);
  } else if (args[i] === "--width" && args[i + 1]) {
    innerWidth = Number(args[++i]);
  } else {
    positional.push(args[i]);
  }
}

const [inputPath, outputPath] = positional;
if (!inputPath || !outputPath) {
  console.error("Usage: node scripts/frame-screenshot.mjs <input> <output> [--radius 16|32|48]");
  process.exit(1);
}

if (![16, 32, 48].includes(radius)) {
  console.error(`Invalid --radius ${radius}. Allowed tiers: 16, 32, 48.`);
  process.exit(1);
}

const resized = await sharp(inputPath)
  .resize({ width: innerWidth, withoutEnlargement: false })
  .ensureAlpha()
  .toBuffer({ resolveWithObject: true });

const innerHeight = resized.info.height;
const canvasWidth = innerWidth + pad * 2;
const canvasHeight = innerHeight + pad * 2;

// Rounded-corner mask for the inner UI demo
const maskSvg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${innerHeight}">
    <rect x="0" y="0" width="${innerWidth}" height="${innerHeight}" rx="${radius}" ry="${radius}" fill="#FFFFFF"/>
  </svg>`
);

const roundedInner = await sharp(resized.data)
  .composite([{ input: maskSvg, blend: "dest-in" }])
  .png()
  .toBuffer();

// #E0E0E0 canvas + 15% black 20px-blur (stdDeviation=10) drop shadow matching the rounded rect
const bgAndShadowSvg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="${canvasHeight}" viewBox="0 0 ${canvasWidth} ${canvasHeight}">
    <defs>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="10"/>
      </filter>
    </defs>
    <rect width="${canvasWidth}" height="${canvasHeight}" fill="#E0E0E0"/>
    <rect x="${pad}" y="${pad}" width="${innerWidth}" height="${innerHeight}" rx="${radius}" ry="${radius}" fill="#000000" fill-opacity="0.15" filter="url(#shadow)"/>
  </svg>`
);

const outBuf = await sharp(bgAndShadowSvg)
  .composite([{ input: roundedInner, left: pad, top: pad }])
  .webp({ quality: 88 })
  .toBuffer();

await sharp(outBuf).toFile(outputPath);
console.log(
  `Saved ${path.basename(outputPath)}: ${canvasWidth}x${canvasHeight} (radius=${radius}px), ${(outBuf.length / 1024).toFixed(1)} KB`
);
