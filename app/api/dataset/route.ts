import { NextResponse } from "next/server";
import type { RawBrief } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PREFIX = "team-ops/dataset-";
const hasBlob = () => !!process.env.BLOB_READ_WRITE_TOKEN;

// GET: return the most recently persisted dataset, or { briefs: null } if none /
// no storage configured (the client then shows the upload prompt).
export async function GET() {
  if (!hasBlob()) return NextResponse.json({ briefs: null, persisted: false });
  try {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: PREFIX });
    if (!blobs.length) return NextResponse.json({ briefs: null, persisted: true });
    blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
    const res = await fetch(blobs[0].url, { cache: "no-store" });
    const data = await res.json();
    return NextResponse.json({
      briefs: data.briefs ?? null,
      updatedAt: data.updatedAt,
      persisted: true,
    });
  } catch {
    return NextResponse.json({ briefs: null, persisted: false });
  }
}

// POST: persist a parsed dataset so the deployed URL shows the latest for everyone.
export async function POST(req: Request) {
  if (!hasBlob()) return NextResponse.json({ persisted: false });
  try {
    const body = (await req.json()) as { briefs: RawBrief[] };
    if (!Array.isArray(body.briefs)) {
      return NextResponse.json({ error: "Expected { briefs: [] }" }, { status: 400 });
    }
    const { put, list, del } = await import("@vercel/blob");
    const payload = JSON.stringify({ briefs: body.briefs, updatedAt: new Date().toISOString() });
    await put(`${PREFIX}${Date.now()}.json`, payload, {
      access: "public",
      contentType: "application/json",
    });
    try {
      const { blobs } = await list({ prefix: PREFIX });
      blobs.sort((a, b) => +new Date(b.uploadedAt) - +new Date(a.uploadedAt));
      await Promise.all(blobs.slice(5).map((b) => del(b.url)));
    } catch {
      /* cleanup is non-critical */
    }
    return NextResponse.json({ persisted: true });
  } catch (e) {
    return NextResponse.json({ persisted: false, error: String(e) }, { status: 500 });
  }
}
