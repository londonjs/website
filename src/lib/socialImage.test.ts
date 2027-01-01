import { describe, expect, it } from 'vitest';
import {
  DESCRIPTION_MAX,
  cardKey,
  chooseSocialImage,
  escapeTitle,
  plainDescription,
  type PhotoSize,
} from './socialImage';

const small: PhotoSize = { id: 'small', width: 800, height: 600 };
const narrow: PhotoSize = { id: 'narrow', width: 1200, height: 500 };
const big: PhotoSize = { id: 'big', width: 1600, height: 900 };
const exact: PhotoSize = { id: 'exact', width: 1200, height: 630 };

describe('chooseSocialImage', () => {
  describe('blog post', () => {
    it('uses its own social PNG as it is, ahead of any photo', () => {
      const social = '/blog/2026-12-30-example/social.png';
      expect(chooseSocialImage({ kind: 'post', key: 'blog/example', social }, [big])).toEqual({
        kind: 'file',
        src: social,
      });
    });

    it('uses its first photo of at least 1200 by 630 when it has no social PNG', () => {
      expect(
        chooseSocialImage({ kind: 'post', key: 'blog/example' }, [small, narrow, big, exact])
      ).toEqual({ kind: 'photo', id: 'big' });
    });

    it('uses its own card when no photo is big enough', () => {
      expect(chooseSocialImage({ kind: 'post', key: 'blog/example' }, [small, narrow])).toEqual({
        kind: 'card',
        key: 'blog/example',
      });
    });
  });

  describe('event page', () => {
    it('uses the first photo in order that is at least 1200 by 630', () => {
      expect(chooseSocialImage({ kind: 'event', key: 'events/x' }, [small, exact, big])).toEqual({
        kind: 'photo',
        id: 'exact',
      });
    });

    it('uses the event card when there are no photos or none is big enough', () => {
      const card = { kind: 'card', key: 'events/x' };
      expect(chooseSocialImage({ kind: 'event', key: 'events/x' }, [])).toEqual(card);
      expect(chooseSocialImage({ kind: 'event', key: 'events/x' }, [small, narrow])).toEqual(card);
    });
  });

  describe('gallery page', () => {
    it('uses the first qualifying photo on the page', () => {
      expect(chooseSocialImage({ kind: 'gallery' }, [small, big, exact])).toEqual({
        kind: 'photo',
        id: 'big',
      });
    });

    it('uses the site card when no photo on the page qualifies', () => {
      expect(chooseSocialImage({ kind: 'gallery' }, [small, narrow])).toEqual({
        kind: 'card',
        key: 'site',
      });
    });
  });

  describe('every other page', () => {
    it('uses its own card', () => {
      expect(chooseSocialImage({ kind: 'page', key: 'about' }, [big])).toEqual({
        kind: 'card',
        key: 'about',
      });
    });
  });
});

describe('cardKey', () => {
  it('has no slashes at either end', () => {
    expect(cardKey('/about/')).toBe('about');
    expect(cardKey('/events/2016-08-03-example/')).toBe('events/2016-08-03-example');
    expect(cardKey('/404.html')).toBe('404');
  });

  it('is index for the home page', () => {
    expect(cardKey('/')).toBe('index');
  });
});

describe('plainDescription', () => {
  it('strips Markdown and HTML', () => {
    const text =
      'Join **us** at the [Slack](https://slack.com) office, `now`. <em>All</em> welcome.';
    expect(plainDescription(text)).toBe('Join us at the Slack office, now. All welcome.');
  });

  it('collapses white space', () => {
    expect(plainDescription('  One\n\n two \t three  ')).toBe('One two three');
  });

  it('leaves text of 155 characters or fewer alone', () => {
    const text = 'a'.repeat(DESCRIPTION_MAX);
    expect(plainDescription(text)).toBe(text);
  });

  it('cuts at a word boundary to 155 characters or fewer', () => {
    const text = 'word '.repeat(60);
    const result = plainDescription(text);
    expect(result.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
    expect(result.endsWith('word')).toBe(true);
  });

  it('leaves no trailing punctuation fragment after a cut', () => {
    const text = `${'a'.repeat(150)}, (and more words follow here`;
    const result = plainDescription(text);
    expect(result).toBe('a'.repeat(150));
    expect(plainDescription(`${'b '.repeat(76)}- more words`)).toMatch(/b$/);
  });

  it('keeps a long single word within the limit', () => {
    expect(plainDescription('x'.repeat(300)).length).toBe(DESCRIPTION_MAX);
  });
});

describe('title escaping', () => {
  it('shows a title containing <b>& as text, not markup', () => {
    const title = '<b>& London.js';
    const html = `<!doctype html><html><head><title>${escapeTitle(title)}</title></head><body></body></html>`;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    expect(doc.title).toBe(title);
    expect(doc.querySelector('b')).toBeNull();
  });
});
