import { and, asc, count, eq, gt, sql } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { sheets, signups, slots } from '@/db/schema';
import type { SheetInput } from './sheet-input';
import { hashToken, newSlug, newToken } from './tokens';

type Db = PostgresJsDatabase<Record<string, unknown>>;

export const CREATE_LIMIT_PER_HOUR = 10;

export class RateLimitError extends Error {
  constructor() {
    super(`You have made ${CREATE_LIMIT_PER_HOUR} sheets in the last hour. Please try again later.`);
  }
}

export interface PublicSlot { id: string; label: string; capacity: number; names: string[] }
export interface PublicSheet {
  slug: string;
  title: string;
  eventDate: string;
  eventTime: string | null;
  place: string | null;
  note: string | null;
  slots: PublicSlot[];
}
export interface OrganiserSheet extends Omit<PublicSheet, 'slots'> {
  slots: (Omit<PublicSlot, 'names'> & { signups: { id: string; name: string; createdAt: Date }[] })[];
}

/** Create a sheet; the creator (hashed client address) may create at most CREATE_LIMIT_PER_HOUR per hour. */
export async function createSheet(db: Db, input: SheetInput, creator: string): Promise<{ slug: string; manageToken: string }> {
  const creatorHash = hashToken(`creator:${creator}`);
  const manageToken = newToken();
  const slug = newSlug();
  await db.transaction(async (tx) => {
    // Serialize creations per creator so the hourly count cannot be raced.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${creatorHash}))`);
    const [recent] = await tx
      .select({ n: count() })
      .from(sheets)
      .where(and(eq(sheets.creatorHash, creatorHash), gt(sheets.createdAt, sql`now() - interval '1 hour'`)));
    if ((recent?.n ?? 0) >= CREATE_LIMIT_PER_HOUR) throw new RateLimitError();
    const [sheet] = await tx
      .insert(sheets)
      .values({ slug, manageTokenHash: hashToken(manageToken), creatorHash, title: input.title, eventDate: input.eventDate, eventTime: input.eventTime, place: input.place, note: input.note })
      .returning({ id: sheets.id });
    await tx.insert(slots).values(input.slots.map((s, position) => ({ sheetId: sheet!.id, position, label: s.label, capacity: s.capacity })));
  });
  return { slug, manageToken };
}

async function loadSheet(db: Db, slug: string) {
  const [sheet] = await db.select().from(sheets).where(eq(sheets.slug, slug)).limit(1);
  if (!sheet) return null;
  const slotRows = await db.select().from(slots).where(eq(slots.sheetId, sheet.id)).orderBy(asc(slots.position));
  const signupRows = await db
    .select({ id: signups.id, slotId: signups.slotId, name: signups.name, createdAt: signups.createdAt })
    .from(signups)
    .innerJoin(slots, eq(signups.slotId, slots.id))
    .where(eq(slots.sheetId, sheet.id))
    .orderBy(asc(signups.createdAt), asc(signups.id));
  const base = { slug: sheet.slug, title: sheet.title, eventDate: sheet.eventDate, eventTime: sheet.eventTime, place: sheet.place, note: sheet.note };
  return { sheet, base, slotRows, signupRows };
}

export async function getPublicSheet(db: Db, slug: string): Promise<PublicSheet | null> {
  const loaded = await loadSheet(db, slug);
  if (!loaded) return null;
  return {
    ...loaded.base,
    slots: loaded.slotRows.map((s) => ({
      id: s.id, label: s.label, capacity: s.capacity,
      names: loaded.signupRows.filter((r) => r.slotId === s.id).map((r) => r.name),
    })),
  };
}

export async function getOrganiserSheet(db: Db, slug: string, manageToken: string): Promise<OrganiserSheet | null> {
  const loaded = await loadSheet(db, slug);
  if (!loaded || loaded.sheet.manageTokenHash !== hashToken(manageToken)) return null;
  return {
    ...loaded.base,
    slots: loaded.slotRows.map((s) => ({
      id: s.id, label: s.label, capacity: s.capacity,
      signups: loaded.signupRows.filter((r) => r.slotId === s.id).map(({ id, name, createdAt }) => ({ id, name, createdAt })),
    })),
  };
}

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/**
 * Lock a slot of this sheet, then count its sign-ups. The count must be a separate statement after the lock:
 * a count inside the locking query uses the statement's snapshot from before the wait and overbooks.
 */
async function lockSlot(tx: Tx, slug: string, slotId: string) {
  const locked = await tx.execute<{ id: string; capacity: number }>(sql`
    select s.id, s.capacity from ${slots} s join ${sheets} sh on sh.id = s.sheet_id
    where s.id = ${slotId}::uuid and sh.slug = ${slug}
    for update of s`);
  const slot = locked[0];
  if (!slot) return null;
  const [taken] = await tx.select({ n: count() }).from(signups).where(eq(signups.slotId, slotId));
  return { ...slot, hasRoom: (taken?.n ?? 0) < slot.capacity };
}

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export async function claimPlace(db: Db, slug: string, slotId: string, name: string):
  Promise<{ ok: true; token: string } | { ok: false; reason: 'full' | 'not-found' }> {
  if (!isUuid(slotId)) return { ok: false, reason: 'not-found' };
  const token = newToken();
  return db.transaction(async (tx) => {
    const slot = await lockSlot(tx, slug, slotId);
    if (!slot) return { ok: false as const, reason: 'not-found' as const };
    if (!slot.hasRoom) return { ok: false as const, reason: 'full' as const };
    await tx.insert(signups).values({ slotId, name: name.trim(), tokenHash: hashToken(token) });
    return { ok: true as const, token };
  });
}

async function findSignup(db: Db | Tx, slug: string, token: string) {
  const [row] = await db
    .select({ id: signups.id, name: signups.name, slotId: signups.slotId })
    .from(signups)
    .innerJoin(slots, eq(signups.slotId, slots.id))
    .innerJoin(sheets, eq(slots.sheetId, sheets.id))
    .where(and(eq(signups.tokenHash, hashToken(token)), eq(sheets.slug, slug)))
    .limit(1);
  return row ?? null;
}

export async function getMySignup(db: Db, slug: string, token: string) {
  const signup = await findSignup(db, slug, token);
  if (!signup) return null;
  const sheet = await getPublicSheet(db, slug);
  return sheet ? { sheet, signup } : null;
}

export async function swapSignup(db: Db, slug: string, token: string, slotId: string): Promise<'moved' | 'same' | 'full' | 'not-found'> {
  if (!isUuid(slotId)) return 'not-found';
  return db.transaction(async (tx) => {
    const signup = await findSignup(tx, slug, token);
    if (!signup) return 'not-found';
    if (signup.slotId === slotId) return 'same';
    const slot = await lockSlot(tx, slug, slotId);
    if (!slot) return 'not-found';
    if (!slot.hasRoom) return 'full';
    await tx.update(signups).set({ slotId }).where(eq(signups.id, signup.id));
    return 'moved';
  });
}

export async function cancelSignup(db: Db, slug: string, token: string): Promise<boolean> {
  const signup = await findSignup(db, slug, token);
  if (!signup) return false;
  const deleted = await db.delete(signups).where(eq(signups.id, signup.id)).returning({ id: signups.id });
  return deleted.length === 1;
}

export async function removeSignup(db: Db, slug: string, manageToken: string, signupId: string): Promise<boolean> {
  if (!isUuid(signupId)) return false;
  const organiser = await getOrganiserSheet(db, slug, manageToken);
  if (!organiser?.slots.some((s) => s.signups.some((g) => g.id === signupId))) return false;
  const deleted = await db.delete(signups).where(eq(signups.id, signupId)).returning({ id: signups.id });
  return deleted.length === 1;
}

/** Cheap existence check for a public or private link, used before rendering (see src/proxy.ts). */
export async function linkExists(db: Db, link: { slug: string; manageToken?: string; signupToken?: string; slotId?: string }): Promise<boolean> {
  if (link.manageToken !== undefined) {
    const [row] = await db.select({ id: sheets.id }).from(sheets)
      .where(and(eq(sheets.slug, link.slug), eq(sheets.manageTokenHash, hashToken(link.manageToken)))).limit(1);
    return Boolean(row);
  }
  if (link.signupToken !== undefined) return (await findSignup(db, link.slug, link.signupToken)) !== null;
  if (link.slotId !== undefined) {
    if (!isUuid(link.slotId)) return false;
    const [row] = await db.select({ id: slots.id }).from(slots).innerJoin(sheets, eq(slots.sheetId, sheets.id))
      .where(and(eq(sheets.slug, link.slug), eq(slots.id, link.slotId))).limit(1);
    return Boolean(row);
  }
  const [row] = await db.select({ id: sheets.id }).from(sheets).where(eq(sheets.slug, link.slug)).limit(1);
  return Boolean(row);
}
