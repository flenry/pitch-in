import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/brand';
import { CopyLink } from '@/components/copy-link';
import { EventMeta } from '@/components/event-meta';
import { Notice } from '@/components/notice';
import { Places } from '@/components/places';
import { db } from '@/db/client';
import { buttonVariants } from '@/factory/ui/button';
import { origin } from '@/lib/request';
import { getOrganiserSheet } from '@/lib/sheets';
import { removeAction } from '../../../actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Organiser view', robots: { index: false } };

type Props = { params: Promise<{ slug: string; token: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function Organiser({ params, searchParams }: Props) {
  const { slug, token } = await params;
  const query = await searchParams;
  const sheet = await getOrganiserSheet(db(), slug, token);
  if (!sheet) notFound();
  const base = await origin();
  const total = sheet.slots.reduce((n, s) => n + s.signups.length, 0);
  const places = sheet.slots.reduce((n, s) => n + s.capacity, 0);

  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl space-y-8 px-5 pt-10 pb-16">
        <section className="space-y-2">
          <p className="text-sm font-medium text-primary">Organiser view</p>
          <h1 className="font-serif text-3xl leading-tight tracking-tight [overflow-wrap:anywhere]">{sheet.title}</h1>
          <EventMeta {...sheet} />
          <p className="text-sm text-muted-foreground tabular-nums">{total} of {places} places filled</p>
        </section>
        {query.new && <Notice>Your sheet is ready. Send the share link to parents, and bookmark this page: it is the only way back to the organiser view.</Notice>}
        {query.removed && <Notice>Removed. That place is open again.</Notice>}

        <div className="space-y-6">
          <CopyLink label="Share link for parents" url={`${base}/s/${slug}`} hint="Paste it into the class chat or newsletter." />
          <CopyLink label="Your organiser link (keep private)" url={`${base}/m/${slug}/${token}`} hint="Anyone with this link can remove sign-ups." />
        </div>

        <section className="space-y-1">
          <h2 className="text-lg font-semibold">Who’s coming</h2>
          <ol className="divide-y divide-border/50 border-y border-border/50">
            {sheet.slots.map((slot) => (
              <li key={slot.id} className="space-y-3 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-semibold [overflow-wrap:anywhere]">{slot.label}</h3>
                  <Places taken={slot.signups.length} capacity={slot.capacity} />
                </div>
                {slot.signups.length === 0 ? <p className="text-sm text-muted-foreground">Nobody yet.</p> : (
                  <ul className="space-y-1">
                    {slot.signups.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-3">
                        <span className="[overflow-wrap:anywhere]">{s.name}</span>
                        <form action={removeAction.bind(null, slug, token, s.id)}>
                          <button type="submit" aria-label={`Remove ${s.name} from ${slot.label}`} className="rounded px-2 py-1 text-sm text-muted-foreground hover:text-[var(--danger)]">Remove</button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
        <Link className={buttonVariants({ variant: 'outline' })} href={`/s/${slug}`}>Open the parents’ view</Link>
      </main>
    </>
  );
}
