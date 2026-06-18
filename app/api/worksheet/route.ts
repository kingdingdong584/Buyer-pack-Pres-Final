import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/get-user";
import { worksheetSaveSchema } from "@/lib/validation/worksheet";
import { getUserEntitlements } from "@/lib/billing/entitlements";
import { getSystemById } from "@/lib/db/systems-extra";
import { getModuleById, listModulesBySystem, listWorksheetFields, listWorksheetFieldsByModuleIds } from "@/lib/db/modules-extra";
import { listWorksheetRows, saveWorksheetRows } from "@/lib/db/worksheet";
import { initializeExecutionState, syncExecutionProgress, listUserModuleProgress } from "@/lib/db/progress";
import { listCompletedModuleIds, getNextModule, isModuleComplete } from "@/lib/execution/progress";

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = worksheetSaveSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: parsed.error.flatten() }, { status: 400 });
  }

  const user = await requireUser();
  const entitlements = await getUserEntitlements(user.id);

  if (!entitlements.isPro) {
    return NextResponse.json({ ok: false, error: "Pro access required to save progress." }, { status: 402 });
  }

  const { systemId, moduleId, rows, continueToNext } = parsed.data;
  const [system, module] = await Promise.all([getSystemById(systemId), getModuleById(moduleId)]);

  if (!system || !module || module.system_id !== system.id) {
    return NextResponse.json({ ok: false, error: "Invalid system or module." }, { status: 404 });
  }

  const modules = await listModulesBySystem(system.id);
  await initializeExecutionState(user.id, system.id, modules);

  const moduleProgress = await listUserModuleProgress(user.id, system.id);
  const currentModuleRow = moduleProgress.find((row) => row.module_id === module.id);

  if (currentModuleRow?.status === "locked") {
    return NextResponse.json({ ok: false, error: "Module is locked." }, { status: 403 });
  }

  const fields = await listWorksheetFields(module.id);
  const savedRows = await saveWorksheetRows({
    userId: user.id,
    systemId: system.id,
    moduleId: module.id,
    rows,
    fields
  });

  const fieldMap = await listWorksheetFieldsByModuleIds(modules.map((item) => item.id));
  const rowMap = new Map<string, Awaited<ReturnType<typeof listWorksheetRows>>>();

  for (const item of modules) {
    rowMap.set(
      item.id,
      item.id === module.id ? savedRows : await listWorksheetRows(user.id, item.id)
    );
  }

  const completedModuleIds = listCompletedModuleIds({ modules, fieldMap, rowMap });
  const sync = await syncExecutionProgress({
    userId: user.id,
    systemId: system.id,
    modules,
    completedModuleIds
  });

  const moduleCompleted = isModuleComplete(fields, savedRows);
  const nextModule = moduleCompleted ? getNextModule(modules, module.id) : null;

  return NextResponse.json({
    ok: true,
    moduleCompleted,
    completionPercent: sync.completionPercent,
    nextModuleSlug: continueToNext && nextModule ? nextModule.slug : null,
    rows: savedRows
  });
}
