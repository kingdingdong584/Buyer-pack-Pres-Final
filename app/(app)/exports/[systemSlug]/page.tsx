import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth/get-user";
import { getProfile } from "@/lib/db/profile";
import { getSystemBySlug } from "@/lib/db/systems";
import { listModulesBySystem, listWorksheetFields } from "@/lib/db/modules";
import { listWorksheetRows } from "@/lib/db/worksheet";
import { getUserSystemProgress } from "@/lib/db/progress";
import { ReportView } from "@/components/export/report-view";

export default async function ExportPage({ params }: { params: Promise<{ systemSlug: string }> }) {
  const { systemSlug } = await params;
  const user = await requireUser(`/exports/${systemSlug}`);
  const system = await getSystemBySlug(systemSlug);

  if (!system) {
    notFound();
  }

  const [profile, modules, progress] = await Promise.all([
    getProfile(user.id),
    listModulesBySystem(system.id),
    getUserSystemProgress(user.id, system.id)
  ]);

  const fieldMap = new Map();
  const rowMap = new Map();

  for (const module of modules) {
    fieldMap.set(module.id, await listWorksheetFields(module.id));
    rowMap.set(module.id, await listWorksheetRows(user.id, module.id));
  }

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-16 md:py-20">
        <ReportView
          system={system}
          userName={profile?.full_name || user.email || "Owner"}
          modules={modules}
          fieldMap={fieldMap}
          rowMap={rowMap}
          completedAt={progress?.completed_at ?? null}
        />
      </main>
    </>
  );
}
