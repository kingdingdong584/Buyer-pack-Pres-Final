import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/get-user";
import { getUserEntitlements } from "@/lib/billing/entitlements";
import { getProfile } from "@/lib/db/profile";
import { getSystemById } from "@/lib/db/systems-extra";
import { listModulesBySystem, listWorksheetFields } from "@/lib/db/modules";
import { listWorksheetRows } from "@/lib/db/worksheet";
import { getUserSystemProgress } from "@/lib/db/progress";
import { buildBusinessAssetReportHtml } from "@/lib/reports/build-report";
import { createExportRecord } from "@/lib/db/exports";
import { generatePdfBuffer } from "@/lib/pdf/generate-report-pdf";
import { logger } from "@/lib/observability/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ systemId: string }> }
) {
  const { systemId } = await params;
  const user = await requireUser();
  const entitlements = await getUserEntitlements(user.id);

  if (!entitlements.isPro) {
    return NextResponse.json({ ok: false, error: "Pro access required to export." }, { status: 402 });
  }

  const system = await getSystemById(systemId);

  if (!system) {
    return NextResponse.json({ ok: false, error: "System not found." }, { status: 404 });
  }

  try {
    const [profile, modules, systemProgress] = await Promise.all([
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

    const html = buildBusinessAssetReportHtml({
      profile,
      system,
      modules,
      fieldMap,
      rowMap,
      completedAt: systemProgress?.completed_at ?? null
    });

    const pdf = await generatePdfBuffer(html);
    const exportRecord = await createExportRecord({
      userId: user.id,
      systemId: system.id,
      pdf,
      fileName: `${system.slug}-business-asset-report.pdf`
    });

    return NextResponse.json({
      ok: true,
      exportId: exportRecord.id,
      pdfUrl: exportRecord.pdf_url,
      shareSlug: exportRecord.share_slug
    });
  } catch (error) {
    logger.error("export_generation_failed", {
      systemId,
      userId: user.id,
      error: error instanceof Error ? error.message : "Unknown export error"
    });

    return NextResponse.json(
      { ok: false, error: "Unable to generate the Business Asset Report right now." },
      { status: 500 }
    );
  }
}
