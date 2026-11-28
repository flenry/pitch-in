import { sql } from 'drizzle-orm';
import { check, date, index, integer, pgTable, text, time, timestamp, uuid } from 'drizzle-orm/pg-core';

/** A sign-up sheet. `slug` is the public share key; the organiser key is stored only as a hash. */
export const sheets = pgTable('sheets', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  manageTokenHash: text('manage_token_hash').notNull(),
  title: text('title').notNull(),
  eventDate: date('event_date', { mode: 'string' }).notNull(),
  eventTime: time('event_time'),
  place: text('place'),
  note: text('note'),
  creatorHash: text('creator_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('sheets_creator_created_idx').on(t.creatorHash, t.createdAt)]);

export const slots = pgTable('slots', {
  id: uuid('id').primaryKey().defaultRandom(),
  sheetId: uuid('sheet_id').notNull().references(() => sheets.id, { onDelete: 'cascade' }),
  position: integer('position').notNull(),
  label: text('label').notNull(),
  capacity: integer('capacity').notNull(),
}, (t) => [
  index('slots_sheet_idx').on(t.sheetId),
  check('slots_capacity_positive', sql`${t.capacity} between 1 and 50`),
]);

/** One claimed place. The parent's private key is stored only as a hash. */
export const signups = pgTable('signups', {
  id: uuid('id').primaryKey().defaultRandom(),
  slotId: uuid('slot_id').notNull().references(() => slots.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('signups_slot_idx').on(t.slotId)]);
