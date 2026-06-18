import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/get-user";
import { getSystemBySlug } from "@/lib/db/systems";
import { listModulesBySystem } from "@/lib/db/modules";
import { getUserSystemProgress, initializeExecutionState, listUserModuleProgress } from "@/lib/db/progress";

export default async function ExecuteSystemRedirectPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/systems/${slug}/execute`);
  const system = await getSystemBySlug(slug);

  if (!system) {
    notFound();
  }

  const modules = await listModulesBySystem(system.id);
  let systemProgress = await getUserSystemProgress(user.id, system.id);

  if (!systemProgress) {
    const initialized = await initializeExecutionState(user.id, system.id, modules);
    systemProgress = initialized.systemProgress;
  }

  const moduleProgress = await listUserModuleProgress(user.id, system.id);
  const activeModule = modules.find((module) => module.id === systemProgress?.active_module_id)
    ?? modules.find((module) => moduleProgress.find((row) => row.module_id === module.id && row.status !== "locked"))
    ?? modules[0];

  if (!activeModule) {
    notFound();
  }

  redirect(`/systems/${slug}/execute/${activeModule.slug}`);
}
