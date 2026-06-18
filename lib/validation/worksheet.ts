import { z } from "zod";

export const worksheetCellValueSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]);

export const worksheetRowSchema = z.object({
  rowIndex: z.number().int().min(0),
  values: z.record(worksheetCellValueSchema)
});

export const worksheetSaveSchema = z.object({
  systemId: z.string().uuid(),
  moduleId: z.string().uuid(),
  rows: z.array(worksheetRowSchema).min(1),
  continueToNext: z.boolean().optional().default(false)
});

export type WorksheetSaveInput = z.infer<typeof worksheetSaveSchema>;
