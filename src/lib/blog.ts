import { z } from 'astro/zod';

export const postTypes = ['recap', 'announcement', 'article', 'link'] as const;
export type PostType = (typeof postTypes)[number];

const labels: Record<PostType, string> = {
  recap: 'Recap',
  announcement: 'Announcement',
  article: 'Article',
  link: 'Link',
};

export const blogSchema = z
  .object({
    title: z.string().min(1).max(100),
    date: z.preprocess(
      (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v),
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    ),
    type: z.enum(postTypes),
    summary: z.string().min(1).max(200),
    author: z.object({
      name: z.string().min(1),
      role: z.string().optional(),
      linkedin: z
        .string()
        .refine((v) => v.startsWith('https://www.linkedin.com/'), {
          message: 'The LinkedIn address must start with https://www.linkedin.com/',
        })
        .optional(),
    }),
    cover: z
      .object({
        src: z.string().startsWith('/'),
        alt: z.string().min(1),
      })
      .optional(),
    social: z
      .string()
      .regex(/^\/blog\/[a-z0-9-]+\/social\.png$/, {
        message: 'The social image must be /blog/<slug>/social.png',
      })
      .optional(),
    externalUrl: z
      .string()
      .refine((v) => v.startsWith('https://'), {
        message: 'The external address must start with https://',
      })
      .optional(),
    event: z.string().min(1).optional(),
    photos: z.array(z.string().min(1)).min(1).max(12).optional(),
    draft: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'link' && !data.externalUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['externalUrl'],
        message: 'A link post needs an externalUrl',
      });
    }
    if (data.type !== 'link' && data.externalUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['externalUrl'],
        message: 'Only a link post may have an externalUrl',
      });
    }
  });

export interface PostLike {
  id: string;
  data: {
    title: string;
    date: string;
    type: PostType;
    draft: boolean;
    externalUrl?: string;
  };
}

export function publishedPosts<T extends PostLike>(posts: T[]): T[] {
  return posts
    .filter((post) => !post.data.draft)
    .sort((a, b) => {
      if (a.data.date !== b.data.date) return a.data.date < b.data.date ? 1 : -1;
      return a.data.title.localeCompare(b.data.title, 'en-GB');
    });
}

export function typesInUse(posts: PostLike[]): PostType[] {
  const used = new Set(publishedPosts(posts).map((post) => post.data.type));
  return postTypes.filter((type) => used.has(type));
}

export function typeLabel(type: PostType): string {
  return labels[type];
}

export function formatPostDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function postHref(post: PostLike): string {
  return post.data.type === 'link' && post.data.externalUrl
    ? post.data.externalUrl
    : `/blog/${post.id}/`;
}

export interface FeedPost extends PostLike {
  data: PostLike['data'] & { summary: string };
}

const feedLimit = 20;

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function rssItems(posts: FeedPost[], site: string): string {
  return publishedPosts(posts)
    .slice(0, feedLimit)
    .map((post) => {
      const link = escapeXml(
        post.data.type === 'link' && post.data.externalUrl
          ? post.data.externalUrl
          : new URL(`/blog/${post.id}/`, site).href
      );
      const pubDate = new Date(`${post.data.date}T00:00:00Z`).toUTCString();
      return [
        '    <item>',
        `      <title>${escapeXml(post.data.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid>${link}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(post.data.summary)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');
}

const unsafePattern = /<\s*(script|iframe|object|embed|style|form)\b|\son[a-z]+\s*=|javascript:/gi;
const topHeadingPattern = /^#\s/gm;

export function unsafeBody(body: string): string[] {
  return [...(body.match(unsafePattern) ?? []), ...(body.match(topHeadingPattern) ?? [])];
}
