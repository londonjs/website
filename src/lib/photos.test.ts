import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { MAX_PHOTO_BYTES, MAX_PHOTO_EDGE } from './photos';

const root = path.resolve('src/content/photos');
const files = fs.existsSync(root)
  ? fs.readdirSync(root, { recursive: true, withFileTypes: true }).filter((d) => d.isFile())
  : [];
const full = (d: fs.Dirent) => path.join(d.parentPath, d.name);
const jpgs = files.filter((d) => d.name.endsWith('.jpg')).map(full);
const jsons = files.filter((d) => d.name.endsWith('.json')).map(full);

describe('photos', () => {
  it('holds only .jpg photos and their .json data files', () => {
    const other = files.map(full).filter((f) => !f.endsWith('.jpg') && !f.endsWith('.json'));
    expect(other).toEqual([]);
  });
  it('pairs every photo with exactly one data file', () => {
    const base = (f: string) => f.replace(/\.(jpg|json)$/, '');
    expect(jpgs.map(base).sort()).toEqual(jsons.map(base).sort());
  });
  it('names only events that exist', () => {
    const unknown = jsons
      .map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).event)
      .filter((e) => e !== undefined && !fs.existsSync(`src/content/meetups/${e}.json`));
    expect(unknown).toEqual([]);
  });
  it('marks at most one cover photo per event, and only on photos with an event', () => {
    const data = jsons.map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
    const covers = data.filter((d) => d.cover === true);
    expect(covers.filter((d) => d.event === undefined)).toEqual([]);
    const events = covers.map((d) => d.event);
    expect(events.length).toBe(new Set(events).size);
  });
  it.each(jpgs)('%s is a JPEG within the size limits with no metadata', async (f) => {
    expect(fs.statSync(f).size).toBeLessThanOrEqual(MAX_PHOTO_BYTES);
    const m = await sharp(f).metadata();
    expect(m.format).toBe('jpeg');
    expect(Math.max(m.width ?? 0, m.height ?? 0)).toBeLessThanOrEqual(MAX_PHOTO_EDGE);
    expect(m.exif).toBeUndefined();
    expect(m.xmp).toBeUndefined();
    expect(m.iptc).toBeUndefined();
  });
});
