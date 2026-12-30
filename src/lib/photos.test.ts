import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { MAX_PHOTO_BYTES, MAX_PHOTO_EDGE, photoFields, photoTime } from './photos';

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

describe('photoTime', () => {
  const dates = new Map([['meetup-may-25', Date.parse('2025-05-29T00:00:00Z')]]);

  it('uses the event date when the photo has an event', () => {
    expect(photoTime({ event: { id: 'meetup-may-25' }, taken: '2016-01-01' }, dates)).toBe(
      Date.parse('2025-05-29T00:00:00Z')
    );
  });

  it('falls back to the taken date', () => {
    expect(photoTime({ taken: '2016-08-03' }, dates)).toBe(Date.parse('2016-08-03T00:00:00Z'));
  });

  it('falls back to the taken date when the event has no date', () => {
    expect(photoTime({ event: { id: 'missing' }, taken: '2016-08-03' }, dates)).toBe(
      Date.parse('2016-08-03T00:00:00Z')
    );
  });

  it('sorts a photo with neither last', () => {
    expect(photoTime({}, dates)).toBe(0);
  });
});

describe('taken date', () => {
  const base = { alt: 'A room of people.', photographer: 'Someone', licence: 'CC-BY-4.0' };

  it('accepts a real date', () => {
    expect(photoFields.safeParse({ ...base, taken: '2016-08-03' }).success).toBe(true);
  });

  it.each(['2016-13-45', '2017-02-30', '16-08-03'])('rejects %s', (taken) => {
    expect(photoFields.safeParse({ ...base, taken }).success).toBe(false);
  });
});
