import { formatInTimeZone } from 'date-fns-tz';

export const generateSlug = (dateStr: string, title: string): string => {
  const date = new Date(dateStr);
  const formattedDate = formatInTimeZone(date, 'UTC', 'yyyy-MM-dd');
  const titleSlug = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '');

  return `${formattedDate}-${titleSlug}`;
};
