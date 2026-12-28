import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const meetupsDir = path.resolve('src/content/meetups');
const files = [
  ...fs
    .readdirSync(meetupsDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => path.join('src/content/meetups', f)),
  '.pages.yml',
];

const banned = ['techies', "plus 1's", 'engineering levels', 'secure a place', 'pizza & beer'];

describe('inclusive copy', () => {
  for (const file of files) {
    it(`${path.basename(file)} has none of the retired wording`, () => {
      const text = fs.readFileSync(path.resolve(file), 'utf8').toLowerCase();
      const found = banned.filter((phrase) => text.includes(phrase));
      expect(found).toEqual([]);
    });
  }
});
