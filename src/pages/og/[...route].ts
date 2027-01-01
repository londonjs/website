import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { OGImageRoute } from 'astro-og-canvas';
import { getCollection } from 'astro:content';
import { formatInTimeZone } from 'date-fns-tz';
import { publishedPosts, typeLabel, typesInUse } from '../../lib/blog';
import { photoSizes, photosForEvent, photosForPost } from '../../lib/photoGallery';
import {
  SITE_CARD_KEY,
  SITE_DESCRIPTION,
  cardKey,
  chooseSocialImage,
  plainDescription,
  type SocialContext,
} from '../../lib/socialImage';

interface Card {
  title: string;
  description: string;
}

const pagesDir = join(process.cwd(), 'src/pages');

function staticCards(): Record<string, Card> {
  const cards: Record<string, Card> = {};
  for (const file of readdirSync(pagesDir, { recursive: true }).map(String)) {
    if (!file.endsWith('.astro') || file.includes('[')) continue;
    const source = readFileSync(join(pagesDir, file), 'utf8');
    const title = source.match(/<Base\b[^>]*?\btitle="([^"]+)"/)?.[1];
    const description = source.match(/<Base\b[^>]*?\bdescription="([^"]+)"/)?.[1];
    if (!title || !description) {
      throw new Error(`${file}: write the title and description of Base as plain strings.`);
    }
    cards[cardKey(file.replace(/\.astro$/, '').replace(/(^|\/)index$/, ''))] = {
      title,
      description,
    };
  }
  return cards;
}

async function cards(): Promise<Record<string, Card>> {
  const [meetups, allPosts, photos] = await Promise.all([
    getCollection('meetups'),
    getCollection('blog'),
    getCollection('photos'),
  ]);
  const needsCard = (context: SocialContext, entries: typeof photos) =>
    chooseSocialImage(context, photoSizes(entries)).kind === 'card';

  const all: Record<string, Card> = {
    [SITE_CARD_KEY]: { title: 'London.js', description: SITE_DESCRIPTION },
    ...staticCards(),
  };

  for (const meetup of meetups) {
    const key = `events/${meetup.data.slug}`;
    if (needsCard({ kind: 'event', key }, photosForEvent(photos, meetup.id))) {
      all[key] = {
        title: `${meetup.data.title}, ${formatInTimeZone(meetup.data.date, 'UTC', 'd MMMM yyyy')} | London.js`,
        description: meetup.data.description.markdown,
      };
    }
  }

  const posts = publishedPosts(allPosts);
  for (const post of posts.filter((p) => p.data.type !== 'link')) {
    const key = `blog/${post.id}`;
    const context: SocialContext = { kind: 'post', key, social: post.data.social };
    if (needsCard(context, photosForPost(post.data, meetups, photos))) {
      all[key] = { title: `${post.data.title} | London.js`, description: post.data.summary };
    }
  }

  for (const type of typesInUse(allPosts)) {
    const label = typeLabel(type);
    all[`blog/type/${type}`] = {
      title: `${label} posts | London.js`,
      description: `${label} posts from London.js, a JavaScript meetup in London.`,
    };
  }

  return Object.fromEntries(
    Object.entries(all).map(([key, card]) => [
      key,
      { title: card.title, description: plainDescription(card.description) },
    ])
  );
}

const font = './public/fonts/inter-tight-latin-wght-normal.woff2';

export const { getStaticPaths, GET } = await OGImageRoute({
  pages: await cards(),
  getSlug: (path) => `${path}.png`,
  getImageOptions: (_path, page) => ({
    title: page.title,
    description: page.description,
    bgGradient: [[22, 21, 20]],
    border: { color: [255, 217, 61], width: 20, side: 'inline-start' },
    padding: 70,
    fonts: [font],
    font: {
      title: { color: [242, 238, 228], size: 64, weight: 'Bold', families: ['Inter Tight'] },
      description: {
        color: [184, 176, 166],
        size: 34,
        weight: 'Normal',
        families: ['Inter Tight'],
      },
    },
  }),
});
