import type { Analytics, RiskFlag } from "@/lib/types";
import { PRIORITIES, EDITORIAL_RISKS, BRAND } from "@/lib/config";

function pct(v: number, max: number) {
  return max > 0 ? Math.round((v / max) * 100) : 0;
}

function colorFor(name: string): "red" | "amber" | "steel" {
  if (/carthage|fulton|nist|security/i.test(name)) return "red";
  if (/roadmaster|bourbon|webb|reactive/i.test(name)) return "amber";
  return "steel";
}

export default function Dashboard({
  data,
  source,
  updatedAt,
  uploadControl,
}: {
  data: Analytics;
  source: "live link" | "this browser";
  updatedAt?: string;
  uploadControl: React.ReactNode;
}) {
  const m = data.meta;
  const maxReach = data.clientReach[0]?.briefs ?? 1;
  const maxMix = data.workMix[0]?.count ?? 1;
  const maxEng = data.engagement[0]?.total ?? 1;

  const statLine = (ref?: { type: "client" | "workstream"; key: string }) => {
    if (!ref) return "Single owner · low visibility";
    if (ref.type === "client") {
      const c = data.clientReach.find((x) => x.name === ref.key);
      return c ? (
        <>
          <b>{c.briefs}</b> briefs · <b>{c.people}</b> {c.people === 1 ? "person" : "people"}
        </>
      ) : "—";
    }
    const w = data.workMix.find((x) => x.name === ref.key);
    return w ? <><b>{w.count}</b> mentions · heaviest category</> : "—";
  };

  const risks: RiskFlag[] = [...EDITORIAL_RISKS, ...data.autoRisks];

  return (
    <div className="wrap">
      <header>
        <div className="tag">{BRAND.org} · {BRAND.unit}</div>
        <h1>{BRAND.title}</h1>
        <p className="sub">{BRAND.tagline}</p>
        <div className="meta">
          <span><b>{m.total}</b> standups</span>
          <span><b>{m.contributors}</b> contributors</span>
          {m.windowStart && m.windowEnd && (
            <span>Window <b>{m.windowStart} – {m.windowEnd}</b></span>
          )}
          {uploadControl}
          <span className="srcbadge">
            Source: {source}{updatedAt ? ` · updated ${new Date(updatedAt).toLocaleString()}` : ""}
          </span>
        </div>
      </header>

      <div className="kpis">
        <div className="kpi"><div className="n">{m.namedWorkstreams}</div><div className="l">Named client workstreams</div></div>
        <div className="kpi accent">
          <div className="n">{data.clientReach[0]?.name.split(" ")[0] ?? "—"}</div>
          <div className="l">Most-touched · {data.clientReach[0]?.people ?? 0} people</div>
        </div>
        <div className="kpi"><div className="n">{m.topWorkstream.split(" ")[0]}</div><div className="l">Heaviest category · {data.workMix[0]?.count ?? 0} hits</div></div>
        <div className="kpi"><div className="n">{m.placeholders}</div><div className="l">Placeholder / non-data entries</div></div>
      </div>

      <section>
        <div className="eyebrow"><span className="num mono">01</span><h2>Where to focus — ranked group priorities</h2><span className="hint">stats refresh from upload</span></div>
        {PRIORITIES.map((p, i) => (
          <div className="pcard" key={i}>
            <div className="rank mono">{i + 1}</div>
            <div>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <div className="stat">{statLine(p.statRef)}</div>
            </div>
            <div className="right"><span className={`chip ${p.chipKind}`}>{p.chip}</span></div>
          </div>
        ))}
      </section>

      <section>
        <div className="eyebrow"><span className="num mono">02</span><h2>Client &amp; project reach</h2><span className="hint">standups mentioning each · people in parens</span></div>
        <div className="bars">
          {data.clientReach.slice(0, 14).map((c) => (
            <div className="row" key={c.name}>
              <div className="name">{c.name}</div>
              <div className="track"><div className={`fill ${colorFor(c.name)}`} style={{ width: pct(c.briefs, maxReach) + "%" }} /></div>
              <div className="val">{c.briefs} <small>({c.people})</small></div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="eyebrow"><span className="num mono">03</span><h2>Work mix across the team</h2><span className="hint">standups referencing each category</span></div>
        <div className="bars">
          {data.workMix.map((w) => (
            <div className="row" key={w.name}>
              <div className="name">{w.name}</div>
              <div className="track"><div className={`fill ${colorFor(w.name)}`} style={{ width: pct(w.count, maxMix) + "%" }} /></div>
              <div className="val">{w.count}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="eyebrow"><span className="num mono">04</span><h2>Risk flags worth a CTO's eyes</h2></div>
        <div className="risks">
          {risks.map((r, i) => (
            <div className={`rk ${r.tone === "amber" ? "amber" : ""}`} key={i}>
              <h4><span className="d" />{r.title}{r.source === "auto" && <span className="autotag">auto</span>}</h4>
              <p>{r.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="eyebrow"><span className="num mono">05</span><h2>Standup engagement</h2><span className="hint">submissions · hatched = placeholder</span></div>
        <div className="bars">
          {data.engagement.map((e) => {
            const realW = pct(e.real, maxEng);
            const phW = pct(e.total - e.real, maxEng);
            return (
              <div className="row" key={e.name}>
                <div className="name">{e.name}</div>
                <div className="track">
                  <div className="fill steel" style={{ width: realW + "%" }} />
                  {phW > 0 && <div className="fill ph" style={{ width: phW + "%" }} />}
                </div>
                <div className="val">{e.real}{e.total !== e.real && <small>+{e.total - e.real}</small>}</div>
              </div>
            );
          })}
        </div>
      </section>

      <footer>
        <span>Generated from the Morning Brief standup export{m.windowStart ? ` · ${m.windowStart} – ${m.windowEnd}` : ""}</span>
        <span className="mono">{BRAND.org} — {BRAND.unit}</span>
      </footer>
    </div>
  );
}
