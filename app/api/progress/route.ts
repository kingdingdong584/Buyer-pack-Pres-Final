import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/get-user";
import { getSystemBySlug } from "@/lib/db/systems";
import { listModulesBySystem } from "@/lib/db/modules";
import { initializeExecutionState, setActiveModule } from "@/lib/db/progress";

const progressSchema = z.object({
  systemSlug: z.string().min(1),
  moduleSlug: z.string().min(1).optional()
});

export async function POST(request: Request) {
  const payload = await request.json();
  const parsed = progressSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: parsed.error.flatten() }, { status: 400 });
  }

  const user = await requireUser();
  const system = await getSystemBySlug(parsed.data.systemSlug);

  if (!system) {
    return NextResponse.json({ ok: false, error: "System not found." }, { status: 404 });
  }

  const modules = await listModulesBySystem(system.id);
  const state = await initializeExecutionState(user.id, system.id, modules);

  const activeModule =
    parsed.data.moduleSlug ? modules.find((module) => module.slug === parsed.data.moduleSlug) ?? modules[0] : modules[0];

  if (activeModule) {
    await setActiveModule(user.id, system.id, activeModule.id);
  }

  return NextResponse.json({
    ok: true,
    systemSlug: system.slug,
    moduleSlug: activeModule?.slug ?? null,
    progress: state.systemProgress
  });
}
