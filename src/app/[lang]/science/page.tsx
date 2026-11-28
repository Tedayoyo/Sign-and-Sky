import type { Metadata } from "next";
import Link from "next/link";
import { dict } from "@/lib/i18n";
import { publishedSigns, tr } from "@/lib/records";
import { PREREG, BENCHMARKS } from "@/lib/science";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { TrustBadge } from "@/components/Gauge";
import { RESEARCH } from "@/lib/research";

// Served from cache and refreshed every 5 minutes, or at once when researchers change a record (revalidatePath).
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = dict(lang);
  return { title: d.science.title, description: d.science.lead };
}

const REPO = "https://github.com/Tedayoyo/Sign-and-Sky";
// Sample by kebele (manuscript Table S1): household heads, male-headed sample, female-headed sample.
const KEBELES: [string, number, number, number][] = [
  ["W/Dekeya", 404, 102, 16],
  ["Wareza", 225, 57, 9],
  ["Yakima", 342, 87, 12],
];

export default async function Science({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const d = dict(lang);
  const S = d.science;
  const signs = await publishedSigns();
  const name = (n: number) => {
    const s = signs.find((x) => x.record_number === n);
    return s ? tr(s, lang).name : `#${n}`;
  };
  const months = d.calendar.months;
  const fmt = (iso: string) => {
    const [y, m, dd] = iso.split("-").map(Number);
    return `${dd} ${months[m - 1]} ${y}`;
  };
  const count = { confirmed: 0, timing: 0, direction: 0 };
  PREREG.forEach((t) => count[t.status]++);
  const X = S.s2;
  const N = X.nav;
  const sections = ["background", "area", "documentation", "methodology", "datasets", "validation", "results", "limitations", "publications", "team"] as const;

  return (
    <main className="science">
      <PageHero image="science" alt={d.media.science} eyebrow={S.eyebrow} title={S.title} lead={S.lead} />
      <nav className="science__nav" aria-label={S.navLabel}>
        <div className="wrap">
          {sections.map((k) => (
            <a key={k} href={`#${k}`}>
              {N[k]}
            </a>
          ))}
        </div>
      </nav>
      <div className="wrap science__body">
        {/* Background */}
        <section id="background" className="sci-section" aria-labelledby="bg-title">
          <h2 id="bg-title">{N.background}</h2>
          <p className="sci-lead">{X.background.p1}</p>
          <h3>{X.background.gapsTitle}</h3>
          <ol className="sci-gaps">
            {X.background.gaps.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ol>
          <p>{X.background.p2}</p>
        </section>

        {/* Study area */}
        <section id="area" className="sci-section" aria-labelledby="area-title">
          <h2 id="area-title">{N.area}</h2>
          <dl className="sci-facts">
            {X.area.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p>{X.area.rain.replace("{c}", RESEARCH.rainfall.chirps.normal_1991_2020.toLocaleString("en", { maximumFractionDigits: 0 })).replace("{e}", RESEARCH.rainfall.era5_land.normal_1991_2020.toLocaleString("en", { maximumFractionDigits: 0 }))}</p>
          <p>
            <Link href={`/${lang}/dashboard`}>{X.area.link}</Link>
          </p>
        </section>

        {/* Indigenous knowledge documentation */}
        <section id="documentation" className="sci-section" aria-labelledby="doc-title">
          <h2 id="doc-title">{N.documentation}</h2>
          <p>{X.doc.intro}</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{X.doc.colKebele}</th>
                  <th scope="col">{X.doc.colHeads}</th>
                  <th scope="col">{X.doc.colMale}</th>
                  <th scope="col">{X.doc.colFemale}</th>
                  <th scope="col">{X.doc.colSample}</th>
                </tr>
              </thead>
              <tbody>
                {KEBELES.map(([k, heads, m, f]) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td className="num">{heads}</td>
                    <td className="num">{m}</td>
                    <td className="num">{f}</td>
                    <td className="num">{m + f}</td>
                  </tr>
                ))}
                <tr className="sci-total">
                  <th scope="row">{X.doc.total}</th>
                  <td className="num">971</td>
                  <td className="num">246</td>
                  <td className="num">37</td>
                  <td className="num">283</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="formula" lang="en">{X.doc.formula}</p>
          <h3>{X.doc.methodsTitle}</h3>
          <ul>
            {X.doc.methods.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <h3>{X.doc.respTitle}</h3>
          <ul className="sci-stats">
            {X.doc.resp.map(([n, l]) => (
              <li key={l}>
                <strong>{n}</strong>
                <span>{l}</span>
              </li>
            ))}
          </ul>
          <p className="muted small">{X.doc.respNote}</p>
          <h3>{X.doc.signsTitle}</h3>
          <p>{X.doc.signs}</p>
          <p className="notice">{X.doc.care}</p>
        </section>

        {/* Methodology */}
        <section id="methodology" className="sci-section" aria-labelledby="meth-title">
          <h2 id="meth-title">{N.methodology}</h2>
          <p>{S.method.intro}</p>
          <ol className="sci-steps">
            {S.method.steps.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={i * 90}>
                <span className="sci-steps__n">{i + 1}</span>
                <strong>{title}</strong>
                <span>{text}</span>
              </Reveal>
            ))}
          </ol>
          <h3>{S.method.rulesTitle}</h3>
          <p className="muted">{S.method.rulesIntro}</p>
          <ul className="sci-rules">
            {S.method.rules.map(([code, text]) => (
              <li key={code}>
                <span className="sci-rules__code">{code}</span>
                {text}
              </li>
            ))}
          </ul>
          <h3>{S.method.measuresTitle}</h3>
          <p className="formula" lang="en">
            PC = (1/n) Σ oᵢ · E = (1/n) Σ bᵢ · HSS = (PC − E) / (1 − E)
          </p>
          <p>{S.method.measures}</p>
          <h3>{S.method.levelsTitle}</h3>
          <ol className="levels">
            {d.rdash.levels.map(([name, state, text], i) => (
              <li key={name} className={`levels__item levels__item--${["reached", "reached", "superseded", "reached", "open"][i]}`}>
                <span className="levels__n">{i + 1}</span>
                <div>
                  <strong>{name}</strong> <span className="levels__state">{state}</span>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Datasets */}
        <section id="datasets" className="sci-section" aria-labelledby="data-title">
          <h2 id="data-title">{N.datasets}</h2>
          <p>{S.data.intro}</p>
          <ul className="sci-data">
            {S.data.items.map((x) => (
              <Reveal as="li" key={x.name} className="sci-data__item">
                <div className="sci-data__top">
                  <strong>{x.name}</strong>
                  <span className="status-pill status-pill--retested">{x.role}</span>
                </div>
                <span className="muted small">{x.what}</span>
                <a href={x.link} target="_blank" rel="noopener noreferrer">
                  {x.linkText}
                </a>
              </Reveal>
            ))}
          </ul>
          <p>
            <Link href={`/${lang}/environment`}>{S.data.envLink}</Link>
          </p>
        </section>

        {/* Validation framework: SNS-Score, trust bands, zero-skill benchmarks */}
        <section id="validation" className="sci-section" aria-labelledby="score-title">
          <h2 id="score-title">{N.validation}</h2>
          <h3 id="score">{S.nav.score}</h3>
          <p className="formula" lang="en">
            {d.results.formula}
          </p>
          <p>{S.score.intro}</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{S.score.colOutcome}</th>
                  <th scope="col">{S.score.colH}</th>
                  <th scope="col">P</th>
                </tr>
              </thead>
              <tbody>
                {S.score.rows.map(([o, h, p]) => (
                  <tr key={o}>
                    <td>
                      <strong>{S.outcomes[o as keyof typeof S.outcomes]}</strong> <code>{o}</code>
                    </td>
                    <td>{h}</td>
                    <td>{p}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3>{S.score.bandsTitle}</h3>
          <ul className="sci-bands">
            {(["very_strong", "strong", "fair", "weak"] as const).map((b, i) => (
              <li key={b}>
                <TrustBadge level={b} text={d.trust[b]} /> <span>{["≥ 9", "8–8.9", "7–7.9", "< 7"][i]}</span>
              </li>
            ))}
          </ul>
          <h3>{S.score.benchTitle}</h3>
          <p className="muted">{S.score.benchIntro}</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{S.score.colOutcome}</th>
                  <th scope="col">{S.score.colChance}</th>
                  <th scope="col">N = 30</th>
                  <th scope="col">N = 10</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARKS.map((b) => (
                  <tr key={b.outcome}>
                    <td>{b.outcome === "rain" ? S.score.rainGroup : S.outcomes[b.outcome as keyof typeof S.outcomes]}</td>
                    <td className="num">{b.chance30}</td>
                    <td className="num">{b.s30}</td>
                    <td className="num">{b.s10}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="notice">{S.score.limits}</p>
          <p>
            <Link className="btn secondary" href={`/${lang}/results#method`}>
              {S.score.calcLink}
            </Link>{" "}
            <a className="btn secondary" href={`${REPO}/blob/main/src/lib/scoring.ts`} target="_blank" rel="noopener noreferrer">
              {S.score.codeLink}
            </a>
          </p>
        </section>

        {/* Results */}
        <section id="results" className="sci-section" aria-labelledby="val-title">
          <h2 id="val-title">{N.results}</h2>
          <p className="sci-verdict">{X.results.verdict}</p>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{d.rdash.col.set}</th>
                  <th scope="col">{d.rdash.col.n}</th>
                  <th scope="col">{d.rdash.col.hits}</th>
                  <th scope="col">{d.rdash.col.chance}</th>
                  <th scope="col">HSS</th>
                  <th scope="col">{d.rdash.col.p}</th>
                </tr>
              </thead>
              <tbody>
                {RESEARCH.standard.map((r, i) => (
                  <tr key={r.set}>
                    <th scope="row">{i === 0 ? d.rdash.setConfirmed : d.rdash.setAll}</th>
                    <td className="num">{r.n}</td>
                    <td className="num">{r.hits}</td>
                    <td className="num">{r.expected_hits.toFixed(2)}</td>
                    <td className="num">{r.HSS.toFixed(2)}</td>
                    <td className="num">{r.p_exact.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="sci-findings">
            {X.results.findings.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          <h3>{S.val.colResult}</h3>
          <p>{S.val.intro}</p>
          <ul className="evidence-cards">
            {(["confirmed", "timing", "direction"] as const).map((k) => (
              <li key={k} className={`evidence-card evidence-card--${k === "confirmed" ? "validated" : k === "timing" ? "retested" : "preliminary"}`}>
                <strong>{count[k]}</strong>
                <span className="evidence-card__title">{S.val.status[k]}</span>
                <span>{S.val.statusHelp[k]}</span>
              </li>
            ))}
          </ul>
          <div className="table-scroll">
            <table className="sci-prereg">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">{S.val.colSign}</th>
                  <th scope="col">{S.val.colOutcome}</th>
                  <th scope="col">{S.val.colWindow}</th>
                  <th scope="col">{S.val.colRule}</th>
                  <th scope="col">{S.val.colStatus}</th>
                  <th scope="col">{S.val.colResult}</th>
                </tr>
              </thead>
              <tbody>
                {PREREG.map((t) => (
                  <tr key={t.n}>
                    <td className="num">{t.n}</td>
                    <td>
                      <Link href={`/${lang}/signs/${t.n}`}>{name(t.n)}</Link>
                    </td>
                    <td>{t.outcomes.map((o) => S.outcomes[o as keyof typeof S.outcomes]).join(" / ")}</td>
                    <td>{t.note === "kiremt_belg" ? S.val.kiremtBelg : t.windows.map(([a, b]) => `${fmt(a)} – ${fmt(b)}`).join("; ")}</td>
                    <td>{t.rule}</td>
                    <td>
                      <span className={`status-pill status-pill--${t.status === "confirmed" ? "connected" : t.status === "timing" ? "research" : "pending"}`}>{S.val.status[t.status]}</span>
                    </td>
                    <td>
                      {(() => {
                        const vt = RESEARCH.tests.filter((x) => x.sign_id === t.n);
                        if (!vt.length) return <span className="muted">{d.vresults.awaiting}</span>;
                        return vt.map((x) => (
                          <span key={x.test} className={`sci-result ${x.happened ? "is-hit" : "is-miss"}`}>
                            {x.happened ? d.vresults.yes : d.vresults.no} · {x.score.toFixed(1)}
                          </span>
                        ));
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">{d.vresults.source}</p>
          <h3>{X.results.fieldTitle}</h3>
          <p>{X.results.field}</p>
          <p className="sci-links">
            <Link href={`/${lang}/dashboard`}>{X.results.link}</Link>
            <Link href={`/${lang}/results`}>{X.results.signsLink}</Link>
          </p>
        </section>

        {/* Limitations */}
        <section id="limitations" className="sci-section" aria-labelledby="lim-title">
          <h2 id="lim-title">{N.limitations}</h2>
          <ul className="sci-limits">
            {X.limits.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>

        {/* Publications */}
        <section id="publications" className="sci-section" aria-labelledby="pub-title">
          <h2 id="pub-title">{N.publications}</h2>
          <Reveal as="article" className="pub-card">
            <p className="pub-card__status">
              <span className="status-pill status-pill--preliminary">{S.pub.status}</span>
            </p>
            <h3 lang="en">{S.pub.title}</h3>
            <p className="pub-card__authors">{S.pub.authors}</p>
            <h4>{S.pub.abstractLabel}</h4>
            <p>{S.pub.abstract}</p>
            <dl className="pub-card__meta">
              <dt>{S.pub.keywordsLabel}</dt>
              <dd>{S.pub.keywords}</dd>
              <dt>DOI</dt>
              <dd>{S.pub.doi}</dd>
              <dt>PDF</dt>
              <dd>{S.pub.pdf}</dd>
            </dl>
          </Reveal>
          <div className="sci-release">
            <h3>{X.pubs.software}</h3>
            <p>{X.pubs.softwareText}</p>
            <p className="sci-links">
              <a href={REPO} target="_blank" rel="noopener noreferrer">GitHub · Tedayoyo/Sign-and-Sky</a>
              <a href={`${REPO}/blob/main/CITATION.cff`} target="_blank" rel="noopener noreferrer">{X.pubs.cite}</a>
              <a href={`${REPO}/tree/main/research`} target="_blank" rel="noopener noreferrer">research/</a>
            </p>
          </div>
          <h3>{X.pubs.refsTitle}</h3>
          <ol className="sci-refs">
            {X.pubs.refs.map(([text, url]) => (
              <li key={url}>
                {text}.{" "}
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {url.replace("https://", "")}
                </a>
              </li>
            ))}
          </ol>
        </section>

        {/* Research team */}
        <section id="team" className="sci-section" aria-labelledby="team-title">
          <h2 id="team-title">{N.team}</h2>
          <p className="muted">{X.team.intro}</p>
          <ul className="sci-collab">
            {X.team.people.map(([name, role]) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{role}</span>
              </li>
            ))}
          </ul>
          <p>
            <Link href={`/${lang}/team`}>{X.team.link}</Link>
          </p>
        </section>

        {/* Projects */}
        <section id="projects" className="sci-section" aria-labelledby="proj-title">
          <h2 id="proj-title">{S.nav.projects}</h2>
          <ul className="sci-projects">
            {S.projects.map(([title, state, text], i) => (
              <Reveal as="li" key={title} delay={(i % 3) * 90}>
                <span className="sci-projects__state">{state}</span>
                <strong>{title}</strong>
                <span>{text}</span>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Collaborations */}
        <section id="collaborations" className="sci-section" aria-labelledby="col-title">
          <h2 id="col-title">{S.nav.collaborations}</h2>
          <ul className="sci-collab">
            {S.collab.items.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <p className="muted">{S.collab.note}</p>
        </section>
      </div>
    </main>
  );
}
