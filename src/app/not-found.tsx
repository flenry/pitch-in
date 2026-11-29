import Link from 'next/link';
import { Header, Page } from '@/components/brand';
import { buttonVariants } from '@/factory/ui/button';

export default function NotFound() {
  return (
    <>
      <Header />
      <Page>
        <div className="pt-10 text-center">
          <h1 className="text-[32px] font-extrabold tracking-[-0.02em]">This link doesn’t lead anywhere.</h1>
          <p className="mt-3 text-[17px] text-muted-foreground">The sheet or place may have been removed, or the link was copied incompletely.</p>
          <Link className={`${buttonVariants({ variant: 'secondary' })} mt-8`} href="/">Make a New Sheet</Link>
        </div>
      </Page>
    </>
  );
}
