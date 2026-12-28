import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { rssItems } from '../../lib/blog';

export const GET: APIRoute = async ({ site }) => {
  if (!site) {
    throw new Error('The feed needs the site value to be set in astro.config.mjs.');
  }

  const base = site.href.replace(/\/$/, '');
  const posts = await getCollection('blog');
  const items = rssItems(posts, base);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>London.js blog</title>
    <link>${base}/blog/</link>
    <description>News, event recaps and writing from London.js.</description>
    <language>en-gb</language>
    <atom:link href="${base}/blog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};
