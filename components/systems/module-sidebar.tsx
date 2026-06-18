import Link from "next/link";
import type { ModuleRecord, UserModuleProgressRecord } from "@/types/database";
import { cn } from "@/lib/utils";

const statusLabelMap: Record<string, string> = {
  locked: "Locked",
  available: "Ready",
  in_progress: "Active",
  completed: "Done"
};

export function ModuleSidebar({
  systemSlug,
  modules,
  progressRows,
  activeModuleSlug
}: {
  systemSlug: string;
  modules: ModuleRecord[];
  progressRows: UserModuleProgressRecord[];
  activeModuleSlug: string;
}) {
  const progressMap = new Map(progressRows.map((row) => [row.module_id, row.status]));

  return (
    <aside className="surface-card h-fit p-4 sm:p-5 lg:sticky lg:top-24">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Execution path</p>
      <nav className="mt-4 space-y-2">
        {modules.map((module, index) => {
          const status = progressMap.get(module.id) ?? (index === 0 ? "available" : "locked");
          const active = module.slug === activeModuleSlug;
          const locked = status === "locked";

          return (
            <Link
              key={module.id}
              href={locked ? "#" : `/systems/${systemSlug}/execute/${module.slug}`}
              aria-disabled={locked}
              className={cn(
                "block rounded-xl border px-4 py-3 text-sm transition",
                active ? "border-navy bg-navy text-white" : "border-border bg-surface text-charcoal",
                locked && "pointer-events-none opacity-60"
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="font-medium">{module.title}</span>
                <span className="text-[10px] uppercase tracking-[0.14em] opacity-70 sm:text-xs">
                  {statusLabelMap[status] ?? status}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
