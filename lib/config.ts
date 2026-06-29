// ─────────────────────────────────────────────────────────────────────────────
// EDIT THIS FILE to evolve the dashboard. Everything here is the human layer:
// which clients/workstreams to track, and the editorial narrative on top of the
// auto-computed charts. The charts themselves always reflect the uploaded data.
// ─────────────────────────────────────────────────────────────────────────────

import type { Priority, RiskFlag } from "./types";

// Map a display name -> keywords searched (case-insensitive) in each brief.
// Add a line when you onboard a client; the reach chart picks it up automatically.
export const CLIENTS: Record<string, string[]> = {
  "Traverse Group": ["traverse"],
  "City of Carthage": ["carthage"],
  "Roadmaster": ["roadmaster"],
  "AT&T work": ["at&t", "att "],
  "City of Fulton": ["fulton"],
  "Macon County": ["macon"],
  "Howell County": ["howell"],
  "Link One": ["link one", "l10", "l1 "],
  "Redneck": ["redneck"],
  "Miller Pecan": ["miller pecan", "pecan"],
  "Bourbon County": ["bourbon"],
  "Webb City": ["webb city"],
  "MCA": ["mca"],
  "Jasper County": ["jasper", "jasco"],
  "Lafayette": ["lafayette"],
  "Girard Medical": ["girard", "gmc"],
  "Lawrence County": ["lawrence"],
  "PBOS/Peoples Bank": ["pbos"],
  "SBT/Security Bank": ["sbt", "security bank"],
};

// Workstream categories -> keywords. A brief can count toward several.
export const WORKSTREAMS: Record<string, string[]> = {
  "QBR & Account": ["qbr", "tbr", "l10 ", "scorecard", "review", "heartbeat"],
  "Sales / Quotes": ["quote", "opp", "proposal", "sow"],
  "Security & Compliance": ["security", "nist", "cjis", "pci", "esa", "sra", "remediat", "assessment", "shield", "mfa", "gap analy", "policies", "scan"],
  "Onboarding / Deploy": ["onboard", "deploy", "rmm", "screenconnect", "re-image", "reimage", "license upgrade", "autopilot", "tools to", "build out", "buildout"],
  "Reactive / Service": ["service issue", "fall out", "fix network", "outage", "triage", "issues", "dc1", "migration", "server"],
};

// Tuning knobs.
export const TUNING = {
  // A brief counts as a placeholder if it contains this token and is very short.
  placeholderToken: "d&e",
  placeholderMaxLen: 40,
  // A client carried by a single person with at least this many briefs is a
  // key-person risk and gets auto-flagged.
  singleOwnerMinBriefs: 5,
};

// ── Editorial layer ──────────────────────────────────────────────────────────
// The narrative judgment that sits above the data. The stat lines under each
// priority are pulled live from the upload via `statRef`, so prose stays stable
// while numbers refresh. Reword these weekly, or wire an LLM to draft them.

export const PRIORITIES: Priority[] = [
  {
    title: "Close out Traverse Group deployment",
    body: "The most cross-cutting project of the period — RMM/ScreenConnect, MS license upgrade + COR, OneDrive, device deployment, phone quote. Spread across many people, highest risk of pieces slipping between owners.",
    chip: "Active — needs single owner",
    chipKind: "active",
    statRef: { type: "client", key: "Traverse Group" },
  },
  {
    title: "Convert the security / compliance block to billed & closed",
    body: "Carthage NIST policies, Fulton scans + CJIS/NIST, Lawrence ESA, SRA remediations. Carthage is delivered and waiting to bill — revenue on the table. Fulton and Macon are each carried by one person.",
    chip: "Revenue at risk",
    chipKind: "risk",
    statRef: { type: "client", key: "City of Carthage" },
  },
  {
    title: "Push the quote pipeline over the line",
    body: "Roadmaster Axcient project (awaiting signature), MCA, Lafayette, Miller Pecan, County of Barton automation. Several are one signature from revenue.",
    chip: "Signature-ready",
    chipKind: "watch",
    statRef: { type: "client", key: "Roadmaster" },
  },
  {
    title: "Protect the QBR engine from burning out the same few people",
    body: "The heaviest work category and the steady business rhythm. Scheduling/follow-up sits on Brie; prep and delivery on Adam and Brian.",
    chip: "Steady-state load",
    chipKind: "active",
    statRef: { type: "workstream", key: "QBR & Account" },
  },
  {
    title: "Finish the Azure → Pax8 channel migration (all clients)",
    body: "Carried quietly and affecting every client's licensing. Big blast radius, low visibility, effectively one owner.",
    chip: "Low visibility",
    chipKind: "watch",
  },
];

// Editorial risks that the data can't infer on its own. Auto risks
// (single-owner concentration, data quality) are computed and merged in.
export const EDITORIAL_RISKS: RiskFlag[] = [
  {
    title: "Delivered work not yet billed",
    detail: "Carthage NIST package is out the door with a follow-up to confirm we're good to bill. Until invoiced it's completed work earning nothing.",
    tone: "red",
    source: "editorial",
  },
  {
    title: "Recurring reactive fallout",
    detail: "Bourbon County and Webb City keep resurfacing as unplanned service issues — the pattern that quietly eats strategic capacity.",
    tone: "amber",
    source: "editorial",
  },
];

export const BRAND = {
  org: "Stronghold Data",
  unit: "vCIO / CX",
  title: "Team Operations Brief",
  tagline:
    "What the team is actually carrying, pulled from the daily morning-brief standups. Ranked by how many people are touching each item and how often it resurfaces.",
};
