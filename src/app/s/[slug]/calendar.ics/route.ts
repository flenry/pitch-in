import { db } from '@/db/client';
import { sheetCalendar } from '@/lib/ics';
import { origin } from '@/lib/request';
import { getPublicSheet } from '@/lib/sheets';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sheet = await getPublicSheet(db(), slug);
  if (!sheet) return new Response('Not found', { status: 404 });
  const filename = `${sheet.title.replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'event'}.ics`;
  return new Response(sheetCalendar(sheet, `${await origin()}/s/${slug}`), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `attachment; filename="${filename}"` },
  });
}
