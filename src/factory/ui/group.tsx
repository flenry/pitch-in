import type { ComponentProps, ReactNode } from 'react';
import { cn } from './cn';

/** iOS-style inset grouped list (use on a `bg-grouped` page): an optional small heading, rounded rows on a surface, hairlines between rows. */
export function Group({ title, footer, className, children, ...props }: Omit<ComponentProps<'section'>, 'title'> & { title?: ReactNode; footer?: ReactNode }) {
  return (
    <section className={cn('space-y-1.5', className)} {...props}>
      {title ? <h2 className="px-4 text-[13px] font-medium uppercase tracking-wide text-muted-foreground">{title}</h2> : null}
      <div className="overflow-hidden rounded-[14px] bg-surface [&>*+*]:border-t [&>*+*]:border-border/70">{children}</div>
      {footer ? <p className="px-4 text-[13px] text-muted-foreground">{footer}</p> : null}
    </section>
  );
}

/** One row: content on the left, an optional trailing detail or control on the right. */
export function Row({ className, trailing, children, ...props }: ComponentProps<'div'> & { trailing?: ReactNode }) {
  return (
    <div className={cn('flex min-h-12 items-center gap-3 px-4 py-2.5', className)} {...props}>
      <div className="min-w-0 flex-1">{children}</div>
      {trailing ? <div className="shrink-0">{trailing}</div> : null}
    </div>
  );
}
