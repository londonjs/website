import { links } from '../data/links';

/**
 * The call to action for the next event (content style, section 8). With an
 * event listed it registers for that event. With none listed it opens the
 * group's events page and does not promise a registration.
 */
export function nextEventCall(upcoming: { data: { meetupUrl: string } } | undefined): {
  label: string;
  href: string;
} {
  return upcoming
    ? { label: 'Register for our next event on Meetup.com', href: upcoming.data.meetupUrl }
    : { label: 'Explore our events on Meetup.com', href: links.meetupEvents };
}
