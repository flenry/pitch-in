export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: React.ReactNode }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-md border px-4 py-3 text-sm ${tone === 'error' ? 'border-[var(--danger)] text-[var(--danger)]' : 'border-border bg-accent text-foreground'}`}>
      {children}
    </p>
  );
}
