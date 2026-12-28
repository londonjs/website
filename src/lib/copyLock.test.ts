import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Copy lock (docs/content-style.md, section 11). Every visitor-facing string in
// the templates, blog posts and event files is kept in one snapshot. Any change
// to approved wording turns this test red until the snapshot is updated on
// purpose with `npx vitest run src/lib/copyLock.test.ts -u`, and the snapshot
// diff in the pull request shows each old and new string.

function visibleText(source: string): string {
  let text = source.replace(/^---[\s\S]*?\n---\n/, '');
  text = text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ');
  text = text.replace(/<!--[\s\S]*?-->/g, ' ');
  let previous = '';
  while (previous !== text) {
    previous = text;
    // An expression with no markup in it renders data, not copy: drop it.
    text = text.replace(/\{[^\x7b\x7d<]*\}/g, ' ');
  }
  // An expression that renders markup keeps that markup's text: drop only the
  // code around it, such as `{cond ? (`, `) : (`, `{list.map((x) => (` and `)}`.
  text = text
    .replace(/\{[^\x7b\x7d<]*?(?=<)/g, ' ')
    .replace(/>[^<\x7b\x7d]*?\)\s*:[^<\x7b\x7d]*?\(\s*(?=<)/g, '>')
    .replace(/>\s*\)*\s*\}/g, '>');
  return text.replace(/<[^>]*>/g, '\n');
}

// Quoted prose in a template's frontmatter and expressions: titles,
// descriptions and labels written as string literals.
function proseLiterals(source: string): string[] {
  return [...source.matchAll(/(['"`])((?:(?!\1)[^\\\n]){12,})\1/g)]
    .map((m) => m[2].trim())
    .filter((s) => /^[A-Z][^<>{}=]*[a-z][^<>{}=]*$/.test(s) && /\s/.test(s));
}

const list = (dir: string, pattern: RegExp) =>
  fs
    .readdirSync(path.resolve(dir), { recursive: true })
    .map(String)
    .filter((f) => pattern.test(f))
    .map((f) => path.join(dir, f).split(path.sep).join('/'))
    .sort();

const read = (f: string) => fs.readFileSync(path.resolve(f), 'utf8');
const lines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => /[A-Za-z]{2}/.test(line));

describe('copy lock', () => {
  it('matches the approved copy', async () => {
    const out: string[] = [];
    const templates = ['src/pages', 'src/components', 'src/layouts'].flatMap((d) =>
      list(d, /\.astro$/)
    );
    for (const file of templates) {
      const source = read(file);
      out.push(`## ${file}`, ...lines(visibleText(source)), ...proseLiterals(source));
    }
    for (const file of list('src/content/blog', /\.md$/)) {
      out.push(`## ${file}`, ...lines(read(file)));
    }
    for (const file of list('src/content/meetups', /\.json$/)) {
      const data = JSON.parse(read(file));
      out.push(
        `## ${file}`,
        data.title,
        data.description.markdown,
        ...lines(data.refreshments.description),
        ...data.thingsToNote.items
      );
    }
    await expect(out.join('\n') + '\n').toMatchFileSnapshot('./__snapshots__/copy.lock.txt');
  });
});
