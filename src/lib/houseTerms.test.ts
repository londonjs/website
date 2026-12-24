import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// House terms (docs/content-style.md; owner ruling 24 Dec 2026: the same terms
// on the website, slides, listings and messages). Checked in visible template
// text, blog posts and the visitor-facing strings of event files. Talk titles
// and speaker roles are the speakers' own words and are not checked.

const terms: { bad: RegExp; use: string }[] = [
  { bad: /\bRSVP(s|ed|ing)?\b/i, use: 'register, registration' },
  { bad: /\bMeetup\b(?!\.com)/, use: 'Meetup.com' },
  { bad: /\b(guys|techies|ninjas?|rock ?stars?)\b/i, use: 'people, developers, everyone' },
  { bad: /\beven beginners\b/i, use: 'all levels are welcome' },
];

// Every Button label on the site. A new call to action is added here on purpose,
// with the owner's approved wording, never by accident.
const buttonLabels = [
  'Back to the homepage',
  'Explore our events',
  'Explore our events on Meetup.com',
  'Join London.js on Meetup.com',
  'Message us on LinkedIn',
  'Message us on Meetup.com',
  'Register for this event on Meetup.com',
  'View this event on Meetup.com',
];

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
  return text.replace(/<[^>]*>/g, ' ');
}

function buttonTexts(source: string): string[] {
  const body = source.replace(/^---[\s\S]*?\n---\n/, '');
  return [...body.matchAll(/<Button\b[^>]*>([\s\S]*?)<\/Button>/g)]
    .map((m) =>
      visibleText(m[1].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, ''))
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((t) => t.length > 0);
}

function termProblems(text: string): string[] {
  // A web address is not copy: a Meetup.com or LinkedIn link may contain a banned word.
  const copy = text.replace(/https?:\/\/[^\s)\]"'>]+/g, ' ');
  return terms.filter((t) => t.bad.test(copy)).map((t) => `${t.bad} (use ${t.use})`);
}

const list = (dir: string, pattern: RegExp) =>
  fs
    .readdirSync(path.resolve(dir), { recursive: true })
    .map(String)
    .filter((f) => pattern.test(f))
    .map((f) => path.join(dir, f));

const templates = ['src/pages', 'src/components', 'src/layouts'].flatMap((d) =>
  list(d, /\.astro$/)
);
const read = (f: string) => fs.readFileSync(path.resolve(f), 'utf8');

describe('house terms', () => {
  it('finds the templates, posts and events', () => {
    expect(templates.length).toBeGreaterThan(20);
    expect(list('src/content/blog', /\.md$/).length).toBeGreaterThan(0);
    expect(list('src/content/meetups', /\.json$/).length).toBeGreaterThan(10);
  });

  for (const file of templates) {
    it(`${file}: visible text uses the house terms`, () => {
      expect(termProblems(visibleText(read(file)))).toEqual([]);
    });

    it(`${file}: every button label is a standard call`, () => {
      for (const label of buttonTexts(read(file))) {
        expect(buttonLabels, label).toContain(label);
      }
    });
  }

  for (const file of list('src/content/blog', /\.md$/)) {
    it(`${file}: uses the house terms`, () => {
      expect(termProblems(read(file))).toEqual([]);
    });
  }

  for (const file of list('src/content/meetups', /\.json$/)) {
    it(`${file}: visitor-facing strings use the house terms`, () => {
      const data = JSON.parse(read(file));
      const strings = [
        data.title,
        data.description.markdown,
        data.refreshments.description,
        ...data.thingsToNote.items,
      ];
      expect(termProblems(strings.join('\n'))).toEqual([]);
    });
  }
});

describe('the house-terms check catches what it should', () => {
  it.each([
    ['12,345 members on Meetup'],
    ['RSVP on Meetup.com to hear about each event first.'],
    ['Be one of the first people to RSVP.'],
    ['Click here to read about our Meetup members and their RSVPs'],
    ['Even beginners and techies are welcome, guys.'],
    ['RSVP on Meetup.com for pizza and drinks.'],
  ])('flags %s', (text) => {
    expect(termProblems(text).length).toBeGreaterThan(0);
  });

  it.each([
    ['12,345 members on Meetup.com'],
    ['Register for this event on Meetup.com'],
    ['[Register](https://www.meetup.com/london-js/events/1/?action=rsvp) on Meetup.com'],
  ])('passes %s', (text) => {
    expect(termProblems(text)).toEqual([]);
  });

  it('reads text inside a conditional block', () => {
    const source = '{x ? (\n  <p>RSVP now</p>\n) : (\n  <p>Join us</p>\n)}';
    expect(termProblems(visibleText(source)).length).toBeGreaterThan(0);
  });

  it('refuses a new button label that is not on the list', () => {
    expect(buttonLabels).not.toContain('Sign up for this event on Meetup.com');
    expect(buttonTexts('<Button href="#">Sign up for this event on Meetup.com</Button>')).toEqual([
      'Sign up for this event on Meetup.com',
    ]);
  });
});
