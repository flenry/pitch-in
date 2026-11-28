import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header, Page } from '@/components/brand';
import { eventLine } from '@/components/event-meta';
import { Places } from '@/components/places';
import { db } from '@/db/client';
import { buttonVariants } from '@/factory/ui/button';
import { Group, Row } from '@/factory/ui/group';
import { Notice } from '@/factory/ui/notice';
import { getPublicSheet } from '@/lib/sheets';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sheet = await getPublicSheet(db(), (await params).slug);
  return { title: sheet ? sheet.title : 'Sheet not found', robots: { index: false } };
}

export default async function SheetPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const sheet = await getPublicSheet(db(), slug);
  if (!sheet) notFound();
  const open = sheet.slots.reduce((n, s) => n + s.capacity - s.names.length, 0);

  return (
    <>
      <Header />
      <Page>
        <section className="pb-8">
          <h1 className="text-[34px] leading-tight font-semibold tracking-[-0.025em] [overflow-wrap:anywhere] sm:text-[40px]">{sheet.title}</h1>
          <p className="mt-2 text-[17px] text-muted-foreground">{eventLine(sheet)}</p>
          {sheet.note && <p className="mt-4 max-w-[60ch] text-[17px] whitespace-pre-line">{sheet.note}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px]">
            <span className="text-muted-foreground">{open === 0 ? 'Every place is taken.' : `${open} ${open === 1 ? 'place' : 'places'} still open`}</span>
            <a className="text-primary hover:underline underline-offset-4" href={`/s/${slug}/calendar.ics`} download>Add to Calendar</a>
          </div>
        </section>

        {query.cancelled && <Notice className="mb-6">Your place has been given up. Thanks for letting everyone know.</Notice>}

        <Group title="Pick a slot">
          {sheet.slots.map((slot) => {
            const full = slot.names.length >= slot.capacity;
            return (
              <Row key={slot.id} id={`slot-${slot.id}`} className="py-3.5" trailing={
                full ? null : (
                  <Link href={`/s/${slug}/join/${slot.id}`} aria-label={`Sign up for ${slot.label}`}
                    className={buttonVariants({ variant: 'secondary', size: 'sm' }) + ' text-primary'}>Sign Up</Link>
                )
              }>
                <p className="text-[17px] font-medium [overflow-wrap:anywhere]">{slot.label}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <Places taken={slot.names.length} capacity={slot.capacity} />
                  {slot.names.length > 0 && <span className="text-[15px] text-muted-foreground [overflow-wrap:anywhere]">{slot.names.join(', ')}</span>}
                </div>
              </Row>
            );
          })}
        </Group>
      </Page>
    </>
  );
}
