export const SOCIAL_WIDTH = 1200;
export const SOCIAL_HEIGHT = 630;
export const DESCRIPTION_MAX = 155;
export const SITE_CARD_KEY = 'site';
export const SITE_DESCRIPTION =
  'London.js is a JavaScript meetup in London. All levels are welcome. Learn, Share, Use JavaScript.';

export interface PhotoSize {
  id: string;
  width: number;
  height: number;
}

export type SocialContext =
  | { kind: 'post'; key: string; social?: string }
  | { kind: 'event'; key: string }
  | { kind: 'gallery' }
  | { kind: 'page'; key: string };

export type SocialChoice =
  { kind: 'file'; src: string } | { kind: 'photo'; id: string } | { kind: 'card'; key: string };

export function qualifies(photo: PhotoSize): boolean {
  return photo.width >= SOCIAL_WIDTH && photo.height >= SOCIAL_HEIGHT;
}

/** Picks the social image for a page: its own file, the first big enough photo, or a card. */
export function chooseSocialImage(context: SocialContext, photos: PhotoSize[] = []): SocialChoice {
  if (context.kind === 'page') return { kind: 'card', key: context.key };
  if (context.kind === 'post' && context.social) return { kind: 'file', src: context.social };
  const photo = photos.find(qualifies);
  if (photo) return { kind: 'photo', id: photo.id };
  return { kind: 'card', key: context.kind === 'gallery' ? SITE_CARD_KEY : context.key };
}

/** The card key for a page path: no slashes at either end, `index` for the home page. */
export function cardKey(pathname: string): string {
  const key = pathname.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
  return key === '' ? 'index' : key;
}

export function escapeTitle(title: string): string {
  return title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const entities: Record<string, string> = {
  '&nbsp;': ' ',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&amp;': '&',
};

/** Plain text of at most 155 characters, cut at a word boundary, for descriptions and cards. */
export function plainDescription(text: string, max: number = DESCRIPTION_MAX): string {
  const plain = text
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(?:#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/\*+|`+|~~/g, '')
    .replace(/(^|[\s(])_+|_+(?=[\s).,;:!?]|$)/g, '$1')
    .replace(/&(?:nbsp|lt|gt|quot|#39|amp);/g, (entity) => entities[entity])
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= max) return plain;
  const head = plain.slice(0, max + 1);
  const space = head.lastIndexOf(' ');
  const cut = space > 0 ? head.slice(0, space) : plain.slice(0, max);
  return cut.replace(/[\s\p{Pd}\p{Ps}\p{Pi},;:'"/&]+$/u, '');
}
