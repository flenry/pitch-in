import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Pitch in: sign-up sheets for volunteers', template: '%s · Pitch in' },
  description: 'Free, ad-free sign-up sheets for school and club volunteers. Share one link; parents pick a slot and type their name.',
};

export const viewport: Viewport = {
  themeColor: [{ media: '(prefers-color-scheme: dark)', color: '#000000' }, { color: '#f5f5f7' }],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-grouped">{children}</body>
    </html>
  );
}
