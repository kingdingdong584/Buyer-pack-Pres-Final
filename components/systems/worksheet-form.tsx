"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import type { WorksheetFieldRecord, WorksheetResponseRowRecord } from "@/types/database";

interface WorksheetFormValues {
  values: Record<string, string>;
}

interface SaveResult {
  ok: boolean;
  error?: string;
  nextModuleSlug?: string | null;
}

function buildDefaults(fields: WorksheetFieldRecord[], rows: WorksheetResponseRowRecord[]): WorksheetFormValues {
  const row = rows[0];
  const values = Object.fromEntries(
    fields.map((field) => [field.id, String(row?.values?.[field.id] ?? "")])
  );

  return { values };
}

export function WorksheetForm({
  systemId,
  systemSlug,
  moduleId,
  fields,
  rows
}: {
  systemId: string;
  systemSlug: string;
  moduleId: string;
  moduleSlug: string;
  fields: WorksheetFieldRecord[];
  rows: WorksheetResponseRowRecord[];
}) {
  const router = useRouter();
  const defaultValues = useMemo(() => buildDefaults(fields, rows), [fields, rows]);
  const form = useForm<WorksheetFormValues>({ defaultValues });
  const [saveState, setSaveState] = useState("Idle");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const firstRender = useRef(true);

  useEffect(() => {
    form.reset(defaultValues);
  }, [defaultValues, form]);

  async function persist(continueToNext: boolean): Promise<SaveResult> {
    setError("");
    setSaveState(continueToNext ? "Continuing..." : "Saving...");

    const response = await fetch("/api/worksheet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemId,
        moduleId,
        continueToNext,
        rows: [{ rowIndex: 0, values: form.getValues().values }]
      })
    });

    const payload = (await response.json()) as SaveResult;

    if (!response.ok || !payload.ok) {
      setError(payload.error ?? "Unable to save worksheet.");
      setSaveState("Save failed");
      return payload;
    }

    setSaveState("Saved");
    router.refresh();

    if (continueToNext && payload.nextModuleSlug) {
      router.push(`/systems/${systemSlug}/execute/${payload.nextModuleSlug}`);
    }

    return payload;
  }

  useEffect(() => {
    const subscription = form.watch(() => {
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }

      const timeout = window.setTimeout(() => {
        void persist(false);
      }, 900);

      return () => window.clearTimeout(timeout);
    });

    return () => subscription.unsubscribe();
  }, [form]);

  return (
    <form
      className="surface-card space-y-5 p-5 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(() => {
          void persist(true);
        });
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Worksheet</h2>
          <p className="mt-2 text-sm leading-7 text-muted">
            Capture the decision, evidence, owners, and next action before moving forward.
          </p>
        </div>
        <div className="rounded-full border border-border px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-muted">
          {saveState}
        </div>
      </div>

      <div className="grid gap-4 sm:gap-5">
        {fields.map((field) => (
          <label key={field.id} className="block space-y-2">
            <span className="text-sm font-medium text-charcoal">
              {field.label}
              {field.required ? " *" : ""}
            </span>
            {field.field_type === "long_text" ? (
              <textarea
                rows={5}
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 outline-none ring-0"
                placeholder={field.placeholder ?? ""}
                {...form.register(`values.${field.id}`)}
              />
            ) : (
              <input
                className="w-full rounded-xl border border-border bg-surface px-4 py-3 outline-none ring-0"
                placeholder={field.placeholder ?? ""}
                {...form.register(`values.${field.id}`)}
              />
            )}
          </label>
        ))}
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="sticky-mobile-actions flex flex-col gap-3 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={() => {
            startTransition(() => {
              void persist(false);
            });
          }}
          className="inline-flex items-center justify-center rounded-xl border border-border px-5 py-3 text-sm font-medium text-charcoal transition hover:bg-black/5"
        >
          Save progress
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-xl bg-navy px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {isPending ? "Continuing..." : "Save and continue"}
        </button>
      </div>
    </form>
  );
}
