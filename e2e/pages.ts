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

export function builtPages(): string[] {
  if (!existsSync(DIST)) {
    throw new Error('dist/ not found: run npm run build before the accessibility test');
  }
  const pages = htmlFiles(DIST).map(toUrl).sort();
  if (pages.length === 0) {
    throw new Error('No .html files found under dist/');
  }
  return pages;
}
