// Generates optimised logo and PWA icon files from the Figma logo export.
// Run with: npm run icons
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const src = 'src/assets/figma/agrijoin-logo.png';
mkdirSync('public', { recursive: true });

// The logo is displayed at up to 247 CSS px; 500 px covers 2x screens.
await sharp(src).resize(500, 500).webp({ quality: 78 }).toFile('src/assets/agrijoin-logo.webp');
await sharp(src).resize(240, 240).webp({ quality: 78 }).toFile('src/assets/agrijoin-logo-sm.webp');

const white = { r: 255, g: 255, b: 255, alpha: 1 };
await sharp(src).resize(192, 192).flatten({ background: white }).png({ palette: true, quality: 85, compressionLevel: 9 }).toFile('public/pwa-192.png');
await sharp(src).resize(512, 512).flatten({ background: white }).png({ palette: true, quality: 85, compressionLevel: 9 }).toFile('public/pwa-512.png');
await sharp(src).resize(180, 180).flatten({ background: white }).png({ palette: true, quality: 85, compressionLevel: 9 }).toFile('public/apple-touch-icon.png');
await sharp(src).resize(48, 48).png({ palette: true, quality: 85, compressionLevel: 9 }).toFile('public/favicon.png');
// Maskable icons need a safe zone: keep the artwork inside the central 80%.
await sharp(src)
  .resize(410, 410)
  .extend({ top: 51, bottom: 51, left: 51, right: 51, background: white })
  .flatten({ background: white })
  .png({ palette: true, quality: 85, compressionLevel: 9 })
  .toFile('public/pwa-512-maskable.png');

console.log('Icons written.');
