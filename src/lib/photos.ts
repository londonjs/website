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
    .optional(),
  cover: z.literal(true).optional(),
});
