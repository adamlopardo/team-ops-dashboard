import type { RawBrief, Analytics, RiskFlag } from "./types";
import { CLIENTS, WORKSTREAMS, TUNING } from "./config";

const blob = (b: RawBrief) => (b.important + " ; " + b.other).toLowerCase();

const isPlaceholder = (b: RawBrief) => {
  const t = (b.important + b.other).toLowerCase();
  return t.includes(TUNING.placeholderToken) && t.length < TUNING.placeholderMaxLen;
};

function fmtDate(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return undefined;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

// Deterministic: same input always yields the same dashboard.
export function computeAnalytics(briefs: RawBrief[]): Analytics {
  const contributors = new Set(briefs.map((b) => b.name)).size;
  const placeholders = briefs.filter(isPlaceholder).length;

  const clientReach = Object.entries(CLIENTS)
    .map(([name, kws]) => {
      const hits = briefs.filter((b) => kws.some((k) => blob(b).includes(k)));
      return { name, briefs: hits.length, people: new Set(hits.map((h) => h.name)).size };
    })
    .filter((c) => c.briefs > 0)
    .sort((a, b) => b.briefs - a.briefs);

  const workMix = Object.entries(WORKSTREAMS)
    .map(([name, kws]) => ({
      name,
      count: briefs.filter((b) => kws.some((k) => blob(b).includes(k))).length,
    }))
    .sort((a, b) => b.count - a.count);

  const byPerson: Record<string, { total: number; placeholder: number }> = {};
  for (const b of briefs) {
    byPerson[b.name] ??= { total: 0, placeholder: 0 };
    byPerson[b.name].total++;
    if (isPlaceholder(b)) byPerson[b.name].placeholder++;
  }
  const engagement = Object.entries(byPerson)
    .map(([name, v]) => ({ name, total: v.total, real: v.total - v.placeholder }))
    .sort((a, b) => b.total - a.total);

  // Auto-derived risks.
  const autoRisks: RiskFlag[] = [];
  const singleOwner = clientReach.filter(
    (c) => c.people === 1 && c.briefs >= TUNING.singleOwnerMinBriefs
  );
  if (singleOwner.length) {
    autoRisks.push({
      title: "Single-owner concentration",
      detail: `Key-person risk: ${singleOwner
        .map((c) => `${c.name} (${c.briefs} briefs, 1 person)`)
        .join(", ")}.`,
      tone: "red",
      source: "auto",
    });
  }
  if (placeholders > 0) {
    const worst = engagement
      .map((e) => ({ name: e.name, ph: e.total - e.real }))
      .filter((e) => e.ph > 0)
      .sort((a, b) => b.ph - a.ph)[0];
    autoRisks.push({
      title: "Standup data quality",
      detail: `${placeholders} of ${briefs.length} entries are placeholders${
        worst ? `, ${worst.ph} of them from ${worst.name}` : ""
      } — those submitters are invisible in the work picture.`,
      tone: "amber",
      source: "auto",
    });
  }

  const times = briefs.map((b) => b.submittedAt).filter(Boolean).sort() as string[];

  return {
    meta: {
      total: briefs.length,
      contributors,
      placeholders,
      namedWorkstreams: clientReach.length,
      topWorkstream: workMix[0]?.name ?? "—",
      windowStart: fmtDate(times[0]),
      windowEnd: fmtDate(times[times.length - 1]),
    },
    clientReach,
    workMix,
    engagement,
    autoRisks,
  };
}
