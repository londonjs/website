import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { links } from '../data/links';
import { meetupSchema } from './meetupSchema';
import { nextEventCall } from './nextEventCall';

// An upcoming event can be published before its Meetup.com listing exists.
const eventWithoutLink = {
  title: 'London.js @ Example Corp',
  date: '2027-01-28',
  startTime: '18:30',
  endTime: '21:00',
  location: { venue: 'Example Corp', address: '1 Example Street, London, EC1A 1AA' },
  description: { markdown: 'JavaScript talks in London.' },
  talks: [],
  organizers: [
    {
      name: 'John Smith',
      role: 'Organiser, London.js',
      linkedin: 'https://www.linkedin.com/in/example/',
    },
  ],
  refreshments: { description: 'Food and drinks will be provided.', markdown: false },
  thingsToNote: { items: ['Bring photo ID.'], markdown: false },
  codeOfConductUrl: 'https://confcodeofconduct.com',
};

describe('an event without a Meetup.com link yet', () => {
  it('is a valid event file', () => {
    expect(meetupSchema.safeParse(eventWithoutLink).success).toBe(true);
  });

  it('still refuses a link that is not a web address', () => {
    expect(meetupSchema.safeParse({ ...eventWithoutLink, meetupUrl: 'not a link' }).success).toBe(
      false
    );
  });

  it('sends visitors to the events page, not to a registration', () => {
    expect(nextEventCall({ data: {} })).toEqual({
      label: 'Explore our events on Meetup.com',
      href: links.meetupEvents,
    });
  });
});

describe('past events', () => {
  const dir = path.resolve('src/content/meetups');
  const today = new Date().toISOString().slice(0, 10);
  for (const f of fs.readdirSync(dir).filter((name) => name.endsWith('.json'))) {
    const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    if (data.date >= today) continue;
    it(`${f}: a past event links to its Meetup.com page`, () => {
      expect(data.meetupUrl).toMatch(/^https:\/\/www\.meetup\.com\/london-js\/events\//);
    });
  }
});
