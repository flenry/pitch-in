import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header, Page } from '@/components/brand';
import { eventLine } from '@/components/event-meta';
import { db } from '@/db/client';
import { Button } from '@/factory/ui/button';
import { Input, Label } from '@/factory/ui/field';
import { Notice } from '@/factory/ui/notice';
import { getPublicSheet } from '@/lib/sheets';
import { claimAction } from '../../../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sign up', robots: { index: false } };

type Props = { params: Promise<{ slug: string; slotId: string }>; searchParams: Promise<Record<string, string | undefined>> };

const errors: Record<string, string> = {
  full: 'Sorry, this slot just filled up. Please pick another one.',
  name: 'Please type your name (up to 40 characters).',
  'not-found': 'That slot no longer exists.',
};

export default async function JoinSlot({ params, searchParams }: Props) {
  const { slug, slotId } = await params;
  const { error } = await searchParams;
  const sheet = await getPublicSheet(db(), slug);
  const slot = sheet?.slots.find((s) => s.id === slotId);
  if (!sheet || !slot) notFound();
  const full = slot.names.length >= slot.capacity;

  return (
    <>
      <Header />
      <Page>
        <div className="mx-auto max-w-[420px]">
          <Link href={`/s/${slug}`} className="inline-flex min-h-11 items-center text-[15px] text-link hover:underline underline-offset-4">‹ {sheet.title}</Link>
          <h1 className="mt-6 text-[34px] leading-tight font-extrabold tracking-[-0.025em] [overflow-wrap:anywhere]">{slot.label}</h1>
          <p className="mt-2 text-[17px] text-muted-foreground">{eventLine(sheet)}</p>
          {error && errors[error] && <Notice tone="error" className="mt-6">{errors[error]}</Notice>}
          {full ? (
            <Notice className="mt-8">This slot is full. <Link href={`/s/${slug}`} className="inline-flex min-h-11 items-center text-link">Pick another one</Link>.</Notice>
          ) : (
            <form action={claimAction.bind(null, slug, slot.id)} className="mt-8 space-y-5">
              <div>
                <Label htmlFor="name">Your name</Label>
                <Input id="name" name="name" required maxLength={40} autoComplete="name" autoFocus placeholder="e.g. Amira K." />
                <p className="mt-2 text-[13px] text-muted-foreground">Shown on the sheet so others know who’s coming.</p>
              </div>
              <Button type="submit" size="lg" className="w-full">Sign Up</Button>
            </form>
          )}
        </div>
      </Page>
    </>
  );
}
