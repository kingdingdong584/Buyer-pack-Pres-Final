import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth/get-user";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { listExportsForUser } from "@/lib/db/exports";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");
  const supabase = await createSupabaseServerClient();

  const [{ data: progressRows }, { data: systems }, exports] = await Promise.all([
    supabase.from("user_system_progress").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }),
    supabase.from("systems").select("*").eq("status", "published").order("order_index"),
    listExportsForUser(user.id)
  ]);

  const systemMap = new Map((systems ?? []).map((system) => [system.id, system]));

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-12 sm:py-16 md:py-20">
        <div className="mb-8 sm:mb-10">
          <p className="eyebrow">Progress dashboard</p>
          <h1 className="section-title mt-3">Resume execution instantly.</h1>
        </div>

        {!progressRows?.length ? (
          <div className="surface-card p-6 text-sm text-muted sm:p-8">
            No active systems yet. Start with the system selection page.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {progressRows.map((progress) => {
              const system = systemMap.get(progress.system_id);
              if (!system) return null;
              return <ProgressCard key={progress.id} progress={progress} system={system} />;
            })}
          </div>
        )}

        <section className="mt-10 sm:mt-12">
          <div className="mb-6">
            <p className="eyebrow">Exports</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">Business Asset Reports</h2>
          </div>

          {!exports.length ? (
            <div className="surface-card p-6 text-sm text-muted sm:p-8">
              No exports yet. Finish a system, then generate the report.
            </div>
          ) : (
            <div className="space-y-4">
              {exports.map((item) => {
                const system = systemMap.get(item.system_id);
                return (
                  <div key={item.id} className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                    <div>
                      <p className="text-lg font-semibold">{system?.title ?? "System export"}</p>
                      <p className="mt-1 text-sm text-muted">
                        Created {new Date(item.created_at).toLocaleString()}
                      </p>
                    </div>
                    <Link
                      href={item.pdf_url}
                      target="_blank"
                      className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-2 text-sm font-medium"
                    >
                      Open export
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
