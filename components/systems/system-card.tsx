import Link from "next/link";
import type { SystemRecord } from "@/types/database";

export function SystemCard({ system }: { system: SystemRecord }) {
  return (
    <article className="surface-card flex h-full flex-col p-5 sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          System {String(system.order_index).padStart(2, "0")}
        </p>
        <h3 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{system.title}</h3>
        <p className="mt-4 text-sm leading-7 text-muted">{system.outcome}</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/systems/${system.slug}`}
          className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-charcoal"
        >
          View details
        </Link>
        <Link
          href={`/systems/${system.slug}`}
          className="inline-flex items-center justify-center rounded-xl bg-navy px-4 py-2.5 text-sm font-medium text-white"
        >
          Start execution
        </Link>
      </div>
    </article>
  );
}
