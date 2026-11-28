import { describe, expect, it } from 'vitest';
import { parseSheetForm, parseName } from '@/lib/sheet-input';

const form = (entries: [string, string][]) => {
  const f = new FormData();
  for (const [k, v] of entries) f.append(k, v);
  return f;
};

describe('sheet form', () => {
  it('reads title, date, optional fields and slot rows, skipping blank rows', () => {
    const r = parseSheetForm(form([
      ['title', ' Spring fair '], ['eventDate', '2027-03-14'], ['eventTime', ''], ['place', 'Hall'], ['note', ''],
      ['slotLabel', 'Bake stall'], ['slotCapacity', '2'], ['slotLabel', ''], ['slotCapacity', '1'], ['slotLabel', 'Tidy up'], ['slotCapacity', '1'],
    ]));
    expect(r).toEqual({ ok: true, value: {
      title: 'Spring fair', eventDate: '2027-03-14', eventTime: null, place: 'Hall', note: null,
      slots: [{ label: 'Bake stall', capacity: 2 }, { label: 'Tidy up', capacity: 1 }],
    } });
  });

  it('explains what is missing in plain words', () => {
    const r = parseSheetForm(form([['title', ''], ['eventDate', 'soon'], ['slotLabel', ''], ['slotCapacity', '1']]));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.errors).toEqual(expect.arrayContaining(['Give the sheet a title.', 'Pick a date for the event.', 'Add at least one slot.']));
  });

  it('caps places per slot and the number of slots', () => {
    const many = Array.from({ length: 31 }, (_, i) => [['slotLabel', `S${i}`], ['slotCapacity', '1']] as [string, string][]).flat();
    expect(parseSheetForm(form([['title', 'x'], ['eventDate', '2027-01-01'], ...many])).ok).toBe(false);
    expect(parseSheetForm(form([['title', 'x'], ['eventDate', '2027-01-01'], ['slotLabel', 'a'], ['slotCapacity', '51']])).ok).toBe(false);
  });

  it('accepts a trimmed name of 1-40 characters', () => {
    expect(parseName('  Amira ')).toBe('Amira');
    expect(parseName('   ')).toBeNull();
    expect(parseName('x'.repeat(41))).toBeNull();
  });
});
