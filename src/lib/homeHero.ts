type HeroEvent = { data: { status: string; date: Date } };

export function pickHeroEvents<T extends HeroEvent>(
  meetups: readonly T[]
): { upcoming: T | undefined; lastEvent: T | undefined } {
  const upcoming = meetups
    .filter((meetup) => meetup.data.status === 'upcoming')
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime())[0];

  const lastEvent = meetups
    .filter((meetup) => meetup.data.status === 'past')
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())[0];

  return { upcoming, lastEvent };
}
