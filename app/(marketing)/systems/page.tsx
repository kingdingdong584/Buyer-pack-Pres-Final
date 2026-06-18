import { SiteHeader } from "@/components/layout/site-header";
import { SystemCard } from "@/components/systems/system-card";
import { listPublishedSystems } from "@/lib/db/systems";

export default async function SystemsPage() {
  const systems = await listPublishedSystems();

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-16 md:py-20">
        <div className="mb-10 max-w-3xl">
          <p className="eyebrow">System selection</p>
          <h1 className="section-title mt-3">Choose the system you are ready to execute.</h1>
          <p className="mt-4 text-base leading-8 text-muted">
            Select the asset you want to build now, then move through the module path one decision at a time.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {systems.map((system) => (
            <SystemCard key={system.id} system={system} />
          ))}
        </div>
      </main>
    </>
  );
}
