import { z } from 'astro/zod';

const roleString = z
  .string()
  .refine((value) => value === value.trim() && !/\s(at|@)\s/.test(value), {
    message:
      'Write a role as "Title, Employer", for example "Senior Engineer, Example Corp", with no space at either end.',
  });

export const meetupSchema = z.object({
  title: z.string(),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  doorsTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
  location: z.object({
    venue: z.string(),
    address: z.string(),
    mapLink: z.url().optional(),
    coordinates: z.object({ lat: z.number(), lon: z.number() }).optional(),
  }),
  meetupUrl: z.url().optional(),
  description: z.object({
    markdown: z.string(),
  }),
  slug: z.string().optional(),
  host: z
    .object({
      name: z.string(),
      logo: z.string().optional(),
      url: z.url().optional(),
    })
    .optional(),
  talks: z.array(
    z.object({
      speaker: z.object({
        name: z.string(),
        role: roleString.optional(),
        photo: z.string().optional(),
      }),
      coSpeakers: z
        .array(
          z.object({
            name: z.string(),
            role: roleString.optional(),
            photo: z.string().optional(),
          })
        )
        .optional(),
      title: z.string(),
    })
  ),
  sponsors: z
    .array(
      z.object({
        name: z.string(),
        logo: z.string(),
        url: z.url(),
      })
    )
    .optional(),
  organizers: z.array(
    z.object({
      name: z.string(),
      role: roleString,
      linkedin: z.url(),
      website: z.url().optional(),
    })
  ),
  refreshments: z.object({
    description: z.string(),
    markdown: z.boolean(),
  }),
  thingsToNote: z.object({
    items: z.array(z.string()),
    markdown: z.boolean(),
  }),
  codeOfConductUrl: z.url(),
});
