/* global process, console */
// Prepares photos for the gallery: applies the camera's rotation, resizes so the
// longest edge is at most 2,400 px, saves as JPEG and drops all metadata
// (including location). Writes a data file beside each photo for you to fill in.
//
// Usage: npm run photos:prepare -- <folder of JPEG or PNG photos> <set name>
// The set name becomes the folder under src/content/photos, for example 2026-11-slack.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const MAX_EDGE = 2400;
export const MAX_BYTES = 600 * 1024;
const INPUT = new Set(['.jpg', '.jpeg', '.png']);

export async function preparePhoto(input, outDir, name) {
  const ext = path.extname(input).toLowerCase();
  if (!INPUT.has(ext)) {
    throw new Error(
      `${path.basename(input)}: only JPEG or PNG can be prepared. Export HEIC photos as JPEG first.`
    );
  }
  const out = path.join(outDir, `${name}.jpg`);
  if (fs.existsSync(out)) {
    throw new Error(`${name}.jpg already exists. Use a new set name for each batch.`);
  }
  let quality = 80;
  for (;;) {
    await sharp(input)
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true })
      .toFile(out);
    if (fs.statSync(out).size <= MAX_BYTES || quality <= 50) break;
    quality -= 10;
  }
  if (fs.statSync(out).size > MAX_BYTES) {
    throw new Error(`${path.basename(input)}: still over 600 kB at quality 50.`);
  }
  const data = path.join(outDir, `${name}.json`);
  if (!fs.existsSync(data)) {
    const stub = { image: `./${name}.jpg`, alt: '', photographer: '', licence: 'CC-BY-4.0' };
    fs.writeFileSync(data, JSON.stringify(stub, null, 2) + '\n');
  }
  return out;
}

async function main() {
  const [from, setName] = process.argv.slice(2);
  if (!from || !setName || !/^[a-z0-9-]+$/.test(setName)) {
    console.error('Usage: npm run photos:prepare -- <folder> <set-name, lower case and hyphens>');
    process.exit(1);
  }
  const outDir = path.resolve('src/content/photos', setName);
  fs.mkdirSync(outDir, { recursive: true });
  const files = fs
    .readdirSync(from)
    .filter((f) => !f.startsWith('.'))
    .sort();
  let n = 0;
  for (const f of files) {
    n += 1;
    const out = await preparePhoto(
      path.join(from, f),
      outDir,
      `${setName}-${String(n).padStart(2, '0')}`
    );
    console.log(`${f} -> ${path.relative(process.cwd(), out)}`);
  }
  console.log(
    `Prepared ${n}. Now fill in alt, photographer and, if known, event in each .json file.`
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
