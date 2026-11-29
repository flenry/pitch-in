import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header, Page } from '@/components/brand';
import { CopyLink } from '@/components/copy-link';
import { eventLine } from '@/components/event-meta';
import { db } from '@/db/client';
import { Button } from '@/factory/ui/button';
import { Select } from '@/factory/ui/field';
import { Group, Row } from '@/factory/ui/group';
import { Notice } from '@/factory/ui/notice';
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
      <Page>
        <div className="mx-auto max-w-[520px] space-y-8">
          <section className="text-center">
            <svg viewBox="0 0 60 60" className="mx-auto size-16" aria-hidden="true"><circle cx="31" cy="31" r="27" fill="var(--outline)" /><circle cx="28" cy="28" r="27" fill="var(--highlight)" stroke="var(--outline)" strokeWidth="2.5" /><path d="M17 29l7.5 7.5L40 21" fill="none" stroke="#2b1d12" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <p className="mt-5 text-[17px] text-muted-foreground">{signup.name}, you’re down for</p>
            <h1 className="mt-1 text-[34px] leading-tight font-extrabold tracking-[-0.025em] [overflow-wrap:anywhere]">{current.label}</h1>
            <p className="mt-2 text-[17px] text-muted-foreground">{sheet.title} · {eventLine(sheet)}</p>
          </section>

          {query.joined && <Notice tone="success">Thanks for pitching in. Keep this page’s link in case your plans change.</Notice>}
          {query.moved && <Notice tone="success">Done. You’ve moved to {current.label}.</Notice>}
          {query.error === 'full' && <Notice tone="error">That slot just filled up, so you’re still down for {current.label}.</Notice>}

          <Group title="Your link" footer="Only people with this link can change or cancel your place.">
            <CopyLink label="Private link to this page" url={self} />
          </Group>

          <Group title="Change of plans">
            {others.length > 0 ? (
              <Row>
                <form action={swapAction.bind(null, slug, token)} className="flex gap-2 py-1">
                  <label htmlFor="slotId" className="sr-only">Move to</label>
                  <Select id="slotId" name="slotId" className="min-w-0 flex-1">
                    {others.map((s) => <option key={s.id} value={s.id}>{s.label} ({s.capacity - s.names.length} open)</option>)}
                  </Select>
                  <Button type="submit" variant="secondary">Swap</Button>
                </form>
              </Row>
            ) : <Row><span className="text-[15px] text-muted-foreground">Every other slot is full right now.</span></Row>}
            <Row>
              <form action={cancelAction.bind(null, slug, token)}>
                <button type="submit" className="inline-flex min-h-11 items-center text-[17px] text-destructive hover:underline underline-offset-4">I Can’t Make It</button>
              </form>
            </Row>
          </Group>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[15px]">
            <Link className="inline-flex min-h-11 items-center text-link hover:underline underline-offset-4" href={`/s/${slug}`}>See the Whole Sheet</Link>
            <a className="inline-flex min-h-11 items-center text-link hover:underline underline-offset-4" href={`/s/${slug}/calendar.ics`} download>Add to Calendar</a>
          </div>
        </div>
      </Page>
    </>
  );
}
