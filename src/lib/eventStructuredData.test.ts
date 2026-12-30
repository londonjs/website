import { describe, expect, it } from 'vitest';
import { eventStructuredData, toScriptJson } from './eventStructuredData';

const event = {
  title: 'London.js @ Example Corp',
  date: new Date('2026-07-30T00:00:00Z'),
  startTime: '18:00',
  endTime: '20:30',
  slug: '2026-07-30-londonjs-example',
  location: { venue: 'Example Corp', address: '1 Example Street, London, EC1A 1AA' },
  description: { markdown: 'Three talks on JavaScript in production.' },
  talks: [
    { speaker: { name: 'Jane Doe' }, coSpeakers: [{ name: 'Sam Lee' }] },
    { speaker: { name: 'Ali Khan' } },
  ],
};

describe('event structured data', () => {
  it('describes an in-person London.js event', () => {
    const data = eventStructuredData(event);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('Event');
    expect(data.name).toBe('London.js @ Example Corp');
    expect(data.eventAttendanceMode).toBe('https://schema.org/OfflineEventAttendanceMode');
    expect(data.location).toEqual({
      '@type': 'Place',
      name: 'Example Corp',
      address: '1 Example Street, London, EC1A 1AA',
    });
    expect(data.organizer).toEqual({
      '@type': 'Organization',
      name: 'London.js',
      url: 'https://london.js.org',
    });
    expect(data.url).toBe('https://london.js.org/events/2026-07-30-londonjs-example/');
  });

  it('describes an online-only night with a virtual location', () => {
    const data = eventStructuredData({
      ...event,
      location: { venue: 'Online', address: 'Online event' },
      meetupUrl: 'https://www.meetup.com/london-js/events/1',
    });
    expect(data.eventAttendanceMode).toBe('https://schema.org/OnlineEventAttendanceMode');
    expect(data.location).toEqual({
      '@type': 'VirtualLocation',
      url: 'https://www.meetup.com/london-js/events/1',
    });
  });

  it('falls back to the event page for an online night with no Meetup.com link', () => {
    const data = eventStructuredData({ ...event, location: { venue: 'Online', address: '' } });
    expect(data.location).toEqual({
      '@type': 'VirtualLocation',
      url: 'https://london.js.org/events/2026-07-30-londonjs-example/',
    });
  });

  it('gives London times with the summer offset', () => {
    const data = eventStructuredData(event);
    expect(data.startDate).toBe('2026-07-30T18:00:00+01:00');
    expect(data.endDate).toBe('2026-07-30T20:30:00+01:00');
  });

  it('gives London times with the winter offset', () => {
    const data = eventStructuredData({ ...event, date: new Date('2027-01-28T00:00:00Z') });
    expect(data.startDate).toBe('2027-01-28T18:00:00+00:00');
  });

  it('names every speaker as a performer', () => {
    expect(eventStructuredData(event).performer).toEqual([
      { '@type': 'Person', name: 'Jane Doe' },
      { '@type': 'Person', name: 'Sam Lee' },
      { '@type': 'Person', name: 'Ali Khan' },
    ]);
  });

  it('leaves performer out while no talks are listed', () => {
    expect(eventStructuredData({ ...event, talks: [] })).not.toHaveProperty('performer');
  });

  it('never states a price', () => {
    expect(eventStructuredData(event)).not.toHaveProperty('offers');
  });

  it('cannot close its script element early', () => {
    const json = toScriptJson({ name: '</script><script>alert(1)</script>' });
    expect(json).not.toContain('<');
    expect(JSON.parse(json).name).toBe('</script><script>alert(1)</script>');
  });
});
