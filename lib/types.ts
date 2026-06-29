// Shared types for the dashboard.

// One row from the morning-brief export, normalized.
export interface RawBrief {
  name: string;        // submitter
  submittedAt?: string; // ISO string if available
  important: string;   // "Most important items" column
  other: string;       // "Other tasks on the radar" column
}

export interface ReachItem { name: string; briefs: number; people: number }
export interface MixItem { name: string; count: number }
export interface EngagementItem { name: string; total: number; real: number }

export interface RiskFlag {
  title: string;
  detail: string;
  tone: "red" | "amber";
  source: "auto" | "editorial";
}

export interface Priority {
  title: string;
  body: string;
  chip: string;
  chipKind: "active" | "risk" | "watch";
  // Optional link to a live metric so the stat line refreshes with each upload.
  statRef?: { type: "client" | "workstream"; key: string };
}

export interface Analytics {
  meta: {
    total: number;
    contributors: number;
    placeholders: number;
    namedWorkstreams: number;
    topWorkstream: string;
    windowStart?: string;
    windowEnd?: string;
  };
  clientReach: ReachItem[];
  workMix: MixItem[];
  engagement: EngagementItem[];
  autoRisks: RiskFlag[];
}
