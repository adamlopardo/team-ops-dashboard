import * as XLSX from "xlsx";
import type { RawBrief } from "./types";

// Find a column key whose header contains a fragment (case-insensitive).
function findKey(row: Record<string, unknown>, frag: string): string | undefined {
  return Object.keys(row).find((k) => k.toLowerCase().includes(frag.toLowerCase()));
}

// Parse the morning-brief export. Resilient to trailing spaces in headers,
// renamed sheets, and minor column-label drift week to week.
export function parseWorkbook(buf: ArrayBuffer): RawBrief[] {
  const wb = XLSX.read(buf, { type: "array", cellDates: true });
  const sheetName =
    wb.SheetNames.find((n) => /morning brief/i.test(n)) ?? wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    wb.Sheets[sheetName],
    { defval: "" }
  );
  if (rows.length === 0) return [];

  const sample = rows[0];
  const kImp = findKey(sample, "most important");
  const kOth = findKey(sample, "other tasks");
  const kName = findKey(sample, "submitter's name") ?? findKey(sample, "name");
  const kTime = findKey(sample, "submit time") ?? findKey(sample, "time");

  if (!kImp || !kName) {
    throw new Error(
      "Could not find the expected columns (a submitter name and a 'most important items' column). Is this the morning-brief export?"
    );
  }

  return rows
    .map((r) => {
      const t = r[kTime as string];
      let submittedAt: string | undefined;
      if (t instanceof Date) submittedAt = t.toISOString();
      else if (t) submittedAt = String(t);
      return {
        name: String(r[kName] ?? "").trim(),
        important: String(r[kImp] ?? ""),
        other: kOth ? String(r[kOth] ?? "") : "",
        submittedAt,
      };
    })
    .filter((b) => b.name.length > 0);
}
