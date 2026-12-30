import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// Checks the rules marked "(tested)" in docs/content-style.md.

const emoji = /\p{Extended_Pictographic}/u;
const words = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const meetupsDir = path.resolve('src/content/meetups');
const meetups = fs
  .readdirSync(meetupsDir)
  .filter((f) => f.endsWith('.json'))
  .sort()
  .map((f) => ({ file: f, data: JSON.parse(fs.readFileSync(path.join(meetupsDir, f), 'utf8')) }));

const pagesDir = path.resolve('src/pages');
const pageFiles = fs
  .readdirSync(pagesDir, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.astro'));
const literalTitles = pageFiles.flatMap((f) => {
  const text = fs.readFileSync(path.join(pagesDir, f), 'utf8');
  return [...text.matchAll(/<Base\b[^>]*?\btitle="([^"]+)"/g)].map((m) => ({
    file: f,
    title: m[1],
  }));
});

describe('page titles', () => {
  it('finds the literal page titles', () => {
    expect(literalTitles.length).toBeGreaterThan(5);
  });

  for (const { file, title } of literalTitles) {
    it(`${file}: "${title}" follows the title rules`, () => {
      expect(emoji.test(title)).toBe(false);
      expect(title.length).toBeLessThanOrEqual(60);
      if (title !== 'London.js | JavaScript meetup in London') {
        expect(title.endsWith(' | London.js')).toBe(true);
      }
    });
  }
});

describe('events', () => {
  for (const { file, data } of meetups) {
    it(`${file}: title has no emoji`, () => {
      expect(emoji.test(data.title)).toBe(false);
    });

    it(`${file}: description follows the event formula`, () => {
      const text: string = data.description.markdown;
      const date = new Date(`${data.date}T12:00:00Z`);
      const when = `${weekdays[date.getUTCDay()]} ${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
      const count: number = data.talks.length;
      const talks =
        count === 0
          ? 'talks to be announced'
          : count === 1
            ? 'one JavaScript talk'
            : `${words[count - 1]} JavaScript talks`;
      // Nights before the 2022 rename open with the meetup's name at the time.
      expect(text).toMatch(
        /^(London\.js hosted by [^!&]+|React London BYOP \(now London\.js\), (hosted by [^!&]+|held online)) on /
      );
      expect(text.endsWith(` on ${when}, with ${talks}.`)).toBe(true);
      expect(text.length).toBeGreaterThanOrEqual(50);
      expect(text.length).toBeLessThanOrEqual(160);
      expect(emoji.test(text)).toBe(false);
      expect(text).not.toMatch(/\d(st|nd|rd|th)\b/);
    });
  }
});
