import { readFileSync } from "fs";
import path from "path";

interface SeedModule {
  title: string;
  slug: string;
  worksheet_fields: Array<{ label: string; order_index: number }>;
}

interface SeedSystem {
  title: string;
  slug: string;
  order_index: number;
  modules: SeedModule[];
}

const filePath = process.argv[2] ?? path.resolve(process.cwd(), "rise-hustle-seed.json");
const seed = JSON.parse(readFileSync(filePath, "utf8")) as SeedSystem[];

if (!Array.isArray(seed) || seed.length !== 10) {
  throw new Error("Seed must contain exactly 10 systems.");
}

for (const system of seed) {
  if (!system.modules.length) {
    throw new Error(`System has no modules: ${system.slug}`);
  }

  for (const module of system.modules) {
    const ordered = [...module.worksheet_fields].sort((a, b) => a.order_index - b.order_index);
    if (ordered.some((field, index) => field.order_index !== index + 1)) {
      throw new Error(`Worksheet field ordering is invalid in module: ${module.slug}`);
    }
  }
}

console.log("Seed structure verified.");
