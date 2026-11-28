export function formatEventDate(date: string): string {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`));
}

export function EventMeta({ eventDate, eventTime, place }: { eventDate: string; eventTime: string | null; place: string | null }) {
  const parts = [formatEventDate(eventDate), eventTime?.slice(0, 5), place].filter(Boolean);
  return <p className="text-muted-foreground">{parts.join(' · ')}</p>;
}
