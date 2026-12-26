import { links } from '../data/links';

/**
 * The call to action for the next event (content style, section 8). With an
 * event listed it registers for that event. With none listed, or with a listed
 * event that has no Meetup.com link yet, it opens the group's events page and
 * does not promise a registration.
 */
export function nextEventCall(upcoming: { data: { meetupUrl?: string } } | undefined): {
  label: string;
  href: string;
} {
  const meetupUrl = upcoming?.data.meetupUrl;
  return meetupUrl
    ? { label: 'Register for our next event on Meetup.com', href: meetupUrl }
    : { label: 'Explore our events on Meetup.com', href: links.meetupEvents };
}
