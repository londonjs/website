import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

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
  const paths = [...staticPaths, ...meetups.map((meetup) => `/events/${meetup.data.slug}/`)].sort();

  const entries = paths
    .map((path) => `  <url><loc>${escapeXml(new URL(path, site).href)}</loc></url>`)
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
