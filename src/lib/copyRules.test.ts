import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { links } from '../data/links';
import { nextEventCall } from './nextEventCall';

// Checks the source of pages and components against docs/content-style.md,
// sections 1, 8 and 9, and the event line-ups for placeholders. Event
// titles and descriptions are checked by contentRules.test.ts.

const roots = ['src/pages', 'src/components', 'src/layouts'];
const files = roots.flatMap((root) =>
  fs
    .readdirSync(path.resolve(root), { recursive: true })
    .map(String)
    .filter((f) => /\.(astro|ts)$/.test(f) && !f.endsWith('.test.ts'))
    .map((f) => path.join(root, f))
);

const read = (f: string) => fs.readFileSync(path.resolve(f), 'utf8');

// The visible text of an .astro template: no frontmatter, scripts, styles,
// comments, expressions or tags.
function visibleText(source: string): string {
  let text = source.replace(/^---[\s\S]*?\n---\n/, '');
  text = text.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ');
  text = text.replace(/<!--[\s\S]*?-->/g, ' ');
  let previous = '';
  while (previous !== text) {
    previous = text;
    text = text.replace(/\{[^\x7b\x7d]*\}/g, ' ');
  }
  return text.replace(/<[^>]*>/g, ' ');
}

// Link and button texts: the words inside <a> and <Button>, without
// hidden text, expressions or inner tags.
function linkTexts(source: string): string[] {
  const body = source.replace(/^---[\s\S]*?\n---\n/, '');
  return [...body.matchAll(/<(a|Button)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .map((m) =>
      visibleText(m[2].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, ''))
        .replace(/\s+/g, ' ')
        .trim()
    )
    .filter((t) => t.length > 0);
}

const banned = [
  /\bevenings?\b/i,
  /\bin-person\b/i,
  /\bon the night\b/i,
  /\bseveral times a year\b/i,
  /\bclick here\b/i,
  /\bread more\b/i,
  /\u2014/,
  /['"`](See|Go to the) /,
  /['"`]All posts['"`]/,
  /\bMeetup members\b/,
  /\bRSVPs\b/,
  // Only nextEventCall() may name this: it must not show when no event is listed.
  /Register for our next event/i,
];

const allowedCalls = [
  'Join London.js on Meetup.com',
  'Register for this event on Meetup.com',
  'Read our blog posts',
  'View this event on Meetup.com',
  'Get in touch with London.js',
];

describe('page and component source', () => {
  it('finds the source files', () => {
    expect(files.length).toBeGreaterThan(20);
  });

  for (const file of files) {
    const source = read(file);

    it(`${file}: no banned words or em dashes`, () => {
      for (const pattern of banned) {
        expect(source, `${pattern}`).not.toMatch(pattern);
      }
    });

    if (file.endsWith('.astro')) {
      it(`${file}: no exclamation marks in visible text`, () => {
        expect(visibleText(source)).not.toMatch(/!/);
        const markup = source
          .replace(/^---[\s\S]*?\n---\n/, '')
          .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ');
        expect(markup, 'text inside an expression').not.toMatch(/\w!(?=[\s<'"`]|$)/m);
      });

      it(`${file}: calls to action use the standard wording`, () => {
        for (const text of linkTexts(source)) {
          expect(/^(See |Go to the )/i.test(text) || text === 'All posts', text).toBe(false);
          if (/^(Join|Register|RSVP|Explore|Read|Get in touch|View)\b/.test(text)) {
            const ok = allowedCalls.includes(text) || text.startsWith('Explore ');
            expect(ok, text).toBe(true);
          }
          // A link that names Meetup names it in full: Meetup.com.
          expect(/\bMeetup(?!\.com)\b/.test(text), text).toBe(false);
        }
      });
    }
  }
});

describe('next event call to action', () => {
  it('registers for the event when one is listed', () => {
    const meetupUrl = 'https://www.meetup.com/london-js/events/1/';
    expect(nextEventCall({ data: { meetupUrl } })).toEqual({
      label: 'Register for our next event on Meetup.com',
      href: meetupUrl,
    });
  });

  it('explores the events page when none is listed', () => {
    expect(nextEventCall(undefined)).toEqual({
      label: 'Explore our events on Meetup.com',
      href: links.meetupEvents,
    });
  });
});

describe('event line-ups', () => {
  const dir = path.resolve('src/content/meetups');
  for (const f of fs.readdirSync(dir).filter((name) => name.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    it(`${f}: talks are real talks, not placeholders`, () => {
      for (const talk of data.talks) {
        expect(talk.title).not.toMatch(/\p{Extended_Pictographic}/u);
        expect(talk.title).toBe(talk.title.trim());
        expect(talk.speaker.name).not.toMatch(/\b(to be announced|tba|tbc)\b/i);
      }
    });

    it(`${f}: notes say register on Meetup.com, not RSVP`, () => {
      for (const item of data.thingsToNote.items) {
        expect(item).not.toMatch(/\bRSVP|\bMeetup(?!\.com)\b/);
      }
    });
  }
});

describe('the checks catch what they should', () => {
  it('finds hidden words in markup', () => {
    expect(visibleText('---\nconst a = 1;\n---\n<p>Hi {a} there!</p>')).toMatch(/!/);
    expect(visibleText('<p>{a !== b && "x"}</p>')).not.toMatch(/!/);
  });

  it('reads link texts', () => {
    expect(
      linkTexts('<a href="/x">See past events<span class="sr-only"> (opens)</span></a>')
    ).toEqual(['See past events']);
    expect(linkTexts('<Button href="/x">Join London.js on Meetup.com <Arrow /></Button>')).toEqual([
      'Join London.js on Meetup.com',
    ]);
  });
});
