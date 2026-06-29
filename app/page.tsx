"use client";

import { useEffect, useRef, useState } from "react";
import { parseWorkbook } from "@/lib/parse";
import { computeAnalytics } from "@/lib/analytics";
import type { Analytics, RawBrief } from "@/lib/types";
import Dashboard from "@/components/Dashboard";
import { BRAND } from "@/lib/config";

export default function Page() {
  const [data, setData] = useState<Analytics | null>(null);
  const [source, setSource] = useState<"live link" | "this browser">("this browser");
  const [updatedAt, setUpdatedAt] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // On load, try the persisted "latest" dataset (if Vercel Blob is configured).
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/dataset", { cache: "no-store" });
        const json = await res.json();
        if (json.briefs && Array.isArray(json.briefs) && json.briefs.length) {
          setData(computeAnalytics(json.briefs as RawBrief[]));
          setSource("live link");
          setUpdatedAt(json.updatedAt);
        }
      } catch {
        /* no persistence configured — fall through to upload */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleFile(file: File) {
    setErr(null);
    try {
      const buf = await file.arrayBuffer();
      const briefs = parseWorkbook(buf);
      if (!briefs.length) throw new Error("No rows found in that file.");
      setData(computeAnalytics(briefs));
      setSource("this browser");
      setUpdatedAt(new Date().toISOString());
      // Best-effort persist so the link shows the latest for everyone.
      fetch("/api/dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ briefs }),
      })
        .then((r) => r.json())
        .then((j) => { if (j.persisted) setSource("live link"); })
        .catch(() => {});
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not read that file.");
    }
  }

  const uploadControl = (
    <label className="uploadbtn">
      Upload weekly export
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </label>
  );

  if (loading) return <div className="loading">Loading latest dataset…</div>;

  if (!data) {
    return (
      <div className="wrap">
        <div className="empty">
          <h1>{BRAND.title}</h1>
          <p>Drop this week&rsquo;s morning-brief export to build the dashboard. Your file is read in the browser — nothing leaves your machine unless persistence is enabled.</p>
          <div
            className={`drop ${over ? "over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault(); setOver(false);
              if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
            }}
          >
            <label className="uploadbtn">
              Choose .xlsx file
              <input type="file" accept=".xlsx,.xls" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
            </label>
            <p style={{ marginTop: 16, marginBottom: 0, fontSize: 12 }}>or drag it here</p>
          </div>
          {err && <div className="err">{err}</div>}
        </div>
      </div>
    );
  }

  return (
    <>
      <Dashboard data={data} source={source} updatedAt={updatedAt} uploadControl={uploadControl} />
      {err && <div className="wrap"><div className="err">{err}</div></div>}
    </>
  );
}
