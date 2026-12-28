import { describe, test, expect } from 'vitest';
import { generateSlug } from './slug';

// Event files give the date as a day with no time. It is read as midnight
// UTC and formatted in UTC, so the slug is the same in every time zone.
const DATE = '2026-11-23';

describe('generateSlug', () => {
  test('prefixes the slug with the event date', () => {
    expect(generateSlug(DATE, 'London.js @ Slack')).toBe('2026-11-23-londonjs-slack');
  });

  test('trims surrounding spaces and hyphens and collapses inner whitespace', () => {
    expect(generateSlug(DATE, '  --Hello,   World!--  ')).toBe('2026-11-23-hello-world');
  });

  test('keeps digits and existing hyphens', () => {
    expect(generateSlug(DATE, 'Node 24 & Bun-1.2')).toBe('2026-11-23-node-24-bun-12');
  });

  test('keeps underscores, which count as word characters', () => {
    expect(generateSlug(DATE, 'Snake_case Talk')).toBe('2026-11-23-snake_case-talk');
  });
});
