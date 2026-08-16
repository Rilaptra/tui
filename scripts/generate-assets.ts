/**
 * Generates the placeholder PNG images used by the notification examples.
 *
 * Writes solid-color PNGs (plus a simple diagonal gradient hero) into
 * `examples/assets/` using a minimal PNG encoder built on `node:zlib` —
 * no image libraries required. Run with `bun run assets`.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { deflateSync } from "node:zlib";

/** CRC-32 lookup table (IEEE 802.3 polynomial). */
const crcTable: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

/** Computes the CRC-32 checksum of a buffer. */
function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Encodes raw RGB pixels into a PNG file buffer.
 *
 * @param width - Image width in pixels.
 * @param height - Image height in pixels.
 * @param pixel - Callback returning `[r, g, b]` for each pixel.
 */
function encodePng(
  width: number,
  height: number,
  pixel: (x: number, y: number) => [number, number, number],
): Buffer {
  // Raw scanlines: 1 filter byte (0 = None) + width * 3 bytes per row.
  const raw = Buffer.alloc(height * (1 + width * 3));
  let offset = 0;
  for (let y = 0; y < height; y++) {
    raw[offset++] = 0;
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y);
      raw[offset++] = r;
      raw[offset++] = g;
      raw[offset++] = b;
    }
  }

  const signature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: truecolor RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const idat = deflateSync(raw, { level: 9 });

  const chunk = (type: string, data: Buffer): Buffer => {
    const typeBuf = Buffer.from(type, "ascii");
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crc]);
  };

  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const outDir = join(import.meta.dir, "..", "examples", "assets");
mkdirSync(outDir, { recursive: true });

// Square app logo — cyan with a white border, used as appLogoOverride.
writeFileSync(
  join(outDir, "logo.png"),
  encodePng(96, 96, (x, y) => {
    const border = x < 6 || y < 6 || x >= 90 || y >= 90;
    if (border) return [255, 255, 255];
    if (x >= 28 && x < 68 && y >= 28 && y < 68) return [255, 255, 255];
    return [22, 163, 190];
  }),
);

// Wide hero banner — orange-to-yellow gradient, used as the hero image.
writeFileSync(
  join(outDir, "hero.png"),
  encodePng(364, 180, (x) => {
    const t = x / 363;
    const r = Math.round(255 + (255 - 255) * t);
    const g = Math.round(82 + (217 - 82) * t);
    const b = Math.round(13 + (0 - 13) * t);
    return [r, g, b];
  }),
);

// Small inline image — green square.
writeFileSync(
  join(outDir, "inline.png"),
  encodePng(64, 64, () => [34, 197, 94]),
);

console.log(`Assets written to ${dirname(outDir)}${import.meta.dir ? "" : ""}`);
console.log(`  ${join(outDir, "logo.png")}`);
console.log(`  ${join(outDir, "hero.png")}`);
console.log(`  ${join(outDir, "inline.png")}`);
