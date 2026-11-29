import type { ReactNode } from 'react';
import { cn } from './cn';

/** Inline message with an ink outline: cream by default, sunflower for confirmations, red for errors. */
export function Notice({ tone = 'info', className, children }: { tone?: 'info' | 'success' | 'error'; className?: string; children: ReactNode }) {
  return (
    <p role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded-[14px] border-2 px-4 py-3 text-[15px] font-medium',
        tone === 'error' ? 'border-destructive bg-destructive/10 text-destructive'
          : tone === 'success' ? 'border-outline bg-highlight text-[#2b1d12]'
            : 'border-outline bg-fill text-foreground', className)}>
      {children}
    </p>
  );
}
