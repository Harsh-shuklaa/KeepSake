/**
 * Downloads external Google Stitch (lh3.googleusercontent.com) image URLs referenced
 * in frontend/src/lib/stitchBirthdayPhotos.js & stitchOccasionImages.js into
 * frontend/public/images/stitch-local/ and prints the replacement mapping.
 *
 * Run locally with internet access:
 *   node frontend/scripts/selfHostStitchImages.mjs
 *
 * Options:
 *   --apply   Also rewrite URLs in the source files after verified download.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'images', 'stitch-local');
const targetFiles = [
  path.join(rootDir, 'src', 'lib', 'stitchBirthdayPhotos.js'),
  path.join(rootDir, 'src', 'lib', 'stitchOccasionImages.js'),
];
const applyChanges = process.argv.includes('--apply');
const urlRegex = /https:\/\/lh3\.googleusercontent\.com\/[^\s'"`]+/g;

const isValidImageHeader = (buf) => {
  if (!buf || buf.length < 12) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return false;
};

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const urlMap = new Map();
  let index = 0;

  for (const file of targetFiles) {
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(urlRegex) || [];
    for (const url of matches) {
      if (!urlMap.has(url)) {
        index += 1;
        urlMap.set(url, { id: `stitch-${String(index).padStart(3, '0')}`, localPath: null });
      }
    }
  }

  console.log(`Found ${urlMap.size} unique external Stitch URLs.`);
  let downloaded = 0;
  let failed = 0;

  for (const [url, meta] of urlMap.entries()) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const ext = isValidImageHeader(buf);
      if (!ext) throw new Error('Response is not a valid JPG/PNG/WebP image');
      const fileName = `${meta.id}.${ext}`;
      fs.writeFileSync(path.join(outDir, fileName), buf);
      meta.localPath = `/images/stitch-local/${fileName}`;
      downloaded += 1;
    } catch (err) {
      failed += 1;
      console.error(`FAIL ${meta.id}: ${err.message}`);
    }
  }

  console.log(`Downloaded: ${downloaded} | Failed: ${failed}`);

  if (applyChanges && downloaded > 0) {
    for (const file of targetFiles) {
      let content = fs.readFileSync(file, 'utf8');
      for (const [url, meta] of urlMap.entries()) {
        if (meta.localPath) {
          content = content.replaceAll(url, meta.localPath);
        }
      }
      fs.writeFileSync(file, content, 'utf8');
    }
    console.log('Rewrote verified URLs in source files.');
  } else if (!applyChanges) {
    console.log('Dry run complete. Re-run with --apply to rewrite source files.');
  }
}

main();
