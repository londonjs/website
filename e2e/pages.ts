import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = join(process.cwd(), 'dist');

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

function toUrl(file: string): string {
  const rel = relative(DIST, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const PHOTO_PAGE = /^\/gallery\/photo\/[^/]+\/$/;

/** One template serves every photo page, so the specs cover the first, a middle one and the last. */
function samplePhotoPages(pages: string[]): string[] {
  const photos = pages.filter((url) => PHOTO_PAGE.test(url));
  const keep = new Set([photos[0], photos[Math.floor(photos.length / 2)], photos.at(-1)]);
  return pages.filter((url) => !PHOTO_PAGE.test(url) || keep.has(url));
}

export function builtPages(): string[] {
  if (!existsSync(DIST)) {
    throw new Error('dist/ not found: run npm run build before the accessibility test');
  }
  const pages = samplePhotoPages(htmlFiles(DIST).map(toUrl).sort());
  if (pages.length === 0) {
    throw new Error('No .html files found under dist/');
  }
  return pages;
}
