import Link from 'next/link';

/** Pitch in's mark: a raised hand in a tomato circle with an ink outline. */
export function Mark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={className}>
      <circle cx="14" cy="14" r="12.5" fill="var(--primary)" stroke="var(--outline)" strokeWidth="2" />
      <path d="M10.2 17.5V11a1.1 1.1 0 0 1 2.2 0v3.2V8.6a1.1 1.1 0 0 1 2.2 0v5.4V9.3a1.1 1.1 0 0 1 2.2 0v5.6-3.3a1.1 1.1 0 0 1 2.2 0v5.1c0 2.7-2 4.6-4.5 4.6-1.6 0-2.9-.8-3.7-2l-2-3a1 1 0 0 1 1.4-1.4z" fill="#fff" />
    </svg>
  );
}

export function Header({ action = true }: { action?: boolean }) {
  return (
    <header className="mx-auto flex h-16 max-w-[680px] items-center justify-between px-5">
      <Link href="/" className="flex min-h-11 items-center gap-2 rounded-full text-[18px] font-extrabold tracking-tight focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/60">
        <Mark />
        Pitch in
      </Link>
      {action ? <Link href="/" className="inline-flex min-h-11 items-center text-[15px] font-bold text-link underline-offset-4 hover:underline">New sheet</Link> : null}
    </header>
  );
}

/** Page column used by every screen. */
export function Page({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-[680px] px-5 pt-6 pb-20 sm:pt-10">{children}</main>;
}
