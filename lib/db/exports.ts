import { randomUUID } from "crypto";
import type { ExportRecord } from "@/types/database";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";

const bucket = env.SUPABASE_EXPORTS_BUCKET;

function buildExportPath(userId: string, systemId: string, shareSlug: string) {
  return `${userId}/${systemId}/${shareSlug}.pdf`;
}

async function createSignedUrl(path: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, env.EXPORT_URL_TTL_SECONDS);

  if (error) {
    throw new Error(`Failed to create export URL: ${error.message}`);
  }

  return data.signedUrl;
}

export async function listExportsForUser(userId: string): Promise<ExportRecord[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("exports")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load exports: ${error.message}`);
  }

  const records = (data ?? []) as ExportRecord[];
  return Promise.all(
    records.map(async (record) => ({
      ...record,
      pdf_url: await createSignedUrl(record.pdf_url)
    }))
  );
}

export async function createExportRecord({
  userId,
  systemId,
  pdf,
  fileName
}: {
  userId: string;
  systemId: string;
  pdf: Buffer;
  fileName?: string;
}) {
  const supabase = createSupabaseAdminClient();
  const shareSlug = randomUUID().slice(0, 12);
  const path = buildExportPath(userId, systemId, shareSlug);

  const upload = await supabase.storage.from(bucket).upload(path, pdf, {
    contentType: "application/pdf",
    upsert: true
  });

  if (upload.error) {
    throw new Error(`Failed to upload export artifact: ${upload.error.message}`);
  }

  const { data, error } = await supabase
    .from("exports")
    .insert({
      user_id: userId,
      system_id: systemId,
      pdf_url: path,
      share_slug: shareSlug
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Failed to insert export record: ${error.message}`);
  }

  return {
    ...(data as ExportRecord),
    file_name: fileName ?? "business-asset-report.pdf",
    pdf_url: await createSignedUrl(path)
  };
}

export async function getExportSignedUrl(path: string) {
  return createSignedUrl(path);
}
