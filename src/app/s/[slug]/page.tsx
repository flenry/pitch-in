import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/brand';
import { EventMeta } from '@/components/event-meta';
import { Notice } from '@/components/notice';
import { Places } from '@/components/places';
import { db } from '@/db/client';
import { Button, buttonVariants } from '@/factory/ui/button';
import { getPublicSheet } from '@/lib/sheets';
import { claimAction } from '../../actions';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sheet = await getPublicSheet(db(), (await params).slug);
  return { title: sheet ? sheet.title : 'Sheet not found', robots: { index: false } };
}

const errors: Record<string, string> = {
  full: 'Sorry, that slot just filled up. Please pick another one.',
  name: 'Please type your name (up to 40 characters).',
  'not-found': 'That slot no longer exists.',
};

export default async function SheetPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const sheet = await getPublicSheet(db(), slug);
  if (!sheet) notFound();
  const free = sheet.slots.reduce((n, s) => n + s.capacity - s.names.length, 0);

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl px-5 pb-16">
        <section className="space-y-2 pt-10 pb-6">
          <h1 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl [overflow-wrap:anywhere]">{sheet.title}</h1>
          <EventMeta {...sheet} />
          {sheet.note && <p className="max-w-[60ch] whitespace-pre-line pt-2">{sheet.note}</p>}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3 text-sm">
            <span className="text-muted-foreground">{free === 0 ? 'Every place is taken.' : `${free} place${free === 1 ? '' : 's'} still open. Pick one below.`}</span>
            <a className="font-medium text-primary underline-offset-4 hover:underline" href={`/s/${slug}/calendar.ics`} download>Add to calendar</a>
          </div>
        </section>

        {query.cancelled && <div className="mb-4"><Notice>Your place has been given up. Thanks for letting everyone know.</Notice></div>}

        <ol className="divide-y divide-border/50 border-y border-border/50">
          {sheet.slots.map((slot) => {
            const taken = slot.names.length;
            const open = taken < slot.capacity;
            const error = query.slot === slot.id && query.error ? errors[query.error] : undefined;
            return (
              <li key={slot.id} id={`slot-${slot.id}`} className="space-y-3 py-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{slot.label}</h2>
                  <Places taken={taken} capacity={slot.capacity} />
                </div>
                {taken > 0 && <p className="text-sm text-muted-foreground">{slot.names.join(', ')}</p>}
                {error && <Notice tone="error">{error}</Notice>}
                {open ? (
                  <form action={claimAction.bind(null, slug, slot.id)} className="flex gap-2">
                    <input name="name" required maxLength={40} autoComplete="given-name" placeholder="Your name" aria-label={`Your name for ${slot.label}`}
                      className="min-w-0 flex-1 rounded-md border border-border bg-accent px-3 py-2 placeholder:text-muted-foreground/70" />
                    <Button type="submit">Sign up</Button>
                  </form>
                ) : null}
              </li>
            );
          })}
        </ol>
        <p className="pt-8 text-sm text-muted-foreground">
          Organising something yourself? <Link className={buttonVariants({ variant: 'outline' }) + ' ml-1'} href="/">Make a sheet</Link>
        </p>
      </main>
    </>
  );
}
