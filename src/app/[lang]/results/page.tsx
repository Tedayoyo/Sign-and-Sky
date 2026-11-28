import type { Metadata } from "next";
import Link from "next/link";
import { dict, fmt } from "@/lib/i18n";
import { publishedSigns, tr } from "@/lib/records";
import { trustLevel } from "@/lib/scoring";
import { TrustBadge } from "@/components/Gauge";
import { ScoreRing } from "@/components/ScoreRing";
import { Reveal } from "@/components/Reveal";
import { ScoreCalculator } from "./ScoreCalculator";
import { RESEARCH, verifiedSign, branchesFor } from "@/lib/research";

// Served from cache and refreshed every 5 minutes, or at once when researchers change a record (revalidatePath).
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: dict(lang).results.title };
}

export default async function Results({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const d = dict(lang);
  const rows = (await publishedSigns())
    .map((s) => ({ s, ev: s.evaluations.find((e) => e.method_version === "field-ai-2025") }))
    .filter((x) => x.ev);
  const signs = await publishedSigns();
  const retested = signs.flatMap((s) => s.evaluations.filter((e) => e.weather_outcome_id).map((e) => ({ s, e })));
  const R = d.dashboard;
  const V = d.vresults;
  const bands = ["very_strong", "strong", "fair", "weak"] as const;
  // Verified (pre-registered, reproducible) scores of the 2025–2026 season; the field scores are shown only as superseded.
  const ver = signs
    .map((s) => ({ s, v: verifiedSign(s.record_number), prelim: rows.find((r) => r.s.id === s.id)?.ev?.score ?? null, waiting: branchesFor(s.record_number).length > 0 }))
    .sort((a, b) => a.s.record_number - b.s.record_number);
  const scored = ver.filter((x) => x.v);
  const count = { very_strong: 0, strong: 0, fair: 0, weak: 0 };
  scored.forEach(({ v }) => count[trustLevel(v!.rescored)]++);
  const mean = Math.round((scored.reduce((a, { v }) => a + v!.rescored, 0) / Math.max(1, scored.length)) * 10) / 10;
  const nullMean = Math.round((scored.reduce((a, { v }) => a + v!.null_mean, 0) / Math.max(1, scored.length)) * 10) / 10;
  const beat = scored.filter(({ v }) => v!.skill_vs_null > 0).length;
  const maxBand = Math.max(1, ...bands.map((b) => count[b]));
  const all = RESEARCH.standard[1];
  const outcome = (o: string) => (d.science.outcomes as Record<string, string>)[o] ?? o;

  return (
    <main className="wrap">
      <header className="page-head">
        <h1>{d.results.title}</h1>
        <p>{V.intro}</p>
        <p style={{ display: "flex", gap: ".5rem", flexWrap: "wrap", color: "inherit" }}>
          {bands.map((b) => (
            <TrustBadge key={b} level={b} text={`${d.trust[b]}: ${count[b]}`} />
          ))}
        </p>
      </header>

      <ul className="evidence-cards">
        <Reveal as="li" className="evidence-card evidence-card--retested">
          <strong>{scored.length}</strong>
          <span className="evidence-card__title">{V.cards.verified[0]}</span>
          <span>{V.cards.verified[1].replace("{n}", String(all.n))}</span>
        </Reveal>
        <Reveal as="li" delay={100} className="evidence-card evidence-card--preliminary">
          <strong>{ver.filter((x) => x.waiting).length}</strong>
          <span className="evidence-card__title">{V.cards.waiting[0]}</span>
          <span>{V.cards.waiting[1]}</span>
        </Reveal>
        <Reveal as="li" delay={200} className="evidence-card evidence-card--validated">
          <strong>0</strong>
          <span className="evidence-card__title">{R.cards.validated[0]}</span>
          <span>{R.cards.validated[1]}</span>
        </Reveal>
      </ul>

      <section className="overview" aria-labelledby="overview-title">
        <h2 id="overview-title" className="sr-only">
          {R.overview}
        </h2>
        <div className="overview__ring">
          <ScoreRing score={mean} size={170} caption="/10" label={`${V.average}: ${mean} / 10`} />
          <span className="overview__label">{V.average}</span>
          <span className="muted small">{V.averageNote.replace("{z}", String(nullMean)).replace("{b}", String(beat)).replace("{n}", String(scored.length))}</span>
        </div>
        <div className="overview__bands">
          <h3>{R.distribution}</h3>
          <ul>
            {bands.map((b) => (
              <li key={b}>
                <span className="overview__band-name">
                  <TrustBadge level={b} text={d.trust[b]} />
                </span>
                <span className="overview__track" aria-hidden="true">
                  <span className={`overview__fill ${b}`} style={{ ["--w" as string]: `${(count[b] / maxBand) * 100}%` }} />
                </span>
                <span className="num">{count[b]}</span>
              </li>
            ))}
          </ul>
          <p className="small muted">{V.bandNote}</p>
        </div>
      </section>

      <h2>{V.perSign}</h2>
      <p className="muted">{V.perSignHelp}</p>
      <figure className="dotplot">
        <ul aria-label={V.perSign}>
          {ver.map(({ s, v, prelim, waiting }) => (
            <li key={s.id}>
              <Link href={`/${lang}/signs/${s.record_number}#verification`} className="dotplot__name">
                {s.record_number}. {tr(s, lang).name}
              </Link>
              <span className="dotplot__track" aria-hidden="true">
                {[2.5, 5, 7.5].map((g) => (
                  <i key={g} className="dotplot__grid" style={{ left: `${g * 10}%` }} />
                ))}
                {v && <i className="dotplot__null" style={{ left: `${v.null_mean * 10}%` }} title={`${V.zero}: ${v.null_mean}`} />}
                {prelim !== null && <i className="dotplot__prelim" style={{ left: `${prelim * 10}%` }} title={`${V.prelim}: ${prelim}`} />}
                {v && <i className={`dotplot__dot ${trustLevel(v.rescored)}`} style={{ left: `${v.rescored * 10}%` }} title={`${V.verified}: ${v.rescored}`} />}
              </span>
              <span className="dotplot__val num">{v ? v.rescored.toFixed(1) : waiting ? "—" : ""}</span>
            </li>
          ))}
        </ul>
        <figcaption className="small muted dotplot__legend">
          <span><i className="dotplot__dot strong" /> {V.verified}</span>
          <span><i className="dotplot__null" /> {V.zero}</span>
          <span><i className="dotplot__prelim" /> {V.prelim}</span>
        </figcaption>
      </figure>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">{d.results.table.sign}</th>
              <th scope="col">{V.cols.outcome}</th>
              <th scope="col">{V.cols.happened}</th>
              <th scope="col">{V.verified}</th>
              <th scope="col">{V.zero}</th>
              <th scope="col">{V.prelim}</th>
              <th scope="col">{d.results.table.trust}</th>
            </tr>
          </thead>
          <tbody>
            {ver.map(({ s, v, prelim, waiting }) => {
              const ts = RESEARCH.tests.filter((x) => x.sign_id === s.record_number);
              const lv = v ? trustLevel(v.rescored) : "untested";
              return (
                <tr key={s.id}>
                  <td>{s.record_number}</td>
                  <td>
                    <Link href={`/${lang}/signs/${s.record_number}`}>{tr(s, lang).name}</Link>
                  </td>
                  <td>{ts.length ? Array.from(new Set(ts.map((x) => outcome(x.outcome)))).join(", ") : V.awaiting}</td>
                  <td>{ts.length ? ts.map((x) => (x.happened ? V.yes : V.no)).join(" / ") : "—"}</td>
                  <td className="num">{v ? v.rescored.toFixed(1) : "—"}</td>
                  <td className="num">{v ? v.null_mean.toFixed(2) : "—"}</td>
                  <td className="num muted">{prelim !== null ? <s>{prelim}</s> : "—"}</td>
                  <td>{v ? <TrustBadge level={lv} text={d.trust[lv]} /> : <span className="muted small">{waiting ? V.awaiting : "—"}</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="small muted">{V.source}</p>

      <section id="method" className="narrow" style={{ marginLeft: 0 }}>
        <h2>{d.results.methodTitle}</h2>
        <p>{d.results.methodField}</p>
        <p>{d.results.methodNew}</p>
        <p className="formula" lang="en">{d.results.formula}</p>
        <ul>
          <li>{d.results.formulaH}</li>
          <li>{d.results.formulaP}</li>
        </ul>
        <ScoreCalculator t={R.calc} trust={d.trust} scoreLabel={d.ask.gaugeLabel} />
        <p>{d.results.thresholds}</p>
        <p>{d.results.datasets}</p>
      </section>

      <section aria-labelledby="retested-title" className="retested">
        <h2 id="retested-title">{R.retestedTitle}</h2>
        {retested.length === 0 ? (
          <p className="notice">{R.retestedEmpty}</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{d.results.table.sign}</th>
                  <th scope="col">{R.cols.date}</th>
                  <th scope="col">{R.cols.window}</th>
                  <th scope="col">{R.cols.source}</th>
                  <th scope="col">{d.results.table.score}</th>
                </tr>
              </thead>
              <tbody>
                {retested.map(({ s, e }) => (
                  <tr key={e.id}>
                    <td>
                      <Link href={`/${lang}/signs/${s.record_number}`}>{tr(s, lang).name}</Link>
                    </td>
                    <td>{e.evaluated_on}</td>
                    <td>
                      {e.window_start} – {e.window_end}
                    </td>
                    <td>{e.source}</td>
                    <td className="num">{e.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
