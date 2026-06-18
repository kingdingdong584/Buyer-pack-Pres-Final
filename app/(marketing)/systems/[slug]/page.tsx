import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { getSystemBySlug } from "@/lib/db/systems";
import { listModulesBySystem } from "@/lib/db/modules";

export default async function SystemDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const system = await getSystemBySlug(slug);

  if (!system) {
    notFound();
  }

  const modules = await listModulesBySystem(system.id);

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-12 sm:py-16 md:py-20">
        <p className="eyebrow">System detail</p>
        <h1 className="section-title mt-3">{system.title}</h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-muted sm:text-lg">{system.outcome}</p>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Design brief</h2>
            <p className="mt-4 text-sm leading-8 text-muted sm:text-base">{system.design_brief}</p>
          </div>

          <div className="surface-card p-6 sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Start now</h2>
            <p className="mt-4 text-sm leading-8 text-muted sm:text-base">
              Work through one module at a time, save your decisions, and export the finished Business Asset Report.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/systems/${system.slug}/execute`}
                className="inline-flex items-center justify-center rounded-xl bg-navy px-5 py-3 text-sm font-medium text-white"
              >
                Start execution
              </Link>
              <Link
                href="/systems"
                className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-medium"
              >
                Back to systems
              </Link>
            </div>
          </div>
        </section>

        <section className="mt-8 surface-card p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Module path</h2>
          <div className="mt-6 grid gap-4">
            {modules.map((module, index) => (
              <div key={module.id} className="rounded-2xl border border-border p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Module {index + 1}</p>
                <h3 className="mt-2 text-lg font-semibold sm:text-xl">{module.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted">{module.mission}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
