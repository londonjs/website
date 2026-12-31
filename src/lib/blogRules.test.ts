import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Article and recap rules (docs/content-style.md, section 12; owner ruling
// 30 Dec 2026 after an independent content and design review of the blog).
// Each rule here is one an agent can break without noticing, so the build
// checks it instead of a reviewer.

const blogDir = 'src/content/blog';
const publicDir = 'public';

interface Post {
  file: string;
  slug: string;
  front: string;
  body: string;
  draft: boolean;
  date: string;
  type: string;
  author: string;
}

function field(front: string, name: string): string {
  const m = front.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'));
  return m ? m[1].trim().replace(/^'(.*)'$/, '$1') : '';
}

const posts: Post[] = fs
  .readdirSync(blogDir)
  .filter((f) => f.endsWith('.md'))
  .map((file) => {
    const raw = fs.readFileSync(path.join(blogDir, file), 'utf8');
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const front = m ? m[1] : '';
    const body = m ? m[2] : raw;
    const author = (front.match(/^author:\n\s+name:\s*(.+)$/m) ?? [])[1]?.trim() ?? '';
    return {
      file,
      slug: file.replace(/\.md$/, ''),
      front,
      body,
      draft: field(front, 'draft') === 'true',
      date: field(front, 'date'),
      type: field(front, 'type'),
      author,
    };
  });

const published = posts.filter((p) => !p.draft);
const longForm = published.filter((p) => p.type === 'article' || p.type === 'recap');

describe('blog posts', () => {
  it('finds the posts', () => {
    expect(posts.length).toBeGreaterThan(0);
  });

  it('never name the author in the third person in a bylined post (write "I")', () => {
    for (const post of longForm) {
      const first = post.author.split(' ')[0];
      expect(post.body.includes(post.author), `${post.file} names ${post.author}`).toBe(false);
      const firstName = new RegExp(`\\b${first} [a-z]`);
      expect(firstName.test(post.body), `${post.file} calls the author ${first}`).toBe(false);
    }
  });

  it('carry no placeholder left for the author to fill in', () => {
    for (const post of posts) {
      expect(post.body, post.file).not.toMatch(/\[(ask|todo|tbc|tbd)\b/i);
    }
  });

  it('give every article and recap a visual lead: a cover, chosen photos or an event', () => {
    for (const post of longForm) {
      const visual = /^(cover|photos|event):/m.test(post.front);
      expect(visual, `${post.file} has no cover, photos or event`).toBe(true);
    }
  });

  it('publish at most three posts on one date, so they do not bury each other', () => {
    const byDate = new Map<string, string[]>();
    for (const post of published) {
      byDate.set(post.date, [...(byDate.get(post.date) ?? []), post.file]);
    }
    for (const [date, files] of byDate) {
      expect(files.length, `${date}: ${files.join(', ')}`).toBeLessThanOrEqual(3);
    }
  });

  it('end each post with its own closing line, not one shared with another post', () => {
    const last = published.map((p) => p.body.trim().split('\n').filter(Boolean).at(-1) ?? '');
    expect(new Set(last).size, last.join('\n')).toBe(last.length);
  });

  it('never link a published post to a draft or to a post that does not exist', () => {
    const live = new Set(published.map((p) => p.slug));
    for (const post of published) {
      for (const m of post.body.matchAll(/\]\(\/blog\/([a-z0-9-]+)\/\)/g)) {
        expect(live.has(m[1]), `${post.file} links /blog/${m[1]}/`).toBe(true);
      }
    }
  });

  it('link only to images that exist, with alt text that states the finding, and a caption', () => {
    for (const post of posts) {
      const lines = post.body.split('\n');
      lines.forEach((line, i) => {
        const img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
        if (!img) return;
        const [, alt, src] = img;
        expect(src.startsWith(`/blog/${post.slug}/`), `${post.file}: ${src}`).toBe(true);
        expect(fs.existsSync(path.join(publicDir, src)), `${post.file}: missing ${src}`).toBe(true);
        expect(alt.length, `${post.file}: alt for ${src} is too short`).toBeGreaterThanOrEqual(60);
        const caption = lines.slice(i + 1).find((l) => l.trim() !== '') ?? '';
        expect(caption, `${post.file}: ${src} needs an italic caption line`).toMatch(/^_.+_$/);
      });
    }
  });

  it('point cover and social images at files that exist', () => {
    for (const post of posts) {
      const cover = (post.front.match(/^\s+src:\s*(\/blog\/\S+)$/m) ?? [])[1];
      const social = field(post.front, 'social');
      for (const src of [cover, social].filter(Boolean) as string[]) {
        expect(fs.existsSync(path.join(publicDir, src)), `${post.file}: missing ${src}`).toBe(true);
      }
    }
  });
});

describe('blog graphics in public/blog', () => {
  const files = fs.existsSync(path.join(publicDir, 'blog'))
    ? fs
        .readdirSync(path.join(publicDir, 'blog'), { recursive: true })
        .map(String)
        .filter((f) => f.endsWith('.svg'))
    : [];

  it('are safe, self-contained SVGs: a title, a viewBox, no script, no live text, nothing external', () => {
    for (const file of files) {
      const svg = fs.readFileSync(path.join(publicDir, 'blog', file), 'utf8');
      expect(svg, file).toMatch(/<title>[^<]{20,}<\/title>/);
      expect(svg, file).toMatch(/viewBox="0 0 \d+ \d+"/);
      expect(svg, file).not.toMatch(/<(script|foreignObject|text|image|style)\b/i);
      expect(svg, file).not.toMatch(/\son[a-z]+=/i);
      expect(svg, file).not.toMatch(/href="(?!#)/);
    }
  });

  it('stay small enough for a phone (under 60 kB each)', () => {
    for (const file of files) {
      const size = fs.statSync(path.join(publicDir, 'blog', file)).size;
      expect(size, file).toBeLessThan(60_000);
    }
  });

  it('never put yellow marks on the cream card: every graphic sits on an ink plate', () => {
    for (const file of files) {
      const svg = fs.readFileSync(path.join(publicDir, 'blog', file), 'utf8');
      const marks = svg.replace(/<title>[\s\S]*?<\/title>|<defs>[\s\S]*?<\/defs>/g, '');
      const firstMark = marks.match(/<(rect|path|circle|g|use)\b[^>]*>/)?.[0] ?? '';
      expect(firstMark, `${file} must start with an ink plate`).toMatch(
        /^<rect [^>]*fill="#161514"/
      );
    }
  });
});

describe('social cards', () => {
  it('are 1200 by 630 PNG files, the size LinkedIn and Bluesky expect', () => {
    for (const post of posts) {
      const social = field(post.front, 'social');
      if (!social) continue;
      const png = fs.readFileSync(path.join(publicDir, social));
      expect(png.subarray(1, 4).toString(), social).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], social).toEqual([1200, 630]);
    }
  });
});
