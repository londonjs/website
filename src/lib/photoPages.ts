import { PHOTOS_PER_PAGE, photoTime } from './photos';
import { plainDescription } from './socialImage';

export interface PhotoMeta {
  id: string;
  event?: string;
  cover?: boolean;
  taken?: string;
}

export interface EventMeta {
  id: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
}

export interface PhotoPageInfo {
  id: string;
  name: string;
  path: string;
  title: string;
  n: number;
  m: number;
  eventId?: string;
  eventTitle?: string;
  dateLabel?: string;
  previous?: string;
  next?: string;
  galleryPath: string;
}

/** The photo file's base name, for example `meetup-nov-26-09`. */
export function photoName(id: string): string {
  return id.split('/').pop() ?? id;
}

export function photoPath(id: string): string {
  return `/gallery/photo/${photoName(id)}/`;
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function photoTitle(
  n: number,
  m: number,
  event?: { title: string; dateLabel: string }
): string {
  const place = event ? `${event.title}, ${event.dateLabel}` : 'the London.js gallery';
  return `Photo ${n} of ${m} from ${place} | London.js`;
}

export function photoDescription(alt: string): string {
  return plainDescription(alt);
}

function timeOf(photo: PhotoMeta, dates: Map<string, number>): number {
  return photoTime(
    { event: photo.event ? { id: photo.event } : undefined, taken: photo.taken },
    dates
  );
}

/** Photos in the order the gallery lists them, which sets the gallery page each one is on. */
function galleryOrder(photos: PhotoMeta[], dates: Map<string, number>): PhotoMeta[] {
  return [...photos].sort(
    (a, b) => timeOf(b, dates) - timeOf(a, dates) || a.id.localeCompare(b.id)
  );
}

/** Photos grouped by event in the gallery's event order, each event in `photosForEvent` order. */
function viewingOrder(photos: PhotoMeta[], dates: Map<string, number>): PhotoMeta[] {
  return [...photos].sort(
    (a, b) =>
      timeOf(b, dates) - timeOf(a, dates) ||
      (a.event ?? '').localeCompare(b.event ?? '') ||
      Number(b.cover === true) - Number(a.cover === true) ||
      a.id.localeCompare(b.id)
  );
}

export function buildPhotoPages(photos: PhotoMeta[], events: EventMeta[]): PhotoPageInfo[] {
  const dates = new Map(events.map((e) => [e.id, Date.parse(`${e.date}T00:00:00Z`)]));
  const eventOf = new Map(events.map((e) => [e.id, e]));
  const viewing = viewingOrder(photos, dates);
  const gallery = galleryOrder(photos, dates);

  const groupSize = new Map<string, number>();
  for (const photo of viewing) {
    const key = photo.event ?? '';
    groupSize.set(key, (groupSize.get(key) ?? 0) + 1);
  }
  const seen = new Map<string, number>();
  const names = new Set<string>();

  return viewing.map((photo, index) => {
    const name = photoName(photo.id);
    if (names.has(name)) throw new Error(`Two photos share the page name "${name}".`);
    names.add(name);

    const key = photo.event ?? '';
    const n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    const event = photo.event ? eventOf.get(photo.event) : undefined;
    const dateLabel = event
      ? formatDate(event.date)
      : photo.taken
        ? formatDate(photo.taken)
        : undefined;
    const galleryPage =
      Math.floor(gallery.findIndex((p) => p.id === photo.id) / PHOTOS_PER_PAGE) + 1;
    const previous = viewing[index - 1];
    const next = viewing[index + 1];

    return {
      id: photo.id,
      name,
      path: photoPath(photo.id),
      title: photoTitle(
        n,
        groupSize.get(key) ?? 1,
        event && dateLabel ? { title: event.title, dateLabel } : undefined
      ),
      n,
      m: groupSize.get(key) ?? 1,
      eventId: event?.id,
      eventTitle: event?.title,
      dateLabel,
      previous: previous ? photoPath(previous.id) : undefined,
      next: next ? photoPath(next.id) : undefined,
      galleryPath: galleryPage === 1 ? '/gallery/' : `/gallery/${galleryPage}/`,
    };
  });
}
