import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import {
  CREATE_LIMIT_PER_HOUR, RateLimitError, cancelSignup, claimPlace, createSheet, getMySignup,
  getOrganiserSheet, getPublicSheet, removeSignup, swapSignup,
} from '@/lib/sheets';

// Runs against a real Postgres (CI provides DATABASE_URL; locally `docker compose up -d`).
const url = process.env.DATABASE_URL;
const client = url ? postgres(url, { max: 12 }) : undefined;
const db = client ? drizzle(client) : undefined;

const input = (title = 'Spring fair') => ({
  title, eventDate: '2027-03-14', eventTime: '10:00', place: 'School hall', note: null,
  slots: [{ label: 'Bake stall', capacity: 2 }, { label: 'Tidy up', capacity: 1 }],
});
let creator = 0;
const newCreator = () => `test-${process.pid}-${Date.now()}-${creator++}`;

describe.skipIf(!url)('sheets against Postgres', () => {
  beforeAll(async () => { await migrate(db!, { migrationsFolder: 'drizzle' }); });
  afterAll(async () => { await client?.end(); });

  it('G1/G2: creates a sheet, a parent claims a place and sees it on the share page', async () => {
    const { slug, manageToken } = await createSheet(db!, input(), newCreator());
    expect(manageToken.length).toBeGreaterThanOrEqual(40);
    const sheet = (await getPublicSheet(db!, slug))!;
    expect(sheet.title).toBe('Spring fair');
    expect(sheet.slots.map((s) => [s.label, s.capacity, s.names.length])).toEqual([['Bake stall', 2, 0], ['Tidy up', 1, 0]]);

    const claim = await claimPlace(db!, slug, sheet.slots[0]!.id, '  Amira  ');
    expect(claim.ok).toBe(true);
    const after = (await getPublicSheet(db!, slug))!;
    expect(after.slots[0]!.names).toEqual(['Amira']);
    if (!claim.ok) return;
    const mine = (await getMySignup(db!, slug, claim.token))!;
    expect(mine.signup).toMatchObject({ name: 'Amira', slotId: sheet.slots[0]!.id });
  });

  it('G3: a full slot refuses, and 10 simultaneous claims on 3 places give exactly 3', async () => {
    const { slug } = await createSheet(db!, { ...input(), slots: [{ label: 'Gate duty', capacity: 3 }, { label: 'Solo', capacity: 1 }] }, newCreator());
    const sheet = (await getPublicSheet(db!, slug))!;
    const [gate, solo] = sheet.slots;
    expect((await claimPlace(db!, slug, solo!.id, 'A')).ok).toBe(true);
    expect(await claimPlace(db!, slug, solo!.id, 'B')).toEqual({ ok: false, reason: 'full' });

    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => claimPlace(db!, slug, gate!.id, `P${i}`)));
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    expect((await getPublicSheet(db!, slug))!.slots[0]!.names).toHaveLength(3);
  });

  it('G4: swaps into a slot with room, refuses a full one, and cancels', async () => {
    const { slug } = await createSheet(db!, input(), newCreator());
    const [bake, tidy] = (await getPublicSheet(db!, slug))!.slots;
    const amira = await claimPlace(db!, slug, bake!.id, 'Amira');
    const ben = await claimPlace(db!, slug, tidy!.id, 'Ben');
    if (!amira.ok || !ben.ok) throw new Error('setup');
    expect(await swapSignup(db!, slug, amira.token, tidy!.id)).toBe('full');
    expect(await cancelSignup(db!, slug, ben.token)).toBe(true);
    expect(await swapSignup(db!, slug, amira.token, tidy!.id)).toBe('moved');
    const sheet = (await getPublicSheet(db!, slug))!;
    expect(sheet.slots.map((s) => s.names)).toEqual([[], ['Amira']]);
    expect(await cancelSignup(db!, slug, amira.token)).toBe(true);
    expect((await getPublicSheet(db!, slug))!.slots.map((s) => s.names)).toEqual([[], []]);
    expect(await getMySignup(db!, slug, amira.token)).toBeNull();
  });

  it('G5: the organiser sees and removes sign-ups; wrong keys see nothing', async () => {
    const { slug, manageToken } = await createSheet(db!, input(), newCreator());
    const [bake] = (await getPublicSheet(db!, slug))!.slots;
    const claim = await claimPlace(db!, slug, bake!.id, 'Chloe');
    if (!claim.ok) throw new Error('setup');
    const organiser = (await getOrganiserSheet(db!, slug, manageToken))!;
    const entry = organiser.slots[0]!.signups[0]!;
    expect(entry.name).toBe('Chloe');
    expect(await getOrganiserSheet(db!, slug, 'wrong-token')).toBeNull();
    expect(await getOrganiserSheet(db!, slug, claim.token)).toBeNull();
    expect(await getMySignup(db!, slug, manageToken)).toBeNull();
    expect(await removeSignup(db!, slug, 'wrong-token', entry.id)).toBe(false);
    expect(await removeSignup(db!, slug, manageToken, entry.id)).toBe(true);
    expect((await getPublicSheet(db!, slug))!.slots[0]!.names).toEqual([]);
  });

  it('G7: one creator is limited per hour', async () => {
    const who = newCreator();
    for (let i = 0; i < CREATE_LIMIT_PER_HOUR; i++) await createSheet(db!, input(`Sheet ${i}`), who);
    await expect(createSheet(db!, input('One too many'), who)).rejects.toBeInstanceOf(RateLimitError);
    await expect(createSheet(db!, input('Someone else'), newCreator())).resolves.toBeTruthy();
  });

  it('rejects unknown slugs and slots from another sheet', async () => {
    const one = await createSheet(db!, input(), newCreator());
    const two = await createSheet(db!, input(), newCreator());
    const otherSlot = (await getPublicSheet(db!, two.slug))!.slots[0]!.id;
    expect(await getPublicSheet(db!, 'nope-nope')).toBeNull();
    expect(await claimPlace(db!, one.slug, otherSlot, 'X')).toEqual({ ok: false, reason: 'not-found' });
  });
});
