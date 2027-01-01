import path from 'node:path';
import sharp from 'sharp';
import { getImage } from 'astro:assets';
import type { CollectionEntry } from 'astro:content';
import {
  SOCIAL_HEIGHT,
  SOCIAL_WIDTH,
  chooseSocialImage,
  type PhotoSize,
  type SocialContext,
} from './socialImage';

export interface GalleryPhoto {
  id: string;
  alt: string;
  credit: string;
  caption?: string;
  event?: string;
  thumb: string;
  thumbSet: string;
  full: string;
  width: number;
  height: number;
  colour: string;
}

/** Dominant colour of the photo, shown as the tile background while the thumbnail loads. */
async function dominant(entry: CollectionEntry<'photos'>): Promise<string> {
  const file = path.resolve(String(entry.filePath).replace(/\.json$/, '.jpg'));
  const { dominant: d } = await sharp(file).stats();
  return `rgb(${d.r} ${d.g} ${d.b})`;
}

export async function toGalleryPhoto(
  entry: CollectionEntry<'photos'>,
  event?: string
): Promise<GalleryPhoto> {
  const src = entry.data.image;
  const thumb = await getImage({ src, widths: [400, 800], format: 'webp', quality: 70 });
  const fallback = await getImage({ src, width: 800, format: 'webp', quality: 70 });
  const full = await getImage({ src, format: 'webp', quality: 80 });
  return {
    id: entry.id,
    alt: entry.data.alt,
    caption: entry.data.caption,
    event,
    credit: `Photo: ${entry.data.photographer}, CC BY 4.0`,
    thumb: fallback.src,
    thumbSet: thumb.srcSet.attribute,
    full: full.src,
    width: src.width,
    height: src.height,
    colour: await dominant(entry),
  };
}

/** Photos whose data file names this meetup: the event's cover photo first, then file-name order. */
export function photosForEvent(
  photos: CollectionEntry<'photos'>[],
  meetupId: string
): CollectionEntry<'photos'>[] {
  return photos
    .filter((photo) => photo.data.event?.id === meetupId)
    .sort(
      (a, b) =>
        Number(b.data.cover === true) - Number(a.data.cover === true) || a.id.localeCompare(b.id)
    );
}

/** Event name and date as the lightbox shows it. */
export function eventLabel(meetup: CollectionEntry<'meetups'>): string {
  const date = meetup.data.date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/London',
  });
  return `${meetup.data.title}, ${date}`;
}

/** The photos a blog post shows: the ones it lists, otherwise those of the event it recaps. */
export function photosForPost(
  data: { photos?: string[]; event?: string },
  meetups: CollectionEntry<'meetups'>[],
  photos: CollectionEntry<'photos'>[]
): CollectionEntry<'photos'>[] {
  const meetup = meetups.find((m) => m.data.slug === data.event);
  if (data.photos) {
    return data.photos
      .map((id) => photos.find((photo) => photo.id === id))
      .filter((photo) => photo !== undefined);
  }
  return meetup ? photosForEvent(photos, meetup.id) : [];
}

export function photoSizes(entries: CollectionEntry<'photos'>[]): PhotoSize[] {
  return entries.map((entry) => ({
    id: entry.id,
    width: entry.data.image.width,
    height: entry.data.image.height,
  }));
}

export interface SocialProps {
  image: string;
  imageAlt: string;
  imageInfo: { width: number; height: number; type: string };
}

/** The Base props for a page's social image: a file in public/, a 1200 by 630 JPEG of a photo, or a card. */
export async function socialImageProps(
  context: SocialContext,
  entries: CollectionEntry<'photos'>[],
  title: string
): Promise<SocialProps> {
  const choice = chooseSocialImage(context, photoSizes(entries));
  if (choice.kind === 'file') {
    const { width, height, format } = await sharp(
      path.resolve('public', choice.src.replace(/^\//, ''))
    ).metadata();
    return {
      image: choice.src,
      imageAlt: `${title}. London.js`,
      imageInfo: { width: width ?? 0, height: height ?? 0, type: `image/${format}` },
    };
  }
  if (choice.kind === 'photo') {
    const entry = entries.find((e) => e.id === choice.id)!;
    const photo = await getImage({
      src: entry.data.image,
      width: SOCIAL_WIDTH,
      height: SOCIAL_HEIGHT,
      fit: 'cover',
      format: 'jpeg',
      quality: 80,
    });
    return {
      image: photo.src,
      imageAlt: entry.data.alt,
      imageInfo: {
        width: Number(photo.options.width),
        height: Number(photo.options.height),
        type: `image/${photo.options.format}`,
      },
    };
  }
  return {
    image: `/og/${choice.key}.png`,
    imageAlt: `Social card for ${title}`,
    imageInfo: { width: SOCIAL_WIDTH, height: SOCIAL_HEIGHT, type: 'image/png' },
  };
}

/** A decorative thumbnail for a card: WebP at 400 and 800 px. */
export async function cardThumb(
  entry: CollectionEntry<'photos'>
): Promise<{ src: string; srcSet: string }> {
  const src = entry.data.image;
  const set = await getImage({ src, widths: [400, 800], format: 'webp', quality: 70 });
  const fallback = await getImage({ src, width: 800, format: 'webp', quality: 70 });
  return { src: fallback.src, srcSet: set.srcSet.attribute };
}
