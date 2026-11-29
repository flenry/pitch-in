import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header, Page } from '@/components/brand';
import { CopyLink } from '@/components/copy-link';
import { eventLine } from '@/components/event-meta';
import { Places } from '@/components/places';
import { db } from '@/db/client';
import { Group, Row } from '@/factory/ui/group';
import { Notice } from '@/factory/ui/notice';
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
  const filled = sheet.slots.reduce((n, s) => n + s.signups.length, 0);
  const places = sheet.slots.reduce((n, s) => n + s.capacity, 0);

  return (
    <>
      <Header />
      <Page>
        <div className="mx-auto max-w-[560px] space-y-8">
          <section>
            <p className="text-[14px] font-bold text-link">Organiser view</p>
            <h1 className="mt-1 text-[34px] leading-tight font-extrabold tracking-[-0.025em] [overflow-wrap:anywhere]">{sheet.title}</h1>
            <p className="mt-2 text-[17px] text-muted-foreground">{eventLine(sheet)}</p>
            <div className="mt-5">
              <div className="flex justify-between text-[15px]"><span>{filled} of {places} places filled</span><span className="text-muted-foreground tabular-nums">{places ? Math.round((filled / places) * 100) : 0}%</span></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fill"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${places ? (filled / places) * 100 : 0}%` }} /></div>
            </div>
          </section>

          {query.new && <Notice tone="success">Your sheet is ready. Send the share link to parents, and bookmark this page: it’s the only way back to the organiser view.</Notice>}
          {query.removed && <Notice>Removed. That place is open again.</Notice>}

          <Group title="Links" footer="Anyone with the organiser link can remove sign-ups, so keep it to yourself.">
            <CopyLink label="Share link for parents" url={`${base}/s/${slug}`} />
            <CopyLink label="Your organiser link" url={`${base}/m/${slug}/${token}`} />
          </Group>

          {sheet.slots.map((slot) => (
            <Group key={slot.id} title={<span className="flex items-center justify-between normal-case tracking-normal"><span className="uppercase tracking-wide">{slot.label}</span><Places taken={slot.signups.length} capacity={slot.capacity} /></span>}>
              {slot.signups.length === 0 ? <Row><span className="text-[15px] text-muted-foreground">Nobody yet</span></Row> : slot.signups.map((s) => (
                <Row key={s.id} trailing={
                  <form action={removeAction.bind(null, slug, token, s.id)}>
                    <button type="submit" aria-label={`Remove ${s.name} from ${slot.label}`} className="inline-flex min-h-11 items-center text-[15px] text-destructive hover:underline underline-offset-4">Remove</button>
                  </form>
                }>
                  <span className="text-[17px] [overflow-wrap:anywhere]">{s.name}</span>
                </Row>
              ))}
            </Group>
          ))}

          <div className="text-center"><Link className="inline-flex min-h-11 items-center inline-flex min-h-11 items-center text-[15px] text-link hover:underline underline-offset-4" href={`/s/${slug}`}>Open the Parents’ View</Link></div>
        </div>
      </Page>
    </>
  );
}
