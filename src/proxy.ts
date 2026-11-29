import { NextResponse, type NextRequest } from 'next/server';
import { db } from '@/db/client';
import { linkExists } from '@/lib/sheets';

/**
 * Unknown or retired sheet links are rewritten to a path no route matches, so Next.js serves the server-rendered
 * not-found page with HTTP 404. Calling notFound() inside these dynamic pages instead returns an empty HTML body
 * that only renders with JavaScript (vercel/next.js#99793, #100596); pages keep notFound() as a second line.
 */
export async function proxy(request: NextRequest) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();
  const parts = request.nextUrl.pathname.split('/').filter(Boolean);
  const [area, slug, third, fourth] = parts;
  let link: Parameters<typeof linkExists>[1] | undefined;
  if (area === 'm' && slug && third && parts.length === 3) link = { slug, manageToken: third };
  else if (area === 's' && slug && parts.length === 2) link = { slug };
  else if (area === 's' && slug && third === 'me' && fourth && parts.length === 4) link = { slug, signupToken: fourth };
  else if (area === 's' && slug && third === 'join' && fourth && parts.length === 4) link = { slug, slotId: fourth };
  if (!link || (await linkExists(db(), link))) return NextResponse.next();
  return NextResponse.rewrite(new URL('/link-not-found', request.url), { status: 404 });
}

export const config = { matcher: ['/m/:slug/:token', '/s/:slug', '/s/:slug/me/:token', '/s/:slug/join/:slot'] };
