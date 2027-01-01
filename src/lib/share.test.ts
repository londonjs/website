import { describe, expect, it } from 'vitest';
import {
  ANNOUNCE_MS,
  COPIED_TEXT,
  MANUAL_LABEL,
  SITE_ORIGIN,
  createSharer,
  linkToShare,
  type ShareNavigator,
  type ShareUi,
} from './share';

const URL_TO_SHARE = 'https://london.js.org/events/example/';
const data = { title: 'Example | London.js', url: URL_TO_SHARE };

function domError(name: string): Error {
  const error = new Error(name);
  error.name = name;
  return error;
}

function fakes(nav: ShareNavigator) {
  const log: string[] = [];
  const timers: { callback: () => void; ms: number; id: number }[] = [];
  let nextId = 1;
  const ui: ShareUi = {
    announce: (text) => log.push(`announce:${text}`),
    clear: () => log.push('clear'),
    showManual: (url) => log.push(`manual:${url}`),
    hideManual: () => log.push('hideManual'),
  };
  const sharer = createSharer(nav, ui, {
    setTimeout: (callback, ms) => {
      const id = nextId++;
      timers.push({ callback, ms, id });
      return id;
    },
    clearTimeout: (id) => {
      const at = timers.findIndex((t) => t.id === id);
      if (at >= 0) timers.splice(at, 1);
    },
  });
  return { sharer, log, timers };
}

describe('linkToShare', () => {
  it('shares the canonical link', () => {
    expect(linkToShare(URL_TO_SHARE)).toBe(URL_TO_SHARE);
  });

  it('never carries a query or fragment', () => {
    expect(linkToShare(`${URL_TO_SHARE}?utm_source=x#top`)).toBe(URL_TO_SHARE);
  });

  it('lets the url prop override the canonical link', () => {
    const photo = 'https://london.js.org/gallery/photo/meetup-nov-26-09/';
    expect(linkToShare(URL_TO_SHARE, photo)).toBe(photo);
  });

  it('falls back to the site origin when the page has no canonical link', () => {
    expect(linkToShare(null)).toBe('https://london.js.org/');
    expect(linkToShare(undefined)).toBe(SITE_ORIGIN);
    expect(linkToShare('not a url')).toBe(SITE_ORIGIN);
  });
});

describe('createSharer', () => {
  it('uses the share sheet when it exists, calling it before any await', async () => {
    const calls: unknown[] = [];
    const { sharer, log } = fakes({
      share: (d) => {
        calls.push(d);
        return Promise.resolve();
      },
      canShare: () => true,
    });
    const pending = sharer(data);
    expect(calls).toEqual([data]);
    expect(await pending).toBe('shared');
    expect(log).toEqual(['hideManual']);
  });

  it('does nothing when the person cancels', async () => {
    const written: string[] = [];
    const { sharer, log } = fakes({
      share: () => Promise.reject(domError('AbortError')),
      clipboard: { writeText: async (text) => void written.push(text) },
    });
    expect(await sharer(data)).toBe('cancelled');
    expect(written).toEqual([]);
    expect(log).toEqual(['hideManual']);
  });

  it('falls back to copying after NotAllowedError', async () => {
    const written: string[] = [];
    const { sharer, log } = fakes({
      share: () => Promise.reject(domError('NotAllowedError')),
      clipboard: { writeText: async (text) => void written.push(text) },
    });
    expect(await sharer(data)).toBe('copied');
    expect(written).toEqual([URL_TO_SHARE]);
    expect(log).toEqual(['hideManual', `announce:${COPIED_TEXT}`]);
  });

  it('falls back to copying after a share that throws at once', async () => {
    const written: string[] = [];
    const { sharer } = fakes({
      share: () => {
        throw domError('TypeError');
      },
      clipboard: { writeText: async (text) => void written.push(text) },
    });
    expect(await sharer(data)).toBe('copied');
    expect(written).toEqual([URL_TO_SHARE]);
  });

  it('copies when share is missing or canShare says no', async () => {
    const written: string[] = [];
    const clipboard = { writeText: async (text: string) => void written.push(text) };
    const shared: unknown[] = [];
    expect(await fakes({ clipboard }).sharer(data)).toBe('copied');
    const refused = fakes({
      share: async (d) => void shared.push(d),
      canShare: () => false,
      clipboard,
    });
    expect(await refused.sharer(data)).toBe('copied');
    expect(shared).toEqual([]);
    expect(written).toEqual([URL_TO_SHARE, URL_TO_SHARE]);
  });

  it('announces the copy and clears it after four seconds', async () => {
    const { sharer, log, timers } = fakes({ clipboard: { writeText: async () => undefined } });
    await sharer(data);
    expect(ANNOUNCE_MS).toBe(4000);
    expect(timers.map((t) => t.ms)).toEqual([4000]);
    timers[0].callback();
    expect(log).toEqual(['hideManual', `announce:${COPIED_TEXT}`, 'clear']);
  });

  it('restarts the four seconds when the button is pressed again', async () => {
    const { sharer, timers } = fakes({ clipboard: { writeText: async () => undefined } });
    await sharer(data);
    await sharer(data);
    expect(timers).toHaveLength(1);
  });

  it('shows the manual fallback when the clipboard rejects', async () => {
    const { sharer, log } = fakes({
      clipboard: { writeText: () => Promise.reject(domError('NotAllowedError')) },
    });
    expect(await sharer(data)).toBe('manual');
    expect(log).toEqual(['hideManual', `manual:${URL_TO_SHARE}`, `announce:${MANUAL_LABEL}`]);
  });

  it('shows the manual fallback when there is no Clipboard API', async () => {
    const { sharer, log } = fakes({});
    expect(await sharer(data)).toBe('manual');
    expect(log).toContain(`manual:${URL_TO_SHARE}`);
  });

  it('hides the manual fallback again on the next press', async () => {
    const { sharer, log } = fakes({});
    await sharer(data);
    await sharer(data);
    expect(log.filter((entry) => entry === 'hideManual')).toHaveLength(2);
  });
});
