import type { ReactNode } from 'react';
import { cn } from './cn';

/** Inline message: quiet by default, red for errors, green for confirmations. */
export function Notice({ tone = 'info', className, children }: { tone?: 'info' | 'success' | 'error'; className?: string; children: ReactNode }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded-[12px] px-4 py-3 text-[15px]',
        tone === 'error' ? 'bg-destructive/10 text-destructive' : tone === 'success' ? 'bg-success/10 text-success' : 'bg-fill text-foreground', className)}>
      {children}
    </p>
  );
}
