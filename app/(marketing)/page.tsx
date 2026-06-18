import { Hero } from "@/components/marketing/hero";
import { SiteHeader } from "@/components/layout/site-header";
import { listPublishedSystems } from "@/lib/db/systems";
import { SystemCard } from "@/components/systems/system-card";

export default async function LandingPage() {
  const systems = await listPublishedSystems();

  return (
    <>
      <SiteHeader />
      <Hero />
      <main className="container-shell py-16 md:py-20">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow">System library</p>
          <h2 className="section-title mt-3">Ten systems. One guided workflow.</h2>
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
