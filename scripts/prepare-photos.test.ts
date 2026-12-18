import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { preparePhoto, MAX_BYTES, MAX_EDGE } from './prepare-photos.mjs';
import { MAX_PHOTO_BYTES, MAX_PHOTO_EDGE } from '../src/lib/photos';

describe('preparePhoto', () => {
  it('uses the same limits as the photo checks', () => {
    expect([MAX_BYTES, MAX_EDGE]).toEqual([MAX_PHOTO_BYTES, MAX_PHOTO_EDGE]);
  });

  it('rotates, resizes, strips every kind of metadata and writes a data stub', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'photos-'));
    try {
      const input = path.join(dir, 'phone.jpg');
      await sharp({ create: { width: 4032, height: 3024, channels: 3, background: '#d94' } })
        .withExif({ IFD0: { Copyright: 'Test' }, IFD3: { GPSLatitudeRef: 'N' } })
        .withMetadata({ orientation: 6 })
        .jpeg()
        .toFile(input);
      const out = await preparePhoto(input, dir, 'set-01');
      const m = await sharp(out).metadata();
      expect([m.width, m.height]).toEqual([1800, MAX_EDGE]);
      expect(m.exif).toBeUndefined();
      expect(m.xmp).toBeUndefined();
      expect(fs.statSync(out).size).toBeLessThanOrEqual(MAX_BYTES);
      const stub = JSON.parse(fs.readFileSync(path.join(dir, 'set-01.json'), 'utf8'));
      expect(stub).toEqual({
        image: './set-01.jpg',
        alt: '',
        photographer: '',
        licence: 'CC-BY-4.0',
      });
      await expect(preparePhoto(input, dir, 'set-01')).rejects.toThrow('already exists');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('refuses HEIC with a message that says what to do', async () => {
    await expect(preparePhoto('/tmp/IMG_0001.HEIC', os.tmpdir(), 'x')).rejects.toThrow(
      'Export HEIC photos as JPEG first'
    );
  });
});
