import { describe, test, expect } from 'vitest';
import {
  blogSchema,
  formatPostDate,
  postHref,
  publishedPosts,
  rssItems,
  typeLabel,
  typesInUse,
  unsafeBody,
  type FeedPost,
  type PostLike,
  type PostType,
} from './blog';

const post = (
  id: string,
  date: string,
  type: PostType = 'article',
  extra: Partial<PostLike['data']> = {}
): PostLike => ({
  id,
  data: { title: id, date, type, draft: false, ...extra },
});

const valid = {
  title: 'A post',
  date: '2026-01-01',
  type: 'recap',
  summary: 'A short summary.',
  author: { name: 'Sam Roe' },
};

describe('publishedPosts', () => {
  test('drops drafts', () => {
    const result = publishedPosts([
      post('a', '2026-01-01'),
      post('b', '2026-01-02', 'article', { draft: true }),
    ]);
    expect(result.map((p) => p.id)).toEqual(['a']);
  });

  test('sorts newest first, then by title', () => {
    const result = publishedPosts([
      post('b', '2026-01-01'),
      post('a', '2026-01-01'),
      post('c', '2026-03-01'),
    ]);
    expect(result.map((p) => p.id)).toEqual(['c', 'a', 'b']);
  });

  test('returns an empty list for no posts', () => {
    expect(publishedPosts([])).toEqual([]);
  });
});

describe('typesInUse', () => {
  test('returns only published types in the fixed order', () => {
    const result = typesInUse([
      post('a', '2026-01-01', 'link'),
      post('b', '2026-01-02', 'recap'),
      post('c', '2026-01-03', 'article', { draft: true }),
    ]);
    expect(result).toEqual(['recap', 'link']);
  });

  test('returns nothing when there are no posts', () => {
    expect(typesInUse([])).toEqual([]);
  });
});

describe('typeLabel', () => {
  test('gives the display label for each type', () => {
    expect(typeLabel('recap')).toBe('Recap');
    expect(typeLabel('announcement')).toBe('Announcement');
    expect(typeLabel('article')).toBe('Article');
    expect(typeLabel('link')).toBe('Link');
  });
});

describe('formatPostDate', () => {
  test('formats a date in en-GB', () => {
    expect(formatPostDate('2026-11-23')).toBe('23 November 2026');
  });

  test('does not shift across a day boundary', () => {
    expect(formatPostDate('2026-01-01')).toBe('1 January 2026');
  });
});

describe('postHref', () => {
  test('uses the external address for a link post', () => {
    const link = post('a', '2026-01-01', 'link', { externalUrl: 'https://example.com/x' });
    expect(postHref(link)).toBe('https://example.com/x');
  });

  test('uses the blog address for any other post', () => {
    expect(postHref(post('2026-01-01-hello', '2026-01-01'))).toBe('/blog/2026-01-01-hello/');
  });
});

describe('unsafeBody', () => {
  test('returns nothing for a safe body', () => {
    expect(unsafeBody('Intro.\n\n## A heading\n\nSome [link](https://example.com).')).toEqual([]);
  });

  test('flags a script tag', () => {
    expect(unsafeBody('Hello <script>alert(1)</script>')).not.toEqual([]);
  });

  test('flags other dangerous tags', () => {
    for (const tag of ['iframe', 'object', 'embed', 'style', 'form']) {
      expect(unsafeBody(`<${tag} src="x">`)).not.toEqual([]);
    }
  });

  test('flags an onerror attribute', () => {
    expect(unsafeBody('<img src="x" onerror=alert(1)>')).not.toEqual([]);
  });

  test('flags a javascript: link', () => {
    expect(unsafeBody('[click](javascript:alert(1))')).not.toEqual([]);
  });

  test('flags a top-level heading', () => {
    expect(unsafeBody('# Title\n\nText')).not.toEqual([]);
  });

  test('allows second-level headings', () => {
    expect(unsafeBody('## Fine\n\n### Also fine')).toEqual([]);
  });
});

describe('blogSchema', () => {
  test('accepts a valid post and defaults draft to false', () => {
    const result = blogSchema.parse(valid);
    expect(result.draft).toBe(false);
  });

  test('turns a Date input into a YYYY-MM-DD string', () => {
    const result = blogSchema.parse({ ...valid, date: new Date('2026-01-01') });
    expect(result.date).toBe('2026-01-01');
  });

  test('rejects a badly formed date string', () => {
    expect(blogSchema.safeParse({ ...valid, date: '1 January 2026' }).success).toBe(false);
  });

  test('requires externalUrl for a link post', () => {
    expect(blogSchema.safeParse({ ...valid, type: 'link' }).success).toBe(false);
    expect(
      blogSchema.safeParse({ ...valid, type: 'link', externalUrl: 'https://example.com/' }).success
    ).toBe(true);
  });

  test('does not allow externalUrl on other types', () => {
    expect(blogSchema.safeParse({ ...valid, externalUrl: 'https://example.com/' }).success).toBe(
      false
    );
  });

  test('requires externalUrl to start with https://', () => {
    expect(
      blogSchema.safeParse({ ...valid, type: 'link', externalUrl: 'http://example.com/' }).success
    ).toBe(false);
  });

  test('requires alt text when a cover is present', () => {
    expect(blogSchema.safeParse({ ...valid, cover: { src: '/blog/a.jpg' } }).success).toBe(false);
    expect(
      blogSchema.safeParse({ ...valid, cover: { src: '/blog/a.jpg', alt: 'A room of people' } })
        .success
    ).toBe(true);
  });

  test('requires a cover path to start with a slash', () => {
    expect(
      blogSchema.safeParse({ ...valid, cover: { src: 'blog/a.jpg', alt: 'A room' } }).success
    ).toBe(false);
  });

  test('limits the summary to 200 characters', () => {
    expect(blogSchema.safeParse({ ...valid, summary: 'a'.repeat(200) }).success).toBe(true);
    expect(blogSchema.safeParse({ ...valid, summary: 'a'.repeat(201) }).success).toBe(false);
    expect(blogSchema.safeParse({ ...valid, summary: '' }).success).toBe(false);
  });

  test('limits the title to 100 characters', () => {
    expect(blogSchema.safeParse({ ...valid, title: 'a'.repeat(101) }).success).toBe(false);
  });

  test('requires a LinkedIn address to start with https://www.linkedin.com/', () => {
    const author = (linkedin: string) => ({ name: 'Sam Roe', linkedin });
    expect(
      blogSchema.safeParse({ ...valid, author: author('https://www.linkedin.com/in/sam/') }).success
    ).toBe(true);
    expect(
      blogSchema.safeParse({ ...valid, author: author('https://example.com/in/sam/') }).success
    ).toBe(false);
  });

  test('rejects an unknown type', () => {
    expect(blogSchema.safeParse({ ...valid, type: 'podcast' }).success).toBe(false);
  });
});

describe('rssItems', () => {
  const site = 'https://london.js.org';
  const feedPost = (
    id: string,
    date: string,
    type: PostType = 'article',
    extra: Partial<FeedPost['data']> = {}
  ): FeedPost => ({
    id,
    data: { title: id, date, type, draft: false, summary: `About ${id}.`, ...extra },
  });
  const links = (xml: string) => [...xml.matchAll(/<link>(.*?)<\/link>/g)].map((m) => m[1]);

  test('lists posts newest first with absolute addresses', () => {
    const xml = rssItems([feedPost('old', '2026-01-01'), feedPost('new', '2026-03-01')], site);
    expect(links(xml)).toEqual([
      'https://london.js.org/blog/new/',
      'https://london.js.org/blog/old/',
    ]);
    expect(xml).toContain('<guid>https://london.js.org/blog/new/</guid>');
  });

  test('formats the date as RFC 822 at midnight UTC', () => {
    const xml = rssItems([feedPost('a', '2026-11-23')], site);
    expect(xml).toContain('<pubDate>Mon, 23 Nov 2026 00:00:00 GMT</pubDate>');
  });

  test('includes the summary as the description', () => {
    const xml = rssItems([feedPost('a', '2026-11-23')], site);
    expect(xml).toContain('<description>About a.</description>');
  });

  test('leaves out drafts', () => {
    const xml = rssItems(
      [feedPost('a', '2026-01-01'), feedPost('b', '2026-01-02', 'article', { draft: true })],
      site
    );
    expect(links(xml)).toEqual(['https://london.js.org/blog/a/']);
  });

  test('limits the feed to 20 items', () => {
    const many = Array.from({ length: 25 }, (_, i) =>
      feedPost(`p${i}`, `2026-01-${String(i + 1).padStart(2, '0')}`)
    );
    const xml = rssItems(many, site);
    expect(xml.match(/<item>/g)).toHaveLength(20);
    expect(links(xml)[0]).toBe('https://london.js.org/blog/p24/');
  });

  test('escapes ampersands and angle brackets', () => {
    const xml = rssItems(
      [
        feedPost('a', '2026-01-01', 'article', {
          title: 'Tea & <b>biscuits</b>',
          summary: 'A > B',
        }),
      ],
      site
    );
    expect(xml).toContain('<title>Tea &amp; &lt;b&gt;biscuits&lt;/b&gt;</title>');
    expect(xml).toContain('<description>A &gt; B</description>');
  });

  test('uses the external address for a link post', () => {
    const xml = rssItems(
      [feedPost('a', '2026-01-01', 'link', { externalUrl: 'https://example.com/a?x=1&y=2' })],
      site
    );
    expect(xml).toContain('<link>https://example.com/a?x=1&amp;y=2</link>');
    expect(xml).toContain('<guid>https://example.com/a?x=1&amp;y=2</guid>');
  });

  test('returns an empty string for no posts', () => {
    expect(rssItems([], site)).toBe('');
  });
});
