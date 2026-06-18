import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth/get-user";
import { getSystemBySlug } from "@/lib/db/systems";
import { getModuleBySlug, listModulesBySystem, listWorksheetFields } from "@/lib/db/modules";
import { getUserEntitlements } from "@/lib/billing/entitlements";
import {
  getUserSystemProgress,
  initializeExecutionState,
  listUserModuleProgress,
  setActiveModule
} from "@/lib/db/progress";
import { listWorksheetRows } from "@/lib/db/worksheet";
import { ModuleSidebar } from "@/components/systems/module-sidebar";
import { ModuleContent } from "@/components/systems/module-content";
import { WorksheetForm } from "@/components/systems/worksheet-form";

export default async function GuidedExecutionPage({
  params
}: {
  params: Promise<{ slug: string; moduleSlug: string }>;
}) {
  const { slug, moduleSlug } = await params;
  const user = await requireUser(`/systems/${slug}/execute/${moduleSlug}`);
  const system = await getSystemBySlug(slug);

  if (!system) {
    notFound();
  }

  const entitlements = await getUserEntitlements(user.id);

  if (!entitlements.isPro) {
    redirect(`/systems/${slug}?upgrade=pro`);
  }

  const modules = await listModulesBySystem(system.id);
  await initializeExecutionState(user.id, system.id, modules);

  const [module, systemProgress, moduleProgress] = await Promise.all([
    getModuleBySlug(system.id, moduleSlug),
    getUserSystemProgress(user.id, system.id),
    listUserModuleProgress(user.id, system.id)
  ]);

  if (!module) {
    notFound();
  }

  const moduleState = moduleProgress.find((row) => row.module_id === module.id);

  if (moduleState?.status === "locked") {
    const activeModule = modules.find((item) => item.id === systemProgress?.active_module_id) ?? modules[0];
    redirect(`/systems/${slug}/execute/${activeModule.slug}`);
  }

  await setActiveModule(user.id, system.id, module.id);

  const [fields, rows] = await Promise.all([
    listWorksheetFields(module.id),
    listWorksheetRows(user.id, module.id)
  ]);

  return (
    <>
      <SiteHeader />
      <main className="container-shell py-8 sm:py-10 md:py-12">
        <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <p className="eyebrow">Guided execution</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">{system.title}</h1>
            <p className="mt-3 text-sm leading-7 text-muted">
              Active module: {module.title}
              {systemProgress ? ` • ${Math.round(systemProgress.completion_percent)}% complete` : ""}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
          <ModuleSidebar
            systemSlug={system.slug}
            modules={modules}
            progressRows={moduleProgress}
            activeModuleSlug={module.slug}
          />

          <div className="space-y-6">
            <ModuleContent
              module={{
                ...module,
                worksheetFields: fields,
                savedRows: rows,
                progress: moduleState ?? null
              }}
            />
            <WorksheetForm
              systemId={system.id}
              systemSlug={system.slug}
              moduleId={module.id}
              moduleSlug={module.slug}
              fields={fields}
              rows={rows}
            />
          </div>
        </div>
      </main>
    </>
  );
}
