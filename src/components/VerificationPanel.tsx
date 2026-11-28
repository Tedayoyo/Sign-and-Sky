import type { VTest, VBranch } from "@/lib/research";

// The pre-registered test of one sign from the archived verification run, with the same prediction scored in every
// earlier year (the climatology forecaster) so the reader can see what chance alone would give.

export type VerifyText = {
  title: string; intro: string; rule: string; outcome: string; window: string; observed: string; total: string; percentile: string;
  happened: string; yes: string; no: string; score: string; zeroSkill: string; p: string; era5: string; agree: string; disagree: string;
  range: string; histTitle: string; histHelp: string; histTarget: string; histMean: string; branchesTitle: string; branchesIntro: string;
  branch: string; statusConfirmed: string; statusTiming: string; source: string;
};

const nf = (n: number, dp = 1) => n.toLocaleString("en", { minimumFractionDigits: dp, maximumFractionDigits: dp });

function NullChart({ test, history, t }: { test: VTest; history: [number, number, number][]; t: VerifyText }) {
  const target = { year: Number(test.start.slice(0, 4)), score: test.score, happened: test.happened };
  const pts = [...history.map(([year, happened, score]) => ({ year, happened, score })), { ...target, target: true }];
  const W = 680, H = 200, L = 30, R = 8, T = 10, B = 24;
  const bw = (W - L - R) / pts.length;
  const y = (v: number) => T + (1 - v / 10) * (H - T - B);
  return (
    <figure className="nullchart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${t.histTitle}. ${t.histTarget}: ${nf(test.score)}; ${t.histMean}: ${nf(test.null_mean, 2)}`}>
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line className="ev-grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text className="ev-axis" x={L - 6} y={y(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {pts.map((p, i) => {
          const isT = "target" in p;
          return (
            <rect key={p.year} x={L + i * bw + 1} width={Math.max(1, bw - 2)} y={y(p.score)} height={Math.max(1, y(0) - y(p.score))} rx={1.5} className={isT ? "nullchart__target" : p.happened ? "nullchart__hit" : "nullchart__miss"}>
              <title>{`${p.year}: ${nf(p.score)}${isT ? ` (${t.histTarget})` : ""}`}</title>
            </rect>
          );
        })}
        <line className="nullchart__mean" x1={L} x2={W - R} y1={y(test.null_mean)} y2={y(test.null_mean)} />
        {[pts[0].year, 2000, pts.at(-1)!.year].map((yr) => {
          const i = pts.findIndex((p) => p.year === yr);
          return i < 0 ? null : (
            <text key={yr} className="ev-axis" x={L + i * bw + bw / 2} y={H - 6} textAnchor="middle">
              {yr}
            </text>
          );
        })}
      </svg>
      <figcaption className="small muted">
        <span className="nullchart__key nullchart__key--target" /> {t.histTarget} · <span className="nullchart__key nullchart__key--hit" /> {t.happened} · <span className="nullchart__key nullchart__key--mean" /> {t.histMean} ({nf(test.null_mean, 2)})
      </figcaption>
    </figure>
  );
}

export function VerificationPanel({ tests, branches, history, era5, range, outcomeName, t, fmtDate }: {
  tests: VTest[]; branches: VBranch[]; history: Record<string, [number, number, number][]>; era5: Record<string, { happened: number; score: number; total_mm: number }>;
  range?: [number, number]; outcomeName: (o: string) => string; t: VerifyText; fmtDate: (iso: string) => string;
}) {
  return (
    <section className="verify" id="verification" aria-labelledby="verify-title">
      <h2 id="verify-title">{t.title}</h2>
      <p className="muted">{t.intro}</p>
      {tests.map((x) => {
        const e = era5[`${x.sign_id}-${x.test}`];
        return (
          <article key={x.test} className="verify__test">
            <dl className="verify__facts">
              <div><dt>{t.rule}</dt><dd>{x.rule} · {x.status === "confirmed" ? t.statusConfirmed : t.statusTiming}</dd></div>
              <div><dt>{t.observed}</dt><dd>{fmtDate(x.obs)}</dd></div>
              <div><dt>{t.outcome}</dt><dd>{outcomeName(x.outcome)}</dd></div>
              <div><dt>{t.window}</dt><dd>{fmtDate(x.start)} – {fmtDate(x.end)}</dd></div>
              <div><dt>{t.total}</dt><dd>{nf(x.total_mm)} mm</dd></div>
              <div><dt>{t.percentile}</dt><dd>{nf(x.percentile, 2)}</dd></div>
              <div><dt>{t.happened}</dt><dd className={x.happened ? "is-yes" : "is-no"}>{x.happened ? t.yes : t.no}</dd></div>
              <div><dt>{t.score}</dt><dd><strong>{nf(x.score)}</strong> / 10</dd></div>
              <div><dt>{t.zeroSkill}</dt><dd>{nf(x.null_mean, 2)}</dd></div>
              <div><dt>{t.p}</dt><dd>{nf(x.p_value, 3)}</dd></div>
              {e && (
                <div>
                  <dt>{t.era5}</dt>
                  <dd>
                    {nf(e.total_mm)} mm · {nf(e.score)} · {e.happened === x.happened ? t.agree : t.disagree}
                  </dd>
                </div>
              )}
              {range && tests.length === 1 && (
                <div><dt>{t.range}</dt><dd>{nf(range[0])} – {nf(range[1])}</dd></div>
              )}
            </dl>
            {history[`${x.sign_id}-${x.test}`] && (
              <>
                <h3 className="verify__h3">{t.histTitle}</h3>
                <p className="small muted">{t.histHelp}</p>
                <NullChart test={x} history={history[`${x.sign_id}-${x.test}`]} t={t} />
              </>
            )}
          </article>
        );
      })}
      {branches.length > 0 && (
        <article className="verify__test">
          <h3 className="verify__h3">{t.branchesTitle}</h3>
          <p className="muted">{t.branchesIntro}</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t.branch}</th>
                  <th scope="col">{t.observed}</th>
                  <th scope="col">{t.outcome}</th>
                  <th scope="col">{t.window}</th>
                  <th scope="col">{t.total}</th>
                  <th scope="col">{t.score}</th>
                  <th scope="col">{t.zeroSkill}</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((b, i) => (
                  <tr key={i}>
                    <td>{b.branch}</td>
                    <td>{fmtDate(b.obs)}</td>
                    <td>{outcomeName(b.outcome)}</td>
                    <td>{fmtDate(b.start)} – {fmtDate(b.end)}</td>
                    <td className="num">{nf(b.total_mm)}</td>
                    <td className="num">{nf(b.score)}</td>
                    <td className="num">{nf(b.null_mean, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      )}
      <p className="small muted">{t.source}</p>
    </section>
  );
}
