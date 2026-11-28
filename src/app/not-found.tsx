import Link from 'next/link';
import { Header } from '@/components/brand';
import { buttonVariants } from '@/factory/ui/button';

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl space-y-4 px-5 pt-16">
        <h1 className="font-serif text-3xl">This link doesn’t lead anywhere.</h1>
        <p className="text-muted-foreground">The sheet or place may have been removed, or the link was copied incompletely.</p>
        <Link className={buttonVariants({ variant: 'outline' })} href="/">Make a new sheet</Link>
      </main>
    </>
  );
}
