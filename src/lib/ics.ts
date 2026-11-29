export interface CalendarSheet {
  slug: string;
  title: string;
  eventDate: string;
  eventTime: string | null;
  place: string | null;
  note: string | null;
}

const escape = (text: string) => text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const compactDate = (date: string) => date.replaceAll('-', '');
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function nextDay(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** RFC 5545 calendar file for a sheet's event. Times are floating local times, as the organiser typed them. */
export function sheetCalendar(sheet: CalendarSheet, shareUrl: string, now = new Date()): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//pitch-in//sign-up sheets//EN', 'BEGIN:VEVENT', `UID:${sheet.slug}@pitch-in.cedr1c.dev`, `DTSTAMP:${stamp(now)}`];
  if (sheet.eventTime) {
    // Floating local times; arithmetic in UTC only to carry a late start past midnight. Default block: 2 hours.
    const [h, m] = sheet.eventTime.split(':').map(Number) as [number, number];
    const start = new Date(`${sheet.eventDate}T00:00:00Z`);
    start.setUTCHours(h, m, 0, 0);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const local = (d: Date) => d.toISOString().slice(0, 19).replace(/[-:]/g, '');
    lines.push(`DTSTART:${local(start)}`, `DTEND:${local(end)}`);
  } else {
    lines.push(`DTSTART;VALUE=DATE:${compactDate(sheet.eventDate)}`, `DTEND;VALUE=DATE:${compactDate(nextDay(sheet.eventDate))}`);
  }
  lines.push(`SUMMARY:${escape(sheet.title)}`);
  if (sheet.place) lines.push(`LOCATION:${escape(sheet.place)}`);
  lines.push(`DESCRIPTION:${escape([sheet.note, `Sign-up sheet: ${shareUrl}`].filter(Boolean).join('\n'))}`, `URL:${shareUrl}`, 'END:VEVENT', 'END:VCALENDAR');
  return lines.map((l) => `${l}\r\n`).join('');
}
