import { buttonVariants } from '@/factory/ui/button';

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl items-center px-6 py-12">
      <section className="w-full border-t border-border pt-8">
        <p className="mb-3 font-mono text-xs tracking-wider text-muted-foreground">APP STARTER</p>
        <h1 className="text-4xl font-semibold tracking-tight [overflow-wrap:anywhere]">pitch-in</h1>
        <p className="mt-4 mb-6 text-muted-foreground">This is the starter page. Replace it with your product’s first journey.</p>
        <a className={buttonVariants({ variant: 'outline' })} href="/api/health">Open health check</a>
      </section>
    </main>
  );
}
