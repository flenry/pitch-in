import { Header, Page } from '@/components/brand';
import { CreateForm } from './create-form';

export default function Home() {
  return (
    <>
      <Header action={false} />
      <Page>
        <section className="pb-10 text-center">
          <h1 className="text-[40px] leading-[1.08] font-semibold tracking-[-0.03em] sm:text-[56px]">Sign-up sheets,<br />without the mess.</h1>
          <p className="mx-auto mt-4 max-w-[30rem] text-[19px] leading-snug text-muted-foreground">
            Make a sheet for the bake sale or the class trip. Share one link. Parents pick a slot and type their name.
          </p>
          <p className="mt-3 text-[15px] text-muted-foreground">Free. No ads. No accounts.</p>
        </section>
        <div className="mx-auto max-w-[520px]"><CreateForm /></div>
      </Page>
    </>
  );
}
