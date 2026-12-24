import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

const LONDON = 'Europe/London';
const SITE_URL = 'https://london.js.org';
const ISO_WITH_OFFSET = "yyyy-MM-dd'T'HH:mm:ssxxx";

interface Person {
  name: string;
}

export interface EventStructuredDataInput {
  title: string;
  date: Date;
  startTime: string;
  endTime: string;
  slug: string;
  location: { venue: string; address: string };
  description: { markdown: string };
  talks: { speaker: Person; coSpeakers?: Person[] }[];
}

export interface EventStructuredData {
  '@context': 'https://schema.org';
  '@type': 'Event';
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  eventStatus: 'https://schema.org/EventScheduled';
  eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode';
  location: { '@type': 'Place'; name: string; address: string };
  organizer: { '@type': 'Organization'; name: string; url: string };
  url: string;
  performer?: { '@type': 'Person'; name: string }[];
}

function londonDateTime(date: Date, time: string): string {
  const day = formatInTimeZone(date, 'UTC', 'yyyy-MM-dd');
  return formatInTimeZone(fromZonedTime(`${day}T${time}:00`, LONDON), LONDON, ISO_WITH_OFFSET);
}

export function eventStructuredData(event: EventStructuredDataInput): EventStructuredData {
  const performers = event.talks
    .flatMap((talk) => [talk.speaker, ...(talk.coSpeakers ?? [])])
    .map((person) => ({ '@type': 'Person' as const, name: person.name }));

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.description.markdown,
    startDate: londonDateTime(event.date, event.startTime),
    endDate: londonDateTime(event.date, event.endTime),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: {
      '@type': 'Place',
      name: event.location.venue,
      address: event.location.address,
    },
    organizer: { '@type': 'Organization', name: 'London.js', url: SITE_URL },
    url: `${SITE_URL}/events/${event.slug}/`,
    ...(performers.length > 0 && { performer: performers }),
  };
}

export function toScriptJson(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
