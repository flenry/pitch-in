import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/brand';
import { CopyLink } from '@/components/copy-link';
import { EventMeta } from '@/components/event-meta';
import { Notice } from '@/components/notice';
import { db } from '@/db/client';
import { Button, buttonVariants } from '@/factory/ui/button';
import { origin } from '@/lib/request';
import { getMySignup } from '@/lib/sheets';
import { cancelAction, swapAction } from '../../../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Your place', robots: { index: false } };

type Props = { params: Promise<{ slug: string; token: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function MyPlace({ params, searchParams }: Props) {
  const { slug, token } = await params;
  const query = await searchParams;
  const mine = await getMySignup(db(), slug, token);
  if (!mine) notFound();
  const { sheet, signup } = mine;
  const current = sheet.slots.find((s) => s.id === signup.slotId)!;
  const others = sheet.slots.filter((s) => s.id !== signup.slotId && s.names.length < s.capacity);
  const self = `${await origin()}/s/${slug}/me/${token}`;

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl space-y-8 px-5 pt-10 pb-16">
        <section className="space-y-2">
          <p className="text-sm text-muted-foreground">{sheet.title}</p>
          <h1 className="font-serif text-3xl leading-tight tracking-tight [overflow-wrap:anywhere]">
            {signup.name}, you’re down for <span className="text-primary">{current.label}</span>.
          </h1>
          <EventMeta {...sheet} />
        </section>
        {query.joined && <Notice>Thanks for pitching in! Keep this page’s link if you might need to change your plans.</Notice>}
        {query.moved && <Notice>Done: you’ve moved to {current.label}.</Notice>}
        {query.error === 'full' && <Notice tone="error">That slot just filled up, so you’re still down for {current.label}.</Notice>}

        <CopyLink label="Your private link" url={self} hint="Only people with this link can change or cancel your place. It isn’t shown on the sheet." />

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Change of plans?</h2>
          {others.length > 0 ? (
            <form action={swapAction.bind(null, slug, token)} className="flex flex-wrap gap-2">
              <label htmlFor="slotId" className="sr-only">Move to</label>
              <select id="slotId" name="slotId" className="min-w-0 flex-1 rounded-md border border-border bg-accent px-3 py-2">
                {others.map((s) => <option key={s.id} value={s.id}>{s.label} ({s.capacity - s.names.length} left)</option>)}
              </select>
              <Button type="submit" variant="outline">Swap to this slot</Button>
            </form>
          ) : <p className="text-sm text-muted-foreground">Every other slot is full right now.</p>}
          <form action={cancelAction.bind(null, slug, token)}>
            <Button type="submit" variant="outline" className="text-[var(--danger)]">I can’t make it: give up my place</Button>
          </form>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link className={buttonVariants({ variant: 'outline' })} href={`/s/${slug}`}>See the whole sheet</Link>
          <a className={buttonVariants({ variant: 'outline' })} href={`/s/${slug}/calendar.ics`} download>Add to calendar</a>
        </div>
      </main>
    </>
  );
}
