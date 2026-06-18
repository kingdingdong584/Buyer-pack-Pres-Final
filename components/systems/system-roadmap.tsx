import type { ModuleRecord } from "@/types/database";

export function SystemRoadmap({ modules }: { modules: ModuleRecord[] }) {
  return (
    <div className="surface-card p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-gold">Module path</p>
      <ol className="mt-6 space-y-4">
        {modules.map((module, index) => (
          <li key={module.id} className="flex gap-4">
            <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full border border-border text-sm font-semibold">
              {index + 1}
            </div>
            <div>
              <p className="font-medium text-charcoal">{module.title}</p>
              <p className="text-sm leading-6 text-muted">{module.mission}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
