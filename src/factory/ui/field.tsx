import type { ComponentProps } from 'react';
import { cn } from './cn';

/** Text fields: filled, 44px, 17px text so iOS never zooms. */
export const fieldClass =
  'block w-full rounded-[10px] bg-fill px-3.5 text-[17px] text-foreground placeholder:text-muted-foreground/80 outline-none transition-shadow focus:ring-4 focus:ring-ring/25 disabled:opacity-50';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(fieldClass, 'h-11', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea className={cn(fieldClass, 'min-h-20 py-2.5', className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(fieldClass, 'h-11 appearance-none bg-[length:12px] bg-[right_14px_center] bg-no-repeat pr-9', className)}
    style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%238e8e93' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E\")" }}
    {...props} />;
}

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('mb-1.5 block text-[13px] font-medium text-muted-foreground', className)} {...props} />;
}
