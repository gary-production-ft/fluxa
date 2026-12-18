#!/usr/bin/env node
/**
 * Pure-Node GIF89a animated banner generator for README.md
 * Generates packages/brand/generated/fluxa-banner.gif (900x200, 16 frames).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const W = 720;
const H = 180;

// 16-color Fluxa palette
const PALETTE = [
  [8, 11, 22],     // 0: #080B16 bgMain
  [17, 23, 42],    // 1: #11172A bgSecondary
  [30, 41, 59],    // 2: #1E293B track
  [139, 92, 246],  // 3: #8B5CF6 violet
  [109, 40, 217],  // 4: #6D28D9 deep violet
  [34, 211, 238],  // 5: #22D3EE cyan
  [52, 211, 153],  // 6: #34D399 emerald
  [251, 191, 36],  // 7: #FBBF24 gold
  [248, 250, 252], // 8: #F8FAFC white
  [148, 163, 184], // 9: #94A3B8 muted
  [30, 27, 75],    // 10: #1E1B4B indigo glow
  [56, 35, 110],   // 11: mid violet
  [18, 65, 92],    // 12: mid cyan
  [20, 30, 58],    // 13: card border
  [251, 113, 133], // 14: #FB7185 rose
  [11, 16, 32],    // 15: #0B1020 code
];

// Minimal bitmap 5x7 font for crisp "FLUXA" + "LEARN. CODE. COMPETE."
const FONT = {
  F: ["11111", "10000", "11110", "10000", "10000", "10000", "10000"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  M: ["10001", "11011", "10101", "10001", "10001", "10001", "10001"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00000", "00100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function drawText(buf, text, startX, startY, scale, colorIdx) {
  let cursor = startX;
  for (const ch of text) {
    const glyph = FONT[ch] || FONT[" "];
    for (let gy = 0; gy < 7; gy++) {
      for (let gx = 0; gx < 5; gx++) {
        if (glyph[gy][gx] === "1") {
          for (let sy = 0; sy < scale; sy++) {
            for (let sx = 0; sx < scale; sx++) {
              const px = cursor + gx * scale + sx;
              const py = startY + gy * scale + sy;
              if (px >= 0 && px < W && py >= 0 && py < H) {
                buf[py * W + px] = colorIdx;
              }
            }
          }
        }
      }
    }
    cursor += 6 * scale;
  }
}

function fillCircle(buf, cx, cy, r, colorIdx) {
  const r2 = r * r;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    if (y < 0 || y >= H) continue;
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if (x < 0 || x >= W) continue;
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) {
        buf[y * W + x] = colorIdx;
      }
    }
  }
}

function renderFrame(frameIdx, totalFrames) {
  const buf = new Uint8Array(W * H);
  const t = (frameIdx / totalFrames) * Math.PI * 2;

  // Background gradient
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const distGlow = Math.hypot(x - 620, y - 40);
      buf[y * W + x] = distGlow < 90 + Math.sin(t) * 12 ? 10 : 0;
    }
  }

  // Animated floating particles
  fillCircle(buf, 520, 40 + Math.sin(t) * 8, 3, 5);
  fillCircle(buf, 670, 130 + Math.cos(t) * 9, 3, 7);
  fillCircle(buf, 460, 145 + Math.sin(t + 1) * 7, 2.5, 3);

  // Fluxa Hexagon Badge on left
  const bobY = Math.round(Math.sin(t) * 4);
  const lcx = 86;
  const lcy = 90 + bobY;
  for (let y = lcy - 54; y <= lcy + 54; y++) {
    if (y < 0 || y >= H) continue;
    for (let x = lcx - 54; x <= lcx + 54; x++) {
      if (x < 0 || x >= W) continue;
      const nx = (x - lcx) / 48;
      const ny = (y - lcy) / 48;
      const ax = Math.abs(nx);
      const ay = Math.abs(ny);
      const inHex = ax < 0.92 && ax * 0.58 + ay * 0.92 < 1.05;
      const inInner = ax < 0.78 && ax * 0.58 + ay * 0.92 < 0.90;
      const stem = nx > -0.32 && nx < -0.10 && ny > -0.46 && ny < 0.46;
      const topBar = nx >= -0.32 && nx < 0.34 && ny > -0.46 && ny < -0.24;
      const midBar = nx >= -0.15 && nx < 0.25 && ny > -0.08 && ny < 0.12;
      if (stem || topBar || midBar) buf[y * W + x] = 8;
      else if (inHex && !inInner) buf[y * W + x] = nx + ny < 0 ? 3 : 5;
      else if (inInner) buf[y * W + x] = 1;
    }
  }
  fillCircle(buf, lcx + 22, lcy - 18, 4 + Math.sin(t) * 1.2, 7);

  // Brand Title & Tagline
  drawText(buf, "FLUXA", 164, 42, 6, 8);
  drawText(buf, "LEARN. CODE. COMPETE.", 166, 98, 2, 5);

  // Animated XP Progress Bar
  const barX = 166;
  const barY = 128;
  const barW = 340;
  const barH = 14;
  const fillW = Math.round(130 + ((Math.sin(t) + 1) / 2) * 190);
  for (let y = barY; y < barY + barH; y++) {
    for (let x = barX; x < barX + barW; x++) {
      buf[y * W + x] = x < barX + fillW ? (x < barX + fillW * 0.55 ? 3 : 5) : 2;
    }
  }

  // Bobbing Flux Mascot on right
  const mcx = 626;
  const mcy = 96 + Math.round(Math.cos(t) * 5);
  fillCircle(buf, mcx, mcy, 38, 11);
  fillCircle(buf, mcx, mcy, 28, 3);
  fillCircle(buf, mcx, mcy - 32, 6, 7);
  fillCircle(buf, mcx - 9, mcy - 2, 3.5, 0);
  fillCircle(buf, mcx + 9, mcy - 2, 3.5, 0);

  return buf;
}

// LZW Encoder for GIF89a (4-bit palette = minCodeSize 4)
function encodeLzw(indices) {
  const minCodeSize = 4;
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  let dict = new Map();

  const bytes = [];
  let bitBuf = 0;
  let bitCount = 0;

  function emit(code) {
    bitBuf |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCount -= 8;
    }
  }

  function resetDict() {
    dict = new Map();
    for (let i = 0; i < clearCode; i++) dict.set(String(i), i);
    nextCode = eoiCode + 1;
    codeSize = minCodeSize + 1;
  }

  resetDict();
  emit(clearCode);
  let prefix = String(indices[0]);

  for (let i = 1; i < indices.length; i++) {
    const k = String(indices[i]);
    const combined = `${prefix},${k}`;
    if (dict.has(combined)) {
      prefix = combined;
    } else {
      emit(dict.get(prefix));
      if (nextCode < 4096) {
        dict.set(combined, nextCode++);
        if (nextCode > (1 << codeSize) && codeSize < 12) codeSize++;
      } else {
        emit(clearCode);
        resetDict();
      }
      prefix = k;
    }
  }
  emit(dict.get(prefix));
  emit(eoiCode);
  if (bitCount > 0) bytes.push(bitBuf & 0xff);

  // Split into <=255 byte sub-blocks
  const out = [minCodeSize];
  for (let i = 0; i < bytes.length; i += 255) {
    const slice = bytes.slice(i, i + 255);
    out.push(slice.length, ...slice);
  }
  out.push(0);
  return Buffer.from(out);
}

const chunks = [];
// Header
chunks.push(Buffer.from("GIF89a"));
const lsd = Buffer.alloc(7);
lsd.writeUInt16LE(W, 0);
lsd.writeUInt16LE(H, 2);
lsd[4] = 0x80 | 0x30 | 0x03; // Global Color Table, 16 colors (2^(3+1))
lsd[5] = 0;
lsd[6] = 0;
chunks.push(lsd);

// Global Color Table (16 * 3 bytes)
const gct = Buffer.alloc(16 * 3);
for (let i = 0; i < 16; i++) {
  gct[i * 3] = PALETTE[i][0];
  gct[i * 3 + 1] = PALETTE[i][1];
  gct[i * 3 + 2] = PALETTE[i][2];
}
chunks.push(gct);

// Netscape 2.0 Loop Extension (infinite loop)
chunks.push(
  Buffer.from([
    0x21, 0xff, 0x0b,
    0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
    0x03, 0x01, 0x00, 0x00, 0x00,
  ])
);

const FRAMES = 16;
for (let f = 0; f < FRAMES; f++) {
  // Graphic Control Extension (delay 9 = 90ms)
  chunks.push(Buffer.from([0x21, 0xf9, 0x04, 0x00, 9, 0, 0, 0]));
  const imgDesc = Buffer.alloc(10);
  imgDesc[0] = 0x2c;
  imgDesc.writeUInt16LE(0, 1);
  imgDesc.writeUInt16LE(0, 3);
  imgDesc.writeUInt16LE(W, 5);
  imgDesc.writeUInt16LE(H, 7);
  imgDesc[9] = 0;
  chunks.push(imgDesc);
  chunks.push(encodeLzw(renderFrame(f, FRAMES)));
}

chunks.push(Buffer.from([0x3b]));

const outPath = path.join(root, "packages", "brand", "generated", "fluxa-banner.gif");
fs.writeFileSync(outPath, Buffer.concat(chunks));
console.log(`Generated animated GIF banner: ${outPath}`);
