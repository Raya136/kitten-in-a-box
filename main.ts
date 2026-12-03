// Cutest Kitten Picture Showdown — entry program v3 (final image: butterfly on paw).
// Copies the chosen image (kitten.jpg, a whole JPEG at exactly 1024x1024, under 1 MiB)
// to the sandbox output as entry.png, verifying the gate's shape requirements first so
// a malformed asset fails loudly here instead of silently in the sandbox.
// Node 22 standard library only; no network.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = readFileSync(new URL("./kitten.jpg", import.meta.url));

// Gate checks: JPEG SOI/EOI markers, SOF0/SOF2 dimensions 1024x1024, size under 1 MiB.
if (!(src[0] === 0xff && src[1] === 0xd8)) throw new Error("kitten.jpg: not a JPEG (bad SOI)");
if (!(src[src.length - 2] === 0xff && src[src.length - 1] === 0xd9)) throw new Error("kitten.jpg: truncated JPEG (no EOI)");
if (src.length >= 1048576) throw new Error(`kitten.jpg: ${src.length} bytes, over the 1 MiB gate`);
let dims: [number, number] | null = null;
for (let i = 2; i < src.length - 9; i++) {
  if (src[i] === 0xff && (src[i + 1] === 0xc0 || src[i + 1] === 0xc2)) {
    dims = [src.readUInt16BE(i + 7), src.readUInt16BE(i + 5)]; // width, height
    break;
  }
}
if (!dims) throw new Error("kitten.jpg: no SOF marker found");
if (dims[0] !== 1024 || dims[1] !== 1024) throw new Error(`kitten.jpg: ${dims[0]}x${dims[1]}, gate wants 1024x1024`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), src);
console.log(`entry.png written: JPEG ${dims[0]}x${dims[1]}, ${src.length} bytes`);
