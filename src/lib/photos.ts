import { z } from 'astro/zod';

export const PHOTO_LICENCE = 'CC-BY-4.0';
export const MAX_PHOTO_BYTES = 600 * 1024;
export const MAX_PHOTO_EDGE = 2400;
export const PHOTOS_PER_PAGE = 24;

export const photoFields = z.object({
  alt: z.string().trim().min(5).max(200),
  caption: z.string().trim().max(200).optional(),
  photographer: z.string().trim().min(2),
  licence: z.literal(PHOTO_LICENCE),
  taken: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(
      (v) => {
        const d = new Date(`${v}T00:00:00Z`);
        return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
      },
      {
        message: 'Write taken as a real date, YYYY-MM-DD.',
      }
    )
    .optional(),
  cover: z.literal(true).optional(),
});

/**
 * When a photo was taken, for ordering the gallery: its event's date when it has one,
 * otherwise its own `taken` date, otherwise 0 so it sorts last.
 */
export function photoTime(
  data: { event?: { id: string }; taken?: string },
  eventDates: Map<string, number>
): number {
  const fromEvent = data.event ? eventDates.get(data.event.id) : undefined;
  if (fromEvent !== undefined) return fromEvent;
  return data.taken ? Date.parse(`${data.taken}T00:00:00Z`) : 0;
}
