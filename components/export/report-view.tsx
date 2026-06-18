"use client";

import { useState } from "react";
import type { ModuleRecord, SystemRecord, WorksheetFieldRecord, WorksheetResponseRowRecord } from "@/types/database";

function extractRollups(
  modules: ModuleRecord[],
  fieldMap: Map<string, WorksheetFieldRecord[]>,
  rowMap: Map<string, WorksheetResponseRowRecord[]>
) {
  const owners = new Set<string>();
  const nextActions = new Set<string>();
  const reviewDates = new Set<string>();

  for (const module of modules) {
    const fields = fieldMap.get(module.id) ?? [];
    const rows = rowMap.get(module.id) ?? [];

    for (const row of rows) {
      for (const field of fields) {
        const value = String(row.values[field.id] ?? "").trim();
        if (!value) continue;
        const label = field.label.toLowerCase();
        if (label.includes("owner")) owners.add(value);
        if (label.includes("next action")) nextActions.add(value);
        if (label.includes("review date")) reviewDates.add(value);
      }
    }
  }

  return {
    owners: [...owners],
    nextActions: [...nextActions],
    reviewDates: [...reviewDates]
  };
}

export function ReportView({
  system,
  userName,
  modules,
  fieldMap,
  rowMap,
  completedAt
}: {
  system: SystemRecord;
  userName: string;
  modules: ModuleRecord[];
  fieldMap: Map<string, WorksheetFieldRecord[]>;
  rowMap: Map<string, WorksheetResponseRowRecord[]>;
  completedAt: string | null;
}) {
  const [status, setStatus] = useState("Idle");
  const { owners, nextActions, reviewDates } = extractRollups(modules, fieldMap, rowMap);

  async function handleGenerateExport() {
    setStatus("Generating...");
    const response = await fetch(`/api/exports/${system.id}`, { method: "POST" });
    const payload = await response.json();

    if (!response.ok || !payload.ok) {
      setStatus(payload.error ?? "Export failed");
      return;
    }

    setStatus("Ready");
    window.open(payload.pdfUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6">
      <div className="surface-card p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="eyebrow">Business Asset Report</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">{system.title}</h1>
            <p className="mt-3 max-w-3xl text-base leading-8 text-muted">{system.outcome}</p>
          </div>
          <button
            onClick={() => void handleGenerateExport()}
            className="inline-flex items-center justify-center rounded-xl bg-navy px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            Generate export
          </button>
        </div>

        <dl className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <dt className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Owner</dt>
            <dd className="mt-2 text-base text-muted">{userName}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Completion date</dt>
            <dd className="mt-2 text-base text-muted">{completedAt ? new Date(completedAt).toLocaleDateString() : "In progress"}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Owners</dt>
            <dd className="mt-2 text-base text-muted">{owners.join(", ") || userName}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold uppercase tracking-[0.18em] text-gold">Review dates</dt>
            <dd className="mt-2 text-base text-muted">{reviewDates.join(", ") || "Not set"}</dd>
          </div>
        </dl>

        <div className="mt-4 rounded-2xl border border-border px-4 py-3 text-sm text-muted">{status}</div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="surface-card p-6">
          <h2 className="text-xl font-semibold">Next actions</h2>
          <ul className="mt-4 space-y-2 text-sm leading-7 text-muted">
            {(nextActions.length ? nextActions : ["No next actions captured yet."]).map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
        </section>

        <section className="surface-card p-6">
          <h2 className="text-xl font-semibold">Module decisions</h2>
          <ul className="mt-4 space-y-2 text-sm leading-7 text-muted">
            {modules.map((module) => (
              <li key={module.id}>• {module.title}</li>
            ))}
          </ul>
        </section>
      </div>

      <div className="space-y-6">
        {modules.map((module) => {
          const fields = fieldMap.get(module.id) ?? [];
          const rows = rowMap.get(module.id) ?? [];
          return (
            <section key={module.id} className="surface-card p-6">
              <h2 className="text-2xl font-semibold tracking-tight">{module.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted">{module.mission}</p>

              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full border-collapse text-sm">
                  <thead>
                    <tr>
                      {fields.map((field) => (
                        <th key={field.id} className="border border-border bg-black/5 px-4 py-3 text-left font-medium">
                          {field.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(rows.length ? rows : [{ id: "empty", values: {} } as WorksheetResponseRowRecord]).map((row) => (
                      <tr key={row.id}>
                        {fields.map((field) => (
                          <td key={field.id} className="border border-border px-4 py-3 text-muted">
                            {String(row.values[field.id] ?? "—")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
