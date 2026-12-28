import { describe, test, expect } from 'vitest';
import { pickHeroEvents } from './homeHero';

const event = (id: string, status: 'upcoming' | 'past', date: string) => ({
  id,
  data: { status, date: new Date(date) },
});

describe('pickHeroEvents', () => {
  test('returns undefined for both when there are no events', () => {
    expect(pickHeroEvents([])).toEqual({ upcoming: undefined, lastEvent: undefined });
  });

  test('returns only lastEvent when there are past events only', () => {
    const past = event('a', 'past', '2026-01-10');
    const result = pickHeroEvents([past]);
    expect(result.upcoming).toBeUndefined();
    expect(result.lastEvent).toBe(past);
  });

  test('returns the single upcoming event and no lastEvent', () => {
    const next = event('a', 'upcoming', '2027-02-01');
    const result = pickHeroEvents([next]);
    expect(result.upcoming).toBe(next);
    expect(result.lastEvent).toBeUndefined();
  });

  test('picks the soonest when there are two upcoming events', () => {
    const later = event('later', 'upcoming', '2027-06-01');
    const sooner = event('sooner', 'upcoming', '2027-03-01');
    expect(pickHeroEvents([later, sooner]).upcoming).toBe(sooner);
  });

  test('picks the most recent when there are several past events', () => {
    const oldest = event('oldest', 'past', '2025-05-01');
    const newest = event('newest', 'past', '2026-11-23');
    const middle = event('middle', 'past', '2026-03-01');
    expect(pickHeroEvents([oldest, newest, middle]).lastEvent).toBe(newest);
  });

  test('does not reorder the input array', () => {
    const input = [
      event('b', 'past', '2026-03-01'),
      event('c', 'upcoming', '2027-06-01'),
      event('a', 'past', '2026-11-23'),
      event('d', 'upcoming', '2027-03-01'),
    ];
    const before = input.map((item) => item.id);
    pickHeroEvents(input);
    expect(input.map((item) => item.id)).toEqual(before);
  });
});
