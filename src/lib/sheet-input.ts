import { z } from 'zod';

export const MAX_SLOTS = 30;
export const MAX_PLACES = 50;

export interface SheetInput {
  title: string;
  eventDate: string;
  eventTime: string | null;
  place: string | null;
  note: string | null;
  slots: { label: string; capacity: number }[];
}

const optional = (max: number) => z.string().trim().max(max).transform((v) => (v === '' ? null : v));

const sheetSchema = z.object({
  title: z.string().trim().min(1, 'Give the sheet a title.').max(80, 'Keep the title under 80 characters.'),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date for the event.'),
  eventTime: z.string().trim().regex(/^(\d{2}:\d{2})?$/, 'Pick a time, or leave it empty.').transform((v) => (v === '' ? null : v)),
  place: optional(80),
  note: optional(500),
  slots: z
    .array(z.object({
      label: z.string().min(1).max(60, 'Keep slot names under 60 characters.'),
      capacity: z.number().int('Places must be a whole number.').min(1, 'Each slot needs at least 1 place.').max(MAX_PLACES, `A slot can have at most ${MAX_PLACES} places.`),
    }))
    .min(1, 'Add at least one slot.')
    .max(MAX_SLOTS, `A sheet can have at most ${MAX_SLOTS} slots.`),
});

/** Parse the create-sheet form. Slot rows come as repeated slotLabel/slotCapacity fields; blank rows are skipped. */
export function parseSheetForm(form: FormData): { ok: true; value: SheetInput } | { ok: false; errors: string[] } {
  const labels = form.getAll('slotLabel').map((v) => String(v).trim());
  const capacities = form.getAll('slotCapacity').map((v) => String(v).trim());
  const slots = labels
    .map((label, i) => ({ label, capacity: Number(capacities[i] ?? '1') }))
    .filter((s) => s.label !== '');
  const result = sheetSchema.safeParse({
    title: String(form.get('title') ?? ''),
    eventDate: String(form.get('eventDate') ?? ''),
    eventTime: String(form.get('eventTime') ?? ''),
    place: String(form.get('place') ?? ''),
    note: String(form.get('note') ?? ''),
    slots,
  });
  if (result.success) return { ok: true, value: result.data };
  return { ok: false, errors: [...new Set(result.error.issues.map((i) => i.message))] };
}

/** A volunteer's name as shown on the sheet: trimmed, 1-40 characters. */
export function parseName(raw: unknown): string | null {
  const name = String(raw ?? '').trim().replace(/\s+/g, ' ');
  return name.length >= 1 && name.length <= 40 ? name : null;
}
