'use server';

import { redirect } from 'next/navigation';
import { db } from '@/db/client';
import { clientAddress } from '@/lib/request';
import { parseName, parseSheetForm } from '@/lib/sheet-input';
import { RateLimitError, cancelSignup, claimPlace, createSheet, removeSignup, swapSignup } from '@/lib/sheets';

export interface CreateState { errors: string[] }

export async function createSheetAction(_: CreateState, form: FormData): Promise<CreateState> {
  const parsed = parseSheetForm(form);
  if (!parsed.ok) return { errors: parsed.errors };
  let created;
  try {
    created = await createSheet(db(), parsed.value, await clientAddress());
  } catch (error) {
    if (error instanceof RateLimitError) return { errors: [error.message] };
    throw error;
  }
  redirect(`/m/${created.slug}/${created.manageToken}?new=1`);
}

export async function claimAction(slug: string, slotId: string, form: FormData) {
  const name = parseName(form.get('name'));
  if (!name) redirect(`/s/${slug}?error=name&slot=${slotId}#slot-${slotId}`);
  const result = await claimPlace(db(), slug, slotId, name);
  if (!result.ok) redirect(`/s/${slug}?error=${result.reason}&slot=${slotId}#slot-${slotId}`);
  redirect(`/s/${slug}/me/${result.token}?joined=1`);
}

export async function swapAction(slug: string, token: string, form: FormData) {
  const outcome = await swapSignup(db(), slug, token, String(form.get('slotId') ?? ''));
  redirect(`/s/${slug}/me/${token}?${outcome === 'moved' ? 'moved=1' : `error=${outcome}`}`);
}

export async function cancelAction(slug: string, token: string) {
  await cancelSignup(db(), slug, token);
  redirect(`/s/${slug}?cancelled=1`);
}

export async function removeAction(slug: string, manageToken: string, signupId: string) {
  await removeSignup(db(), slug, manageToken, signupId);
  redirect(`/m/${slug}/${manageToken}?removed=1`);
}
