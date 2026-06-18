import Link from "next/link";

export function Hero() {
  return (
    <section className="border-b border-border bg-navy text-white">
      <div className="container-shell grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10 lg:py-28">
        <div className="max-w-3xl">
          <p className="eyebrow text-gold">Executive workflow</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-7xl">
            Choose the system you want to build right now.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-white/80 sm:text-lg md:text-xl">
            Follow guided modules, complete worksheets, save progress, and export a finished business asset.
          </p>
          <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Link
              href="/systems"
              className="rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-navy transition hover:opacity-90"
            >
              Start Execution
            </Link>
            <span className="text-sm text-white/65">10 systems • Guided workflow • Execution-first design</span>
          </div>
        </div>

        <div className="surface-card p-6 text-charcoal sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold sm:text-sm">How it works</p>
          <ol className="mt-5 space-y-4 text-sm leading-7 text-muted sm:mt-6">
            <li>Choose one system from the library.</li>
            <li>Work through one module at a time.</li>
            <li>Capture decisions in the worksheet.</li>
            <li>Resume anytime and export the completed asset.</li>
          </ol>
        </div>
      </div>
    </section>
  );
}
