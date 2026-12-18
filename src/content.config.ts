import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { isBefore, parse } from 'date-fns';
import { generateSlug } from './utils/slug';
import { meetupSchema } from './lib/meetupSchema';
import { blogSchema } from './lib/blog';
import { photoFields } from './lib/photos';

const meetups = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/meetups' }),
  schema: meetupSchema.transform((data) => {
    const dateObj = new Date(data.date);
    const eventDate = parse(`${data.date} ${data.endTime}`, 'yyyy-MM-dd HH:mm', new Date());

    return {
      ...data,
      date: dateObj,
      status: (() => {
        const isPast = isBefore(eventDate, new Date());
        return isPast ? 'past' : 'upcoming';
      })(),
      slug: data.slug || generateSlug(data.date, data.title),
    };
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: blogSchema,
});

const photos = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/photos' }),
  schema: ({ image }) =>
    photoFields.extend({
      image: image(),
      event: reference('meetups').optional(),
    }),
});

export const collections = { meetups, blog, photos };
