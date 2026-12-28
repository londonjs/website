/** Shared rule: a link is external when it leaves london.js.org over http or https. */
const SITE_HOSTS = ['london.js.org', 'www.london.js.org'];

export const NEW_TAB_TEXT = ' (opens in a new tab)';

export function isExternalHref(href: unknown): boolean {
  if (typeof href !== 'string') return false;
  const lower = href.toLowerCase();
  if (!lower.startsWith('https://') && !lower.startsWith('http://')) return false;
  try {
    return !SITE_HOSTS.includes(new URL(href).hostname.toLowerCase());
  } catch {
    return false;
  }
}
