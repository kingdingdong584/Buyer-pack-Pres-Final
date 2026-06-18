import { format } from "date-fns";
import type {
  ModuleRecord,
  Profile,
  SystemRecord,
  WorksheetFieldRecord,
  WorksheetResponseRowRecord
} from "@/types/database";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderRows(fields: WorksheetFieldRecord[], rows: WorksheetResponseRowRecord[]) {
  const headers = fields.map((field) => `<th>${escapeHtml(field.label)}</th>`).join("");
  const body = rows
    .map((row) => {
      const cells = fields
        .map((field) => `<td>${escapeHtml(String(row.values[field.id] ?? ""))}</td>`)
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");

  return `
    <table>
      <thead><tr>${headers}</tr></thead>
      <tbody>${body || `<tr><td colspan="${fields.length}">No worksheet responses captured.</td></tr>`}</tbody>
    </table>
  `;
}

export function buildBusinessAssetReportHtml({
  profile,
  system,
  modules,
  fieldMap,
  rowMap,
  completedAt
}: {
  profile: Profile | null;
  system: SystemRecord;
  modules: ModuleRecord[];
  fieldMap: Map<string, WorksheetFieldRecord[]>;
  rowMap: Map<string, WorksheetResponseRowRecord[]>;
  completedAt?: string | null;
}) {
  const ownerName = profile?.full_name || "Owner";
  const owners = new Set<string>();
  const reviewDates = new Set<string>();
  const nextActions: string[] = [];

  for (const module of modules) {
    const fields = fieldMap.get(module.id) ?? [];
    const rows = rowMap.get(module.id) ?? [];
    for (const row of rows) {
      for (const field of fields) {
        const label = field.label.toLowerCase();
        const value = String(row.values[field.id] ?? "").trim();
        if (!value) continue;
        if (label.includes("owner")) owners.add(value);
        if (label.includes("review date")) reviewDates.add(value);
        if (label.includes("next action")) nextActions.push(value);
      }
    }
  }

  const moduleSections = modules
    .map((module) => {
      const fields = fieldMap.get(module.id) ?? [];
      const rows = rowMap.get(module.id) ?? [];
      return `
        <section class="card">
          <p class="eyebrow">Module</p>
          <h2>${escapeHtml(module.title)}</h2>
          <p class="muted"><strong>Mission:</strong> ${escapeHtml(module.mission)}</p>
          <p class="muted"><strong>Transition:</strong> ${escapeHtml(module.transition)}</p>
          ${fields.length ? renderRows(fields, rows) : "<p class='muted'>No worksheet structure available.</p>"}
        </section>
      `;
    })
    .join("");

  const ownerList = [...owners].length ? [...owners].map(escapeHtml).join(", ") : ownerName;
  const reviewDateList = [...reviewDates].length ? [...reviewDates].map(escapeHtml).join(", ") : "Not set";
  const nextActionList = nextActions.length
    ? `<ul>${nextActions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : "<p class='muted'>No next actions captured yet.</p>";

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Business Asset Report</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; background: #f7f5f0; color: #1f2430; margin: 0; padding: 32px; }
          .page { max-width: 960px; margin: 0 auto; }
          .hero { background: #0e1a2b; color: white; padding: 32px; border-radius: 24px; }
          .eyebrow { text-transform: uppercase; letter-spacing: .2em; color: #b08d57; font-size: 12px; font-weight: 700; }
          .hero .eyebrow { color: #d1b17b; }
          h1 { margin: 12px 0 0; font-size: 40px; line-height: 1.1; }
          h2 { margin: 8px 0 16px; font-size: 24px; }
          .meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 24px; }
          .meta-card, .card { background: white; border: 1px solid #e7e1d6; border-radius: 20px; padding: 24px; }
          .grid { display: grid; gap: 16px; grid-template-columns: repeat(2, minmax(0, 1fr)); margin-top: 24px; }
          .stack { display: grid; gap: 16px; margin-top: 24px; }
          .muted { color: #5b6472; line-height: 1.7; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 14px; }
          th, td { border: 1px solid #e7e1d6; padding: 12px; text-align: left; vertical-align: top; }
          th { background: #faf8f3; }
          ul { padding-left: 20px; line-height: 1.7; }
        </style>
      </head>
      <body>
        <div class="page">
          <section class="hero">
            <p class="eyebrow">Business Asset Report</p>
            <h1>${escapeHtml(system.title)}</h1>
            <div class="meta">
              <div><strong>Owner</strong><br />${escapeHtml(ownerName)}</div>
              <div><strong>Completion date</strong><br />${escapeHtml(completedAt ? format(new Date(completedAt), "MMMM d, yyyy") : format(new Date(), "MMMM d, yyyy"))}</div>
            </div>
          </section>

          <section class="grid">
            <div class="meta-card">
              <p class="eyebrow">System outcome</p>
              <p class="muted">${escapeHtml(system.outcome)}</p>
            </div>
            <div class="meta-card">
              <p class="eyebrow">Review dates</p>
              <p class="muted">${reviewDateList}</p>
            </div>
            <div class="meta-card">
              <p class="eyebrow">Owners</p>
              <p class="muted">${ownerList}</p>
            </div>
            <div class="meta-card">
              <p class="eyebrow">Next actions</p>
              ${nextActionList}
            </div>
          </section>

          <section class="stack">
            ${moduleSections}
          </section>
        </div>
      </body>
    </html>
  `;
}
