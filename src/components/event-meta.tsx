export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`));
}

export function eventLine({ eventDate, eventTime, place }: { eventDate: string; eventTime: string | null; place: string | null }) {
  return [formatEventDate(eventDate), eventTime?.slice(0, 5), place].filter(Boolean).join(' · ');
}
