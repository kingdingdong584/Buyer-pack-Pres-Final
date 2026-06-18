import type { ModuleRecord, UserModuleProgressRecord, UserSystemProgressRecord } from "@/types/database";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getFirstModuleId(modules: ModuleRecord[]): string | null {
  return modules[0]?.id ?? null;
}

export async function getUserSystemProgress(userId: string, systemId: string): Promise<UserSystemProgressRecord | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_system_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("system_id", systemId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load system progress: ${error.message}`);
  }

  return data as UserSystemProgressRecord | null;
}

export async function listUserModuleProgress(userId: string, systemId: string): Promise<UserModuleProgressRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_module_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("system_id", systemId);

  if (error) {
    throw new Error(`Failed to load module progress: ${error.message}`);
  }

  return (data ?? []) as UserModuleProgressRecord[];
}

export async function initializeExecutionState(userId: string, systemId: string, modules: ModuleRecord[]) {
  const supabase = await createSupabaseServerClient();
  const existing = await getUserSystemProgress(userId, systemId);

  if (!existing) {
    const activeModuleId = getFirstModuleId(modules);
    const { error } = await supabase.from("user_system_progress").insert({
      user_id: userId,
      system_id: systemId,
      active_module_id: activeModuleId,
      completion_percent: 0
    });

    if (error) {
      throw new Error(`Failed to create system progress: ${error.message}`);
    }
  }

  const rows = await listUserModuleProgress(userId, systemId);

  if (!rows.length) {
    const inserts = modules.map((module, index) => ({
      user_id: userId,
      system_id: systemId,
      module_id: module.id,
      status: index === 0 ? "available" : "locked"
    }));

    const { error } = await supabase.from("user_module_progress").insert(inserts);

    if (error) {
      throw new Error(`Failed to create module progress rows: ${error.message}`);
    }
  }

  return {
    systemProgress: await getUserSystemProgress(userId, systemId),
    moduleProgress: await listUserModuleProgress(userId, systemId)
  };
}

export async function setActiveModule(userId: string, systemId: string, moduleId: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("user_system_progress")
    .update({ active_module_id: moduleId })
    .eq("user_id", userId)
    .eq("system_id", systemId);

  if (error) {
    throw new Error(`Failed to set active module: ${error.message}`);
  }
}

export async function syncExecutionProgress({
  userId,
  systemId,
  modules,
  completedModuleIds
}: {
  userId: string;
  systemId: string;
  modules: ModuleRecord[];
  completedModuleIds: string[];
}) {
  const supabase = await createSupabaseServerClient();
  const completedSet = new Set(completedModuleIds);
  const firstIncomplete = modules.find((module) => !completedSet.has(module.id));
  const allCompleted = completedSet.size >= modules.length && modules.length > 0;

  for (const [index, module] of modules.entries()) {
    const prevModule = modules[index - 1];
    const isCompleted = completedSet.has(module.id);
    const isAvailable = index === 0 || (prevModule ? completedSet.has(prevModule.id) : false);

    let status: UserModuleProgressRecord["status"] = "locked";
    if (isCompleted) status = "completed";
    else if (isAvailable && firstIncomplete?.id === module.id) status = "in_progress";
    else if (isAvailable) status = "available";

    const patch: Partial<UserModuleProgressRecord> = {
      status,
      started_at: status === "locked" ? null : new Date().toISOString(),
      completed_at: isCompleted ? new Date().toISOString() : null
    };

    const { error } = await supabase
      .from("user_module_progress")
      .update(patch)
      .eq("user_id", userId)
      .eq("system_id", systemId)
      .eq("module_id", module.id);

    if (error) {
      throw new Error(`Failed to sync module progress: ${error.message}`);
    }
  }

  const completionPercent = modules.length
    ? Number(((completedSet.size / modules.length) * 100).toFixed(2))
    : 0;

  const { error: systemError } = await supabase
    .from("user_system_progress")
    .update({
      active_module_id: firstIncomplete?.id ?? modules.at(-1)?.id ?? null,
      completion_percent: completionPercent,
      completed_at: allCompleted ? new Date().toISOString() : null
    })
    .eq("user_id", userId)
    .eq("system_id", systemId);

  if (systemError) {
    throw new Error(`Failed to sync system progress: ${systemError.message}`);
  }

  return {
    completionPercent,
    activeModuleId: firstIncomplete?.id ?? modules.at(-1)?.id ?? null,
    completed: allCompleted
  };
}
