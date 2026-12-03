// Cutest Kitten Picture Showdown — entry program (final image: butterfly on paw).
//
// The gate wants exactly one whole PNG or JPEG at /output/entry.png, precisely
// 1024x1024 and under 1 MiB. This program copies the chosen image (kitten.jpg)
// to that path, but first verifies the JPEG's own markers so a malformed asset
// fails loudly here with a clear reason instead of silently in the sandbox.
// Node 22 standard library only; no network access.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const GATE_WIDTH = 1024;
const GATE_HEIGHT = 1024;
const GATE_MAX_BYTES = 1048576; // 1 MiB

/** Read width/height from the JPEG's Start-Of-Frame segment (SOF0 or SOF2). */
function readJpegDimensions(buf: Buffer): { width: number; height: number } {
  for (let i = 2; i < buf.length - 9; i++) {
    if (buf[i] !== 0xff) continue;
    const marker = buf[i + 1];
    if (marker !== 0xc0 && marker !== 0xc2) continue;
    // SOF segment layout after the marker: length(2), precision(1),
    // height(2), width(2) — all big-endian.
    const height = buf.readUInt16BE(i + 5);
    const width = buf.readUInt16BE(i + 7);
    return { width, height };
  }
  throw new Error("kitten.jpg: no SOF0/SOF2 marker found — not a decodable JPEG");
}

/** Verify the asset satisfies every gate requirement; throw with the reason. */
function assertGateShape(buf: Buffer): { width: number; height: number } {
  if (buf.length < 4) throw new Error(`kitten.jpg: only ${buf.length} bytes — far too small to be an image`);
  if (!(buf[0] === 0xff && buf[1] === 0xd8)) throw new Error("kitten.jpg: missing JPEG SOI marker (FF D8)");
  if (!(buf[buf.length - 2] === 0xff && buf[buf.length - 1] === 0xd9))
    throw new Error("kitten.jpg: missing JPEG EOI marker (FF D9) — file looks truncated");
  if (buf.length >= GATE_MAX_BYTES)
    throw new Error(`kitten.jpg: ${buf.length} bytes, at or over the 1 MiB gate (${GATE_MAX_BYTES})`);
  const dims = readJpegDimensions(buf);
  if (dims.width !== GATE_WIDTH || dims.height !== GATE_HEIGHT)
    throw new Error(`kitten.jpg: ${dims.width}x${dims.height}, gate wants exactly ${GATE_WIDTH}x${GATE_HEIGHT}`);
  return dims;
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const image = readFileSync(new URL("./kitten.jpg", import.meta.url));
const dims = assertGateShape(image);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), image);
console.log(`entry.png written: JPEG ${dims.width}x${dims.height}, ${image.length} bytes (gate: < ${GATE_MAX_BYTES})`);
