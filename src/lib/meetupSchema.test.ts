import { describe, test, expect } from 'vitest';
import { meetupSchema } from './meetupSchema';

const todaysShape = () => ({
  title: 'London.js @ Example Corp',
  date: '2026-01-28',
  startTime: '18:30',
  endTime: '20:30',
  location: {
    venue: 'Example Corp',
    address: '1 Example Street, London, EC1A 1AA',
    mapLink: 'https://maps.app.goo.gl/example',
  },
  meetupUrl: 'https://www.meetup.com/london-js/events/123456789/',
  description: { markdown: 'Three talks on JavaScript in production.' },
  talks: [
    {
      speaker: { name: 'Jane Doe', role: 'Senior Engineer, Example Corp' },
      title: 'Shipping TypeScript Without Fear',
    },
  ],
  sponsors: [
    {
      name: 'Example Corp',
      logo: '/sponsors/example-corp.png',
      url: 'https://www.example.com/',
    },
  ],
  organizers: [
    {
      name: 'John Smith',
      role: 'Organiser, London.js',
      linkedin: 'https://www.linkedin.com/in/example/',
    },
  ],
  refreshments: { description: 'Food and drinks will be provided.', markdown: true },
  thingsToNote: { items: ['Bring photo ID.'], markdown: false },
  codeOfConductUrl: 'https://confcodeofconduct.com',
});

const withEveryNewField = () => {
  const event = todaysShape();
  return {
    ...event,
    doorsTime: '17:30',
    host: {
      name: 'Example Hosts Ltd',
      logo: '/hosts/example-hosts.png',
      url: 'https://www.example.com/hosts',
    },
    talks: [
      {
        speaker: { ...event.talks[0].speaker, photo: '/speakers/jane-doe.jpg' },
        coSpeakers: [
          { name: 'Sam Roe', role: 'Engineer, Example Corp', photo: '/speakers/sam-roe.jpg' },
        ],
        title: event.talks[0].title,
      },
    ],
  };
};

describe('meetupSchema', () => {
  test('parses an object shaped like today’s event files', () => {
    expect(meetupSchema.safeParse(todaysShape()).success).toBe(true);
  });

  test('parses the same object with every new field', () => {
    expect(meetupSchema.safeParse(withEveryNewField()).success).toBe(true);
  });

  test.each(['7pm', '25:00'])('rejects a doorsTime of %s', (doorsTime) => {
    const result = meetupSchema.safeParse({ ...todaysShape(), doorsTime });
    expect(result.success).toBe(false);
  });

  test('rejects a host with no name', () => {
    const result = meetupSchema.safeParse({
      ...todaysShape(),
      host: { url: 'https://www.example.com/hosts' },
    });
    expect(result.success).toBe(false);
  });

  test('rejects a coSpeakers entry with no name', () => {
    const event = todaysShape();
    const result = meetupSchema.safeParse({
      ...event,
      talks: [{ ...event.talks[0], coSpeakers: [{ role: 'Engineer' }] }],
    });
    expect(result.success).toBe(false);
  });

  test('rejects a speaker role written as "Title at Employer"', () => {
    const event = todaysShape();
    const result = meetupSchema.safeParse({
      ...event,
      talks: [
        {
          ...event.talks[0],
          speaker: { name: 'Jane Doe', role: 'Senior Engineer at Example Corp' },
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  test('rejects an organiser role written as "Title @ Employer"', () => {
    const result = meetupSchema.safeParse({
      ...todaysShape(),
      organizers: [
        {
          name: 'John Smith',
          role: 'Organiser @ London.js',
          linkedin: 'https://www.linkedin.com/in/example/',
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  test('rejects a co-speaker role with a space at the end', () => {
    const event = todaysShape();
    const result = meetupSchema.safeParse({
      ...event,
      talks: [
        {
          ...event.talks[0],
          coSpeakers: [{ name: 'Sam Roe', role: 'Engineer, Example Corp ' }],
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  test('accepts a role that contains the word "of" and a comma', () => {
    const event = todaysShape();
    const result = meetupSchema.safeParse({
      ...event,
      talks: [
        {
          ...event.talks[0],
          speaker: { name: 'Jane Doe', role: 'Member of Technical Staff, Example Corp' },
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  test('accepts a talk whose speaker has no role', () => {
    const event = todaysShape();
    const result = meetupSchema.safeParse({
      ...event,
      talks: [{ ...event.talks[0], speaker: { name: 'Jane Doe' } }],
    });
    expect(result.success).toBe(true);
  });
});
