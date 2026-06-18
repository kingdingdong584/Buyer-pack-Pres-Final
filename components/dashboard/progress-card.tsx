import Link from "next/link";
import type { SystemRecord, UserSystemProgressRecord } from "@/types/database";

export function ProgressCard({
  system,
  progress
}: {
  system: SystemRecord;
  progress: UserSystemProgressRecord;
}) {
  return (
    <article className="surface-card p-5 sm:p-6">
      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">In progress</p>
      <h3 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">{system.title}</h3>
      <p className="mt-3 text-sm leading-7 text-muted">{system.outcome}</p>

      <div className="mt-6 h-2 rounded-full bg-black/5">
        <div
          className="h-2 rounded-full bg-navy"
          style={{ width: `${Math.max(Number(progress.completion_percent), 6)}%` }}
        />
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-muted">
        <span>{Math.round(Number(progress.completion_percent))}% complete</span>
        <span>{new Date(progress.updated_at).toLocaleDateString()}</span>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/systems/${system.slug}/execute`}
          className="inline-flex items-center justify-center rounded-xl bg-navy px-4 py-2.5 text-sm font-medium text-white"
        >
          Resume
        </Link>
        <Link
          href={`/exports/${system.slug}`}
          className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2.5 text-sm font-medium"
        >
          Export
        </Link>
      </div>
    </article>
  );
}
