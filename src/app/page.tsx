import { Header, Page } from '@/components/brand';
import { CreateForm } from './create-form';

export default function Home() {
  return (
    <>
      <Header action={false} />
      <Page>
        <section className="isolate pb-10 pt-4 text-center">
          <h1 className="text-[40px] leading-[1.08] font-extrabold tracking-[-0.03em] sm:text-[56px]">Sign-up sheets,<br />without the <span className="relative inline-block text-[#2b1d12]"><span className="absolute inset-x-[-4px] bottom-[0.08em] -z-10 h-[0.42em] rounded-full bg-highlight dark:inset-y-[0.04em] dark:h-auto" aria-hidden="true" />mess</span>.</h1>
          <p className="mx-auto mt-4 max-w-[30rem] text-[19px] leading-snug text-muted-foreground">
            Make a sheet for the bake sale or the class trip. Share one link. Parents pick a slot and type their name.
          </p>
          <div className="mt-5 flex justify-center gap-2 text-[14px] font-bold">
            {['Free', 'No ads', 'No accounts'].map((t) => <span key={t} className="rounded-full border-2 border-outline bg-surface px-3 py-1">{t}</span>)}
          </div>
        </section>
        <div className="mx-auto max-w-[520px]"><CreateForm /></div>
      </Page>
    </>
  );
}
