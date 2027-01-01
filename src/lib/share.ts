export const SITE_ORIGIN = 'https://london.js.org/';
export const COPIED_TEXT = 'Link copied';
export const MANUAL_LABEL = 'Copy this link';
export const ANNOUNCE_MS = 4000;

export interface ShareData {
  title: string;
  url: string;
}

export interface ShareNavigator {
  share?: (data: ShareData) => Promise<void>;
  canShare?: (data: { url: string }) => boolean;
  clipboard?: { writeText: (text: string) => Promise<void> };
}

export type ShareOutcome = 'shared' | 'cancelled' | 'copied' | 'manual';

export interface ShareUi {
  announce: (text: string) => void;
  clear: () => void;
  showManual: (url: string) => void;
  hideManual: () => void;
}

export interface Timers {
  setTimeout: (callback: () => void, ms: number) => unknown;
  clearTimeout: (id: unknown) => void;
}

/** The link to share: the override if given, else the canonical link without a query, else the site origin. */
export function linkToShare(canonical?: string | null, override?: string | null): string {
  if (override) return override;
  if (!canonical) return SITE_ORIGIN;
  try {
    const url = new URL(canonical);
    url.search = '';
    url.hash = '';
    return url.href;
  } catch {
    return SITE_ORIGIN;
  }
}

export async function copyLink(nav: ShareNavigator, url: string): Promise<'copied' | 'manual'> {
  if (!nav.clipboard?.writeText) return 'manual';
  try {
    await nav.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'manual';
  }
}

/** Calls `navigator.share` in the same turn as the click, because it needs user activation. */
export function shareLink(nav: ShareNavigator, data: ShareData): Promise<ShareOutcome> {
  if (typeof nav.share !== 'function' || nav.canShare?.({ url: data.url }) === false) {
    return copyLink(nav, data.url);
  }
  let attempt: Promise<void>;
  try {
    attempt = Promise.resolve(nav.share({ title: data.title, url: data.url }));
  } catch (error) {
    attempt = Promise.reject(error);
  }
  return attempt.then(
    () => 'shared' as const,
    (error: unknown) =>
      (error as { name?: string } | null)?.name === 'AbortError'
        ? ('cancelled' as const)
        : copyLink(nav, data.url)
  );
}

export function createSharer(nav: ShareNavigator, ui: ShareUi, timers: Timers) {
  let timer: unknown;
  const say = (text: string) => {
    timers.clearTimeout(timer);
    ui.announce(text);
    timer = timers.setTimeout(() => ui.clear(), ANNOUNCE_MS);
  };
  return async (data: ShareData): Promise<ShareOutcome> => {
    ui.hideManual();
    const outcome = await shareLink(nav, data);
    if (outcome === 'copied') {
      say(COPIED_TEXT);
    } else if (outcome === 'manual') {
      ui.showManual(data.url);
      say(MANUAL_LABEL);
    }
    return outcome;
  };
}

export interface BindOptions {
  getUrl?: () => string | undefined;
  getTitle?: () => string;
}

/** Wires up markup made by ShareButton.astro or `createShareControl`. */
export function bindShare(root: HTMLElement, options: BindOptions = {}): void {
  const button = root.querySelector<HTMLButtonElement>('[data-share-button]');
  const status = root.querySelector<HTMLElement>('[data-share-status]');
  const manual = root.querySelector<HTMLElement>('[data-share-manual]');
  const input = root.querySelector<HTMLInputElement>('[data-share-input]');
  if (!button || !status || !manual || !input) return;
  const doc = root.ownerDocument;
  const win = doc.defaultView ?? window;

  const share = createSharer(
    win.navigator,
    {
      announce: (text) => {
        status.textContent = text;
      },
      clear: () => {
        status.textContent = '';
      },
      showManual: (url) => {
        input.value = url;
        manual.hidden = false;
        input.focus();
        input.select();
      },
      hideManual: () => {
        manual.hidden = true;
      },
    },
    {
      setTimeout: (callback, ms) => win.setTimeout(callback, ms),
      clearTimeout: (id) => win.clearTimeout(id as number),
    }
  );

  button.addEventListener('click', () => {
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    const url = linkToShare(canonical, options.getUrl?.() ?? root.dataset.shareUrl);
    void share({ title: options.getTitle?.() ?? doc.title, url });
  });
  root.hidden = false;
}

/** The same markup as ShareButton.astro, without the icon, for the photo viewer. */
export function createShareControl(doc: Document, idPrefix: string, label: string): HTMLElement {
  const root = doc.createElement('div');
  root.hidden = true;
  root.setAttribute('data-share', '');

  const row = doc.createElement('div');
  row.className = 'pswp__share-row';
  const button = doc.createElement('button');
  button.type = 'button';
  button.id = `${idPrefix}-button`;
  button.setAttribute('data-share-button', '');
  button.textContent = label;
  const status = doc.createElement('p');
  status.id = `${idPrefix}-status`;
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('data-share-status', '');
  row.append(button, status);

  const manual = doc.createElement('div');
  manual.hidden = true;
  manual.setAttribute('data-share-manual', '');
  const caption = doc.createElement('label');
  caption.htmlFor = `${idPrefix}-input`;
  caption.textContent = MANUAL_LABEL;
  const input = doc.createElement('input');
  input.id = `${idPrefix}-input`;
  input.type = 'text';
  input.readOnly = true;
  input.setAttribute('data-share-input', '');
  manual.append(caption, input);

  root.append(row, manual);
  return root;
}
