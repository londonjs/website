import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildPhotoPages,
  formatDate,
  photoDescription,
  photoName,
  photoPath,
  photoTitle,
  type EventMeta,
  type PhotoMeta,
} from './photoPages';
import { PHOTOS_PER_PAGE } from './photos';

const photoRoot = path.resolve('src/content/photos');
const meetupRoot = path.resolve('src/content/meetups');
const blogRoot = path.resolve('src/content/blog');

const photoFiles = fs
  .readdirSync(photoRoot, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.json'))
  .sort();

const photoData = photoFiles.map((f) => {
  const data = JSON.parse(fs.readFileSync(path.join(photoRoot, f), 'utf8'));
  const meta: PhotoMeta = {
    id: f
      .split(path.sep)
      .join('/')
      .replace(/\.json$/, ''),
    event: data.event,
    cover: data.cover,
    taken: data.taken,
  };
  return { meta, alt: data.alt as string };
});
const photos = photoData.map((p) => p.meta);

const events: EventMeta[] = fs
  .readdirSync(meetupRoot)
  .filter((f) => f.endsWith('.json'))
  .map((f) => {
    const data = JSON.parse(fs.readFileSync(path.join(meetupRoot, f), 'utf8'));
    return { id: f.replace(/\.json$/, ''), title: data.title, date: data.date };
  });

const pages = buildPhotoPages(photos, events);
const byId = new Map(pages.map((p) => [p.id, p]));

describe('photo page names', () => {
  it('takes the name from the file base name', () => {
    expect(photoName('meetup-nov-26/meetup-nov-26-09')).toBe('meetup-nov-26-09');
    expect(photoPath('meetup-nov-26/meetup-nov-26-09')).toBe('/gallery/photo/meetup-nov-26-09/');
  });

  it('is unique across all photos', () => {
    expect(photos.length).toBeGreaterThan(0);
    const names = photos.map((p) => photoName(p.id));
    expect(new Set(names).size).toBe(names.length);
  });

  it('builds one page for each photo', () => {
    expect(pages).toHaveLength(photos.length);
    expect(new Set(pages.map((p) => p.path)).size).toBe(photos.length);
  });

  it('refuses two photos with one name', () => {
    expect(() => buildPhotoPages([{ id: 'a/x' }, { id: 'b/x' }], [])).toThrow(
      /share the page name/
    );
  });
});

describe('previous and next', () => {
  const events2: EventMeta[] = [
    { id: 'new', title: 'Newer', date: '2026-05-01' },
    { id: 'old', title: 'Older', date: '2025-01-10' },
  ];
  const sample: PhotoMeta[] = [
    { id: 'old/old-01', event: 'old' },
    { id: 'new/new-01', event: 'new' },
    { id: 'new/new-02', event: 'new', cover: true },
    { id: 'loose/loose-01', taken: '2024-03-03' },
    { id: 'old/old-02', event: 'old' },
  ];
  const built = buildPhotoPages(sample, events2);
  const order = built.map((p) => p.name);

  it('lists events newest first, and each event cover first then by name', () => {
    expect(order).toEqual(['new-02', 'new-01', 'old-01', 'old-02', 'loose-01']);
  });

  it('links each photo to its neighbours and stops at the ends', () => {
    expect(built[0].previous).toBeUndefined();
    expect(built[0].next).toBe('/gallery/photo/new-01/');
    expect(built[2].previous).toBe('/gallery/photo/new-01/');
    expect(built[2].next).toBe('/gallery/photo/old-02/');
    expect(built.at(-1)?.next).toBeUndefined();
  });

  it('counts each photo within its own event, or the no-event group', () => {
    expect(built.map((p) => [p.n, p.m])).toEqual([
      [1, 2],
      [2, 2],
      [1, 2],
      [2, 2],
      [1, 1],
    ]);
  });

  it('points to the gallery page that holds the photo', () => {
    expect(built.every((p) => p.galleryPath === '/gallery/')).toBe(true);
    const many: PhotoMeta[] = Array.from({ length: PHOTOS_PER_PAGE + 1 }, (_, i) => ({
      id: `e/p-${String(i).padStart(2, '0')}`,
      event: 'new',
    }));
    const big = buildPhotoPages(many, events2);
    expect(big.find((p) => p.name === 'p-00')?.galleryPath).toBe('/gallery/');
    expect(big.find((p) => p.name === `p-${PHOTOS_PER_PAGE}`)?.galleryPath).toBe('/gallery/2/');
  });

  it('walks every real photo once from first to last', () => {
    const first = pages.filter((p) => p.previous === undefined);
    expect(first).toHaveLength(1);
    const seen: string[] = [];
    let current: (typeof pages)[number] | undefined = first[0];
    while (current) {
      seen.push(current.path);
      current = pages.find((p) => p.path === current?.next);
    }
    expect(seen).toHaveLength(pages.length);
  });
});

describe('titles', () => {
  it('follows the event format', () => {
    expect(photoTitle(3, 9, { title: 'London.js @ Slack', dateLabel: '19 November 2026' })).toBe(
      'Photo 3 of 9 from London.js @ Slack, 19 November 2026 | London.js'
    );
  });

  it('uses the gallery wording for a photo with no event', () => {
    expect(photoTitle(1, 2)).toBe('Photo 1 of 2 from the London.js gallery | London.js');
  });

  it('writes dates the way event pages do', () => {
    expect(formatDate('2026-11-05')).toBe('5 November 2026');
  });

  it('gives all photos a title of their own', () => {
    const titles = pages.map((p) => p.title);
    expect(titles).toHaveLength(photos.length);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('never matches the title of another kind of page', () => {
    const others = new Set<string>(['Photos from our events | London.js']);
    for (const event of events) others.add(`${event.title}, ${formatDate(event.date)} | London.js`);
    for (const f of fs.readdirSync(blogRoot).filter((name) => name.endsWith('.md'))) {
      const title = fs
        .readFileSync(path.join(blogRoot, f), 'utf8')
        .match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1];
      if (title) others.add(`${title} | London.js`);
    }
    for (const page of pages) {
      expect(page.title).toMatch(/^Photo \d+ of \d+ from .+ \| London\.js$/);
      expect(others.has(page.title), page.title).toBe(false);
    }
  });

  it('names the event and its date on every photo that has an event', () => {
    for (const photo of photos.filter((p) => p.event)) {
      const event = events.find((e) => e.id === photo.event)!;
      expect(byId.get(photo.id)?.title).toContain(`${event.title}, ${formatDate(event.date)}`);
    }
  });
});

describe('descriptions', () => {
  it('is the alt text through plainDescription', () => {
    expect(photoDescription('A **bold** stage, with [speakers](/x) on it.')).toBe(
      'A bold stage, with speakers on it.'
    );
  });

  it('stays within 155 characters for every photo', () => {
    for (const { alt } of photoData) {
      const description = photoDescription(alt);
      expect(description.length).toBeGreaterThan(0);
      expect(description.length).toBeLessThanOrEqual(155);
    }
  });
});
