// /scripts/import-rise-hustle-seed.ts
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

type WorksheetFieldType =
  | 'short_text'
  | 'long_text'
  | 'number'
  | 'date'
  | 'select'
  | 'checkbox';

interface SeedWorksheetField {
  label: string;
  placeholder?: string | null;
  field_type: WorksheetFieldType;
  order_index: number;
  required: boolean;
  row_key?: string;
  options?: string[] | Record<string, unknown> | null;
}

interface SeedModule {
  title: string;
  slug: string;
  mission: string;
  lesson: string;
  steps: string[];
  do_this: string;
  avoid_this: string;
  transition: string;
  order_index: number;
  source_page?: number;
  worksheet: {
    title: string;
    fields: SeedWorksheetField[];
  };
}

interface SeedSystem {
  title: string;
  slug: string;
  outcome: string;
  design_brief: string;
  order_index: number;
  status: 'draft' | 'published' | 'archived';
  preview_enabled?: boolean;
  source_page?: number;
  modules: SeedModule[];
}

interface SystemRow {
  id: string;
  slug: string;
}

interface ModuleRow {
  id: string;
  system_id: string;
  slug: string;
}

function getEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function loadSeed(filePath: string): Promise<SeedSystem[]> {
  const absolutePath = path.resolve(process.cwd(), filePath);
  const content = await readFile(absolutePath, 'utf8');
  const parsed = JSON.parse(content) as SeedSystem[];

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Seed file is empty or invalid.');
  }

  return parsed;
}

async function upsertSystem(
  supabase: SupabaseClient,
  system: SeedSystem,
): Promise<SystemRow> {
  const payload = {
    title: system.title,
    slug: system.slug,
    outcome: system.outcome,
    design_brief: system.design_brief,
    order_index: system.order_index,
    status: system.status,
    preview_enabled: system.preview_enabled ?? true,
  };

  const { data, error } = await supabase
    .from('systems')
    .upsert(payload, { onConflict: 'slug' })
    .select('id, slug')
    .single<SystemRow>();

  if (error || !data) {
    throw new Error(`Failed to upsert system "${system.slug}": ${error?.message ?? 'Unknown error'}`);
  }

  return data;
}

async function upsertModule(
  supabase: SupabaseClient,
  systemId: string,
  module: SeedModule,
): Promise<ModuleRow> {
  const payload = {
    system_id: systemId,
    title: module.title,
    slug: module.slug,
    mission: module.mission,
    lesson: module.lesson,
    steps: module.steps,
    do_this: module.do_this,
    avoid_this: module.avoid_this,
    transition: module.transition,
    order_index: module.order_index,
  };

  const { data, error } = await supabase
    .from('modules')
    .upsert(payload, { onConflict: 'system_id,slug' })
    .select('id, system_id, slug')
    .single<ModuleRow>();

  if (error || !data) {
    throw new Error(`Failed to upsert module "${module.slug}": ${error?.message ?? 'Unknown error'}`);
  }

  return data;
}

async function replaceWorksheetFields(
  supabase: SupabaseClient,
  moduleId: string,
  fields: SeedWorksheetField[],
): Promise<void> {
  const { error: deleteError } = await supabase
    .from('worksheet_fields')
    .delete()
    .eq('module_id', moduleId);

  if (deleteError) {
    throw new Error(`Failed to clear worksheet fields for module "${moduleId}": ${deleteError.message}`);
  }

  const payload = fields.map((field) => ({
    module_id: moduleId,
    label: field.label,
    placeholder: field.placeholder ?? null,
    field_type: field.field_type,
    options: field.options ?? null,
    order_index: field.order_index,
    required: field.required,
    row_key: field.row_key ?? 'default',
  }));

  const { error: insertError } = await supabase
    .from('worksheet_fields')
    .insert(payload);

  if (insertError) {
    throw new Error(`Failed to insert worksheet fields for module "${moduleId}": ${insertError.message}`);
  }
}

async function importSeed(seed: SeedSystem[]): Promise<void> {
  const supabaseUrl = getEnv('NEXT_PUBLIC_SUPABASE_URL');
  const serviceRoleKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  for (const system of seed) {
    const systemRow = await upsertSystem(supabase, system);
    console.log(`Upserted system: ${system.slug}`);

    for (const module of system.modules) {
      const moduleRow = await upsertModule(supabase, systemRow.id, module);
      await replaceWorksheetFields(supabase, moduleRow.id, module.worksheet.fields);
      console.log(`  Upserted module: ${module.slug}`);
    }
  }
}

async function main(): Promise<void> {
  const filePath = process.argv[2] ?? './rise-hustle-seed.json';
  const seed = await loadSeed(filePath);
  await importSeed(seed);
  console.log('Seed import complete.');
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(message);
  process.exit(1);
});
