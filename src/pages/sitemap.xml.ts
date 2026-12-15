import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { publishedPosts, typesInUse } from '../lib/blog';
import { PHOTOS_PER_PAGE } from '../lib/photos';

const pageFiles = Object.keys(import.meta.glob('./**/*.astro'));

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const staticPaths = pageFiles
  .map((file) => file.replace(/^\.\//, '').replace(/\.astro$/, ''))
  .filter((name) => name !== '404' && !name.includes('['))
  .map((name) => {
    const folder = name.replace(/(^|\/)index$/, '');
    return folder === '' ? '/' : `/${folder}/`;
  });

export const GET: APIRoute = async ({ site }) => {
  if (!site) {
    throw new Error('The sitemap needs the site value to be set in astro.config.mjs.');
  }

  const meetups = await getCollection('meetups');
  const photos = await getCollection('photos');
  const galleryPaths = Array.from({ length: Math.ceil(photos.length / PHOTOS_PER_PAGE) }, (_, i) =>
    i === 0 ? '/gallery/' : `/gallery/${i + 1}/`
  );
  const allPosts = await getCollection('blog');
  const posts = publishedPosts(allPosts);
  const blogPaths = [
    ...posts.filter((post) => post.data.type !== 'link').map((post) => `/blog/${post.id}/`),
    ...typesInUse(allPosts).map((type) => `/blog/type/${type}/`),
  ];
  const paths = [
    ...staticPaths.filter((path) => path !== '/blog/' || posts.length > 0),
    ...meetups.map((meetup) => `/events/${meetup.data.slug}/`),
    ...blogPaths,
    ...galleryPaths,
  ].sort();

  const entries = paths
    .map((path) => `  <url><loc>${escapeXml(new URL(path, site).href)}</loc></url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
