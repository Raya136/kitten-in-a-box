// KITTEN IN A BOX — entri lomba make.fun "Cutest Kitten Picture Showdown" (Node 22, standard library only).
// Program ini menulis satu gambar anak kucing ke /output/entry.png: anak kucing oranye-putih mungil
// mengintip dari dalam kotak kardus kecil, satu kaki depan bertumpu di tepi kotak, mata besar
// berkilau menatap ke atas, bunga merah muda kecil terselip di telinga, cahaya keemasan sore hari
// dan latar bokeh lembut. Aset gambarnya (kitten.png, 1024x1024, di bawah 1 MiB) ikut di repo ini
// di samping file ini; program hanya menyalinnya ke folder output grader.
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output, contoh:
//   MAKEFUN_OUTPUT_DIR=/tmp/makefun-out-kitten node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Gate grader: PNG/JPEG utuh, maks 1 MiB, tepat 1024x1024.
const MAX_BYTES = 1024 * 1024;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
// 8 byte pertama setiap file PNG selalu sama (signature PNG).
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const here = fileURLToPath(new URL('.', import.meta.url));
const source = join(here, 'kitten.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

function fail(message) {
  console.error(`kitten: ERROR — ${message}`);
  process.exit(1);
}

// 1. Pastikan aset gambar ada di samping file ini.
if (!existsSync(source)) {
  fail(`aset gambar tidak ditemukan: ${source} (kitten.png harus ikut di repo, di samping main.ts)`);
}

// 2. Periksa ukuran file terhadap batas gate 1 MiB.
const { size } = statSync(source);
if (size === 0) {
  fail(`aset gambar kosong (0 byte): ${source}`);
}
if (size > MAX_BYTES) {
  fail(`aset gambar terlalu besar: ${size} byte, batas gate ${MAX_BYTES} byte (1 MiB)`);
}

// 3. Periksa signature PNG dan dimensi dari chunk IHDR (width di byte 16, height di byte 20).
const head = readFileSync(source).subarray(0, 24);
if (head.length < 24 || !head.subarray(0, 8).equals(PNG_SIGNATURE)) {
  fail(`aset gambar bukan PNG yang valid (signature PNG tidak cocok): ${source}`);
}
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(`dimensi gambar ${width}x${height}, gate meminta tepat ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
}

// 4. Buat folder output bila belum ada, lalu salin gambar sebagai entry.png.
mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

console.log(
  `kitten: entry.png ditulis ke ${target} (${width}x${height}, ${size} byte, di bawah batas ${MAX_BYTES} byte)`
);
