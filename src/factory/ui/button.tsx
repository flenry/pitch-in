import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from './cn';

/** Pill buttons in the Apple style: one primary per screen, secondary as a grey fill, plain as text. */
export const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-[background-color,opacity,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-40',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-fill text-foreground hover:bg-fill/70',
        plain: 'text-primary hover:underline underline-offset-4',
        destructive: 'text-destructive hover:bg-destructive/10',
        /** Kept for 0.1 callers; renders like secondary. */
        outline: 'bg-fill text-foreground hover:bg-fill/70',
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
      },
      size: {
        sm: 'h-8 px-3.5 text-[13px]',
        md: 'h-11 px-5 text-[15px]',
        lg: 'h-12 px-6 text-[17px]',
      },
    },
    compoundVariants: [{ variant: 'plain', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export function Button({ className, variant, size, ...props }: ComponentProps<'button'> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
