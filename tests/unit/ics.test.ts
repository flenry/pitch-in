import { describe, expect, it } from 'vitest';
import { sheetCalendar } from '@/lib/ics';

describe('calendar file', () => {
  it('is an all-day VEVENT when there is no time', () => {
    const ics = sheetCalendar({ slug: 'abc', title: 'Spring fair, hall', eventDate: '2027-03-14', eventTime: null, place: 'Hall; B', note: null }, 'https://pitch-in.cedr1c.dev/s/abc', new Date('2027-01-01T00:00:00Z'));
    expect(ics).toContain('BEGIN:VCALENDAR\r\n');
    expect(ics).toContain('DTSTART;VALUE=DATE:20270314\r\n');
    expect(ics).toContain('DTEND;VALUE=DATE:20270315\r\n');
    expect(ics).toContain('SUMMARY:Spring fair\\, hall\r\n');
    expect(ics).toContain('LOCATION:Hall\\; B\r\n');
    expect(ics).toContain('UID:abc@pitch-in.cedr1c.dev\r\n');
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('uses a floating local start time with a two-hour block when a time is set', () => {
    const ics = sheetCalendar({ slug: 'abc', title: 'Trip', eventDate: '2027-03-14', eventTime: '09:30:00', place: null, note: null }, 'https://x/s/abc', new Date('2027-01-01T00:00:00Z'));
    expect(ics).toContain('DTSTART:20270314T093000\r\n');
    expect(ics).toContain('DTEND:20270314T113000\r\n');
  });

  it('rolls a late start into the next day so the end is always after the start', () => {
    const ics = sheetCalendar({ slug: 'abc', title: 'Late', eventDate: '2030-12-31', eventTime: '23:30:00', place: null, note: null }, 'https://x/s/abc', new Date('2027-01-01T00:00:00Z'));
    expect(ics).toContain('DTSTART:20301231T233000\r\n');
    expect(ics).toContain('DTEND:20310101T013000\r\n');
  });
});
