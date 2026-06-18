import { clsx } from "clsx";

export function cn(...inputs: Array<string | false | null | undefined>): string {
  return clsx(inputs);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}
