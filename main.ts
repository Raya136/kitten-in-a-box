// KITTEN IN A BOX — entri lomba make.fun "Cutest Kitten Picture Showdown" (Node 22, standard library only).
// Program ini menulis satu gambar anak kucing ke /output/entry.png: anak kucing oranye-putih mungil
// mengintip dari dalam kotak kardus kecil, satu kaki depan bertumpu di tepi kotak, mata besar
// berkilau menatap ke atas, bunga merah muda kecil terselip di telinga, cahaya keemasan sore hari
// dan latar bokeh lembut. Aset gambarnya (kitten.png, 1024x1024, di bawah 1 MiB) ikut di repo ini
// di samping file ini; program hanya menyalinnya ke folder output grader.
// Di luar container grader, MAKEFUN_OUTPUT_DIR menggantikan /output, contoh:
//   MAKEFUN_OUTPUT_DIR=/tmp/makefun-out-kitten node main.ts

import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
copyFileSync(join(here, 'kitten.png'), join(out, 'entry.png'));
