import { Header } from '@/components/brand';
import { CreateForm } from './create-form';

export default function Home() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-2xl px-5 pb-16">
        <section className="pt-10 pb-8">
          <h1 className="max-w-[18ch] font-serif text-4xl leading-tight tracking-tight sm:text-5xl">Sign-up sheets parents finish in ten seconds.</h1>
          <p className="mt-4 max-w-[52ch] text-muted-foreground">
            Make a sheet for the bake sale, the class trip or match-day teas. Share one link. Parents tap a slot and type their name. No accounts, no app, no ads.
          </p>
        </section>
        <section aria-labelledby="create" className="rounded-lg border border-border/60 p-5 sm:p-6">
          <h2 id="create" className="mb-5 text-lg font-semibold">New sheet</h2>
          <CreateForm />
        </section>
      </main>
    </>
  );
}
