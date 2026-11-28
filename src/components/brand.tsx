import Link from 'next/link';

/** Pitch in's mark: a sheet with three lines, two filled. */
export function Mark({ className = 'size-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect width="24" height="24" rx="6" fill="var(--primary)" />
      <rect x="6" y="6.5" width="12" height="2.2" rx="1.1" fill="#fff" />
      <rect x="6" y="10.9" width="12" height="2.2" rx="1.1" fill="#fff" />
      <rect x="6.5" y="15.4" width="11" height="1.6" rx="0.8" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="1" />
    </svg>
  );
}

export function Header({ action = true }: { action?: boolean }) {
  return (
    <header className="sticky top-0 z-10 border-b border-border/50 bg-grouped/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-12 max-w-[680px] items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 rounded-md text-[17px] font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/30">
          <Mark />
          Pitch in
        </Link>
        {action ? <Link href="/" className="text-[15px] text-primary hover:underline underline-offset-4">New sheet</Link> : null}
      </div>
    </header>
  );
}

/** Page column used by every screen. */
export function Page({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-[680px] px-5 pt-10 pb-20 sm:pt-14">{children}</main>;
}
