# Team Operations Brief — Dashboard

A self-updating operations dashboard built from the morning-brief standup export.
Upload the weekly `.xlsx` and it recomputes every chart. Same numbers, every week.

It is built so the **data source is swappable**: file upload today, a database later,
with nothing else changing.

---

## What it does

- You upload the weekly morning-brief export (`.xlsx`). It is parsed **in your browser**.
- The analytics engine computes client reach, work mix, engagement, KPIs, and auto risk
  flags — the exact logic validated against the original dataset (92 standups, Traverse
  19/6, the 27/24/24/15/11 work mix, etc.).
- The ranked priorities and a couple of risk notes are an **editorial layer** you control
  in `lib/config.ts`; their stat lines refresh from each upload automatically.

---

## Run it locally

Requires Node 18.18+ (Node 20 recommended).

```bash
npm install
npm run dev        # http://localhost:3000
```

Open the page, click **Upload weekly export**, choose the `.xlsx`. Done.

---

## Deploy to Git + Vercel

1. Create a new GitHub repo and push this folder:
   ```bash
   git init
   git add .
   git commit -m "Team ops dashboard"
   git branch -M main
   git remote add origin https://github.com/<you>/team-ops-dashboard.git
   git push -u origin main
   ```
2. Go to **vercel.com → Add New → Project**, import the repo. Vercel detects Next.js and
   deploys with no configuration. You get a URL like `team-ops-dashboard.vercel.app`.

That's the whole deploy. Each week you just open the URL and upload the new file.

---

## Make the link show the latest for everyone (so Avion just visits the URL)

By default the upload lives only in *your* browser — great for privacy, but a colleague
opening the link sees the upload prompt, not your data. To make the deployed link always
show the most recent upload:

1. In your Vercel project: **Storage → Create → Blob**. Connect it to the project.
   Vercel adds a `BLOB_READ_WRITE_TOKEN` env var automatically.
2. Redeploy (or it picks up on the next deploy).

Now every upload is saved, and anyone opening the link sees the latest dataset. No code
changes — the app detects the token and turns persistence on. Without the token it stays
upload-only.

**Important — this is real client data.** Once persistence is on, the dataset sits in
Vercel storage and anyone with the URL can view it. Protect the deployment:
Vercel **Project → Settings → Deployment Protection → Vercel Authentication** (or
Password Protection) so only your team can open it.

---

## Weekly workflow

1. Export the morning briefs to `.xlsx` (same export you already pull).
2. Open the dashboard URL.
3. Click **Upload weekly export** → pick the file. Charts refresh instantly.
4. (Optional) Reword the ranked priorities / editorial risks in `lib/config.ts`, commit,
   push — Vercel redeploys in ~30s. Or wire these to an LLM later to draft them for you.

To print or PDF for email: the page has print styling — just **Print → Save as PDF**.

---

## Evolving it (no engine changes needed)

Everything you'll want to tune lives in **`lib/config.ts`**:

- **Add/rename a client** → add a line to `CLIENTS` with its keywords. The reach chart
  picks it up next upload.
- **Adjust a workstream** → edit `WORKSTREAMS`.
- **Thresholds** (placeholder detection, single-owner risk) → `TUNING`.
- **Narrative** (priorities, editorial risks, branding) → `PRIORITIES`, `EDITORIAL_RISKS`,
  `BRAND`.

---

## Phase 2: point at a database instead of file uploads

The whole app speaks one shape: `RawBrief[]` (see `lib/types.ts`). The analytics engine
and every chart consume that and nothing else. To switch from uploads to a live source you
implement **one function** that returns `RawBrief[]` and call it from the GET handler in
`app/api/dataset/route.ts`. A worked Supabase example is in `lib/datasource.ts`.

Likely Phase 2 sources for you: a Supabase table the briefs land in, or a scheduled pull
from ConnectWise / ScalePad normalized into `RawBrief[]`. Either way the dashboard stays
the same.

---

## Project map

```
app/
  page.tsx              upload + load-latest + render (client)
  api/dataset/route.ts  optional persistence (Vercel Blob); the Phase-2 swap point
  globals.css           styling (dark ops-console theme)
lib/
  types.ts              the RawBrief[] contract
  config.ts             ← edit this: clients, workstreams, narrative, branding
  parse.ts              xlsx → RawBrief[] (resilient header matching)
  analytics.ts          RawBrief[] → all charts (validated logic)
  datasource.ts         Phase-2 database notes + Supabase example
components/
  Dashboard.tsx         the visual
```
