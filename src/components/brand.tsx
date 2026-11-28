import Link from 'next/link';

/** Pitch in's mark: a sheet with three slot lines, two of them taken. */
export function Mark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect x="4" y="3" width="24" height="26" rx="5" fill="var(--primary)" />
      <rect x="9" y="9" width="14" height="3" rx="1.5" fill="var(--primary-foreground)" />
      <rect x="9" y="15" width="14" height="3" rx="1.5" fill="var(--primary-foreground)" />
      <rect x="9" y="21" width="14" height="3" rx="1.5" fill="none" stroke="var(--primary-foreground)" strokeWidth="1.2" />
    </svg>
  );
}

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 pt-6">
      <Link href="/" className="flex items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
        <Mark />
        Pitch in
      </Link>
      <span className="text-sm text-muted-foreground">Free · no ads · no accounts</span>
    </header>
  );
}
