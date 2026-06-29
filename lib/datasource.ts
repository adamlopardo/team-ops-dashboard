// ─────────────────────────────────────────────────────────────────────────────
// DATA SOURCE SEAM
//
// Today the app has two ways to get data, both producing the same RawBrief[]:
//   1. Browser upload  — you drop the weekly xlsx; it's parsed client-side.
//   2. Persisted latest — if Vercel Blob is configured, the last upload is saved
//      so anyone visiting the URL (e.g. Avion) sees the most recent dataset.
//
// PHASE 2 (database): when you're ready to point at a real source — Supabase,
// a ConnectWise/ScalePad pull, or a direct table of standups — you only need to
// implement one function that returns RawBrief[]. Nothing downstream changes:
// the analytics engine and the entire dashboard already speak RawBrief[].
//
// Example Supabase implementation (uncomment after `npm i @supabase/supabase-js`
// and setting SUPABASE_URL / SUPABASE_ANON_KEY in Vercel env vars):
//
//   import { createClient } from "@supabase/supabase-js";
//   export async function fetchFromSupabase(): Promise<RawBrief[]> {
//     const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
//     const { data, error } = await db
//       .from("morning_briefs")
//       .select("name, submitted_at, important, other");
//     if (error) throw error;
//     return (data ?? []).map((r) => ({
//       name: r.name,
//       submittedAt: r.submitted_at,
//       important: r.important ?? "",
//       other: r.other ?? "",
//     }));
//   }
//
// Then in app/api/dataset/route.ts, swap the GET body to call fetchFromSupabase()
// instead of reading from Blob. The dashboard keeps working unchanged.
// ─────────────────────────────────────────────────────────────────────────────

export type {}; // module marker
