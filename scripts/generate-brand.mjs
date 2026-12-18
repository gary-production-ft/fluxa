#!/usr/bin/env node
/**
 * Generates all Fluxa brand assets (SVGs, raster PNGs, Android/iOS/Web icons,
 * social share 1200x630, README banner, and procedural CC0 WAV sound effects)
 * directly from /packages/brand/brand.json with zero external tools.
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const brand = JSON.parse(
  fs.readFileSync(path.join(root, "packages", "brand", "brand.json"), "utf8")
);

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

// ============================================================================
// 1. Minimal Pure-Node PNG Encoder (RGBA or RGB without alpha for iOS 1024)
// ============================================================================
const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c;
}
function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) {
    c = (c >>> 8) ^ crcTable[(c ^ buf[i]) & 0xff];
  }
  return (c ^ -1) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crc]);
}

function encodePng(width, height, pixelFn, hasAlpha = true) {
  const channels = hasAlpha ? 4 : 3;
  const raw = Buffer.alloc(height * (1 + width * channels));
  for (let y = 0; y < height; y++) {
    const row = y * (1 + width * channels);
    raw[row] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = pixelFn(x, y, width, height);
      const idx = row + 1 + x * channels;
      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      if (hasAlpha) raw[idx + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = hasAlpha ? 6 : 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// Rounded-hexagon arena badge + upward spark "F" glyph
function fluxaPixel(x, y, w, h, { monochromeWhite = false, transparentBg = false } = {}) {
  const nx = (x / w) * 2 - 1;
  const ny = (y / h) * 2 - 1;
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);

  // Rounded hexagon SDF-like mask
  const inHex = ax < 0.72 && (ax * 0.58 + ay * 0.92) < 0.84;
  const inInnerHex = ax < 0.61 && (ax * 0.58 + ay * 0.92) < 0.73;

  // Bold "F" formed by an upward spark/chevron (distinct from Flutter/Dart)
  const stem = nx > -0.28 && nx < -0.10 && ny > -0.40 && ny < 0.40;
  const topBar = nx >= -0.28 && nx < 0.30 && ny > -0.40 && ny < -0.22;
  const midChevron = nx >= -0.15 && nx < 0.24 && Math.abs(ny + 0.04 + (nx - 0.05) * 0.45) < 0.095;
  const sparkDot = Math.hypot(nx - 0.24, ny + 0.32) < 0.09;
  const inF = stem || topBar || midChevron || sparkDot;

  if (monochromeWhite) {
    return inF ? [255, 255, 255, 255] : [0, 0, 0, 0];
  }

  // Gradient from Violet (#8B5CF6) to Cyan (#22D3EE)
  const t = Math.max(0, Math.min(1, (nx + ny + 1.4) / 2.8));
  const gr = Math.round(139 + (34 - 139) * t);
  const gg = Math.round(92 + (211 - 92) * t);
  const gb = Math.round(246 + (238 - 246) * t);

  if (inF) return [248, 250, 252, 255];
  if (inHex && !inInnerHex) return [gr, gg, gb, 255];
  if (inInnerHex) return [17, 23, 42, 255];
  return transparentBg ? [0, 0, 0, 0] : [8, 11, 22, 255];
}

// ============================================================================
// 2. Vector SVGs (master, monochrome, wordmark dark/light, banner)
// ============================================================================
const brandOut = path.join(root, "packages", "brand", "generated");
ensureDir(brandOut);

const masterSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <defs>
    <linearGradient id="fluxaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#8B5CF6"/>
      <stop offset="100%" stop-color="#22D3EE"/>
    </linearGradient>
  </defs>
  <rect width="120" height="120" rx="28" fill="#080B16"/>
  <path d="M60 12 L102 36 L102 84 L60 108 L18 84 L18 36 Z" fill="#11172A" stroke="url(#fluxaGrad)" stroke-width="7" stroke-linejoin="round"/>
  <path d="M44 36 H78 L72 47 H55 V57 H70 L64 68 H55 V86 H44 Z" fill="#F8FAFC"/>
  <circle cx="80" cy="40" r="5" fill="#FBBF24"/>
</svg>
`;
fs.writeFileSync(path.join(brandOut, "fluxa-logo.svg"), masterSvg, "utf8");

const monoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <path d="M60 12 L102 36 L102 84 L60 108 L18 84 L18 36 Z" fill="none" stroke="#F8FAFC" stroke-width="8" stroke-linejoin="round"/>
  <path d="M44 36 H78 L72 47 H55 V57 H70 L64 68 H55 V86 H44 Z" fill="#F8FAFC"/>
</svg>
`;
fs.writeFileSync(path.join(brandOut, "fluxa-logo-mono.svg"), monoSvg, "utf8");

for (const variant of ["dark", "light"]) {
  const bg = variant === "dark" ? "#080B16" : "#F8FAFC";
  const fg = variant === "dark" ? "#F8FAFC" : "#080B16";
  const sub = variant === "dark" ? "#22D3EE" : "#6D28D9";
  const wordmark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 100" width="420" height="100">
  <rect width="420" height="100" rx="16" fill="${bg}"/>
  <path d="M54 16 L86 34 L86 68 L54 86 L22 68 L22 34 Z" fill="#11172A" stroke="#8B5CF6" stroke-width="5" stroke-linejoin="round"/>
  <path d="M43 34 H68 L63 42 H51 V49 H62 L57 57 H51 V70 H43 Z" fill="#F8FAFC"/>
  <text x="108" y="54" font-family="Space Grotesk, Inter, sans-serif" font-size="36" font-weight="800" fill="${fg}">${brand.name}</text>
  <text x="108" y="76" font-family="Inter, sans-serif" font-size="14" font-weight="600" fill="${sub}">${brand.tagline}</text>
</svg>
`;
  fs.writeFileSync(path.join(brandOut, `fluxa-wordmark-${variant}.svg`), wordmark, "utf8");
}

// Skip overwriting animated readme-banner.svg if already customized; regenerate other assets cleanly
if (!fs.existsSync(path.join(brandOut, "readme-banner.svg"))) {
  const readmeBanner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 300" width="1200" height="300">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#080B16"/>
      <stop offset="60%" stop-color="#11172A"/>
      <stop offset="100%" stop-color="#1E1B4B"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="300" rx="24" fill="url(#bgGrad)"/>
  <path d="M140 58 L216 102 L216 198 L140 242 L64 198 L64 102 Z" fill="#11172A" stroke="#22D3EE" stroke-width="8" stroke-linejoin="round"/>
  <path d="M116 104 H172 L162 122 H134 V140 H158 L148 158 H134 V194 H116 Z" fill="#F8FAFC"/>
  <circle cx="176" cy="108" r="7" fill="#FBBF24"/>
  <text x="260" y="142" font-family="Space Grotesk, sans-serif" font-size="68" font-weight="800" fill="#F8FAFC">${brand.name}</text>
  <text x="260" y="186" font-family="Inter, sans-serif" font-size="24" font-weight="600" fill="#22D3EE">${brand.tagline}  •  ${brand.storeSubtitle}</text>
</svg>
`;
  fs.writeFileSync(path.join(brandOut, "readme-banner.svg"), readmeBanner, "utf8");
}

// Social share 1200x630 PNG
fs.writeFileSync(
  path.join(brandOut, "social-share-1200x630.png"),
  encodePng(
    1200,
    630,
    (x, y, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      const s = 260;
      if (Math.abs(x - cx) < s / 2 && Math.abs(y - cy) < s / 2) {
        return fluxaPixel(x - (cx - s / 2), y - (cy - s / 2), s, s);
      }
      const grad = Math.round(11 + (x / w) * 18);
      return [8, grad, 26, 255];
    },
    false
  )
);

// ============================================================================
// 3. Raster Icons for Web, Android, iOS & Notification Glyph
// ============================================================================
// Next.js / Web favicons & manifest icons
const publicDir = path.join(root, "public");
ensureDir(publicDir);
fs.writeFileSync(
  path.join(publicDir, "favicon.png"),
  encodePng(32, 32, (x, y, w, h) => fluxaPixel(x, y, w, h))
);
fs.writeFileSync(
  path.join(publicDir, "icon-192.png"),
  encodePng(192, 192, (x, y, w, h) => fluxaPixel(x, y, w, h))
);
fs.writeFileSync(
  path.join(publicDir, "icon-512.png"),
  encodePng(512, 512, (x, y, w, h) => fluxaPixel(x, y, w, h))
);

// Flutter Web icons
const flutterWebIcons = path.join(root, "apps", "mobile", "web", "icons");
if (fs.existsSync(path.join(root, "apps", "mobile", "web"))) {
  ensureDir(flutterWebIcons);
  for (const sz of [192, 512]) {
    fs.writeFileSync(
      path.join(flutterWebIcons, `Icon-${sz}.png`),
      encodePng(sz, sz, (x, y, w, h) => fluxaPixel(x, y, w, h))
    );
    fs.writeFileSync(
      path.join(flutterWebIcons, `Icon-maskable-${sz}.png`),
      encodePng(sz, sz, (x, y, w, h) => fluxaPixel(x, y, w, h))
    );
  }
  fs.writeFileSync(
    path.join(root, "apps", "mobile", "web", "favicon.png"),
    encodePng(32, 32, (x, y, w, h) => fluxaPixel(x, y, w, h))
  );
}

// Android mipmaps + adaptive monochrome layer + notification white glyph
const androidRes = path.join(root, "apps", "mobile", "android", "app", "src", "main", "res");
if (fs.existsSync(androidRes)) {
  const densities = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
  };
  for (const [dir, sz] of Object.entries(densities)) {
    ensureDir(path.join(androidRes, dir));
    fs.writeFileSync(
      path.join(androidRes, dir, "ic_launcher.png"),
      encodePng(sz, sz, (x, y, w, h) => fluxaPixel(x, y, w, h))
    );
  }
  ensureDir(path.join(androidRes, "drawable"));
  ensureDir(path.join(androidRes, "mipmap-anydpi-v26"));

  fs.writeFileSync(
    path.join(androidRes, "drawable", "ic_stat_fluxa.png"),
    encodePng(96, 96, (x, y, w, h) =>
      fluxaPixel(x, y, w, h, { monochromeWhite: true })
    )
  );
  fs.writeFileSync(
    path.join(androidRes, "drawable", "ic_launcher_foreground.xml"),
    `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#11172A" android:strokeColor="#8B5CF6" android:strokeWidth="4"
          android:pathData="M54,22 L82,38 L82,70 L54,86 L26,70 L26,38 Z"/>
    <path android:fillColor="#F8FAFC"
          android:pathData="M43,38 H68 L63,46 H51 V52 H62 L57,60 H51 V72 H43 Z"/>
    <path android:fillColor="#FBBF24"
          android:pathData="M69,36 A4,4 0 1,1 68.9,36 Z"/>
</vector>
`,
    "utf8"
  );
  fs.writeFileSync(
    path.join(androidRes, "drawable", "ic_launcher_monochrome.xml"),
    `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#FFFFFF"
          android:pathData="M43,38 H68 L63,46 H51 V52 H62 L57,60 H51 V72 H43 Z"/>
</vector>
`,
    "utf8"
  );
  fs.writeFileSync(
    path.join(androidRes, "mipmap-anydpi-v26", "ic_launcher.xml"),
    `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background"/>
    <foreground android:drawable="@drawable/ic_launcher_foreground"/>
    <monochrome android:drawable="@drawable/ic_launcher_monochrome"/>
</adaptive-icon>
`,
    "utf8"
  );
}

// iOS AppIcon (1024x1024 NO alpha channel + key sizes)
const iosIconSet = path.join(
  root,
  "apps",
  "mobile",
  "ios",
  "Runner",
  "Assets.xcassets",
  "AppIcon.appiconset"
);
if (fs.existsSync(iosIconSet)) {
  const iosSizes = [
    ["Icon-App-1024x1024@1x.png", 1024],
    ["Icon-App-60x60@3x.png", 180],
    ["Icon-App-60x60@2x.png", 120],
    ["Icon-App-76x76@2x.png", 152],
    ["Icon-App-83.5x83.5@2x.png", 167],
  ];
  for (const [name, sz] of iosSizes) {
    fs.writeFileSync(
      path.join(iosIconSet, name),
      encodePng(sz, sz, (x, y, w, h) => fluxaPixel(x, y, w, h), false) // NO alpha for App Store
    );
  }
}

// ============================================================================
// 4. Procedural CC0 WAV Sound Synthesis (no external audio files)
// ============================================================================
const audioDir = path.join(root, "apps", "mobile", "assets", "audio");
ensureDir(audioDir);

function writeWav(filePath, notes, durationSec = 0.14) {
  const sampleRate = 22050;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const dataSize = totalSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const seg = Math.min(
      notes.length - 1,
      Math.floor((i / totalSamples) * notes.length)
    );
    const freq = notes[seg];
    const env = Math.sin((Math.PI * i) / totalSamples);
    const sample = Math.round(Math.sin(2 * Math.PI * freq * t) * env * 9000);
    buf.writeInt16LE(sample, 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
}

writeWav(path.join(audioDir, "tap.wav"), [520], 0.05);
writeWav(path.join(audioDir, "correct.wav"), [523.25, 659.25], 0.16);
writeWav(path.join(audioDir, "wrong.wav"), [240, 196], 0.18);
writeWav(path.join(audioDir, "combo.wav"), [587.33, 783.99, 987.77], 0.22);
writeWav(path.join(audioDir, "level_up.wav"), [523.25, 659.25, 783.99, 1046.5], 0.35);
writeWav(path.join(audioDir, "badge.wav"), [659.25, 880, 1174.66], 0.28);
writeWav(path.join(audioDir, "boss_hit.wav"), [180, 120], 0.12);
writeWav(path.join(audioDir, "victory.wav"), [523.25, 659.25, 783.99, 1046.5, 1318.5], 0.45);

console.log(`Generated Fluxa brand assets, icons, and 8 procedural WAV SFX.`);
