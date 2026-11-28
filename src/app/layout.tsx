import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Pitch in: volunteer sign-up sheets', template: '%s · Pitch in' },
  description: 'Free, ad-free sign-up sheets for school and club volunteers. Share one link; parents tap a slot and type their name.',
};

export const viewport: Viewport = { themeColor: '#12170f', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
