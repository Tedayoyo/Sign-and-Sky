import type { Metadata } from "next";
import Link from "next/link";
import { dict } from "@/lib/i18n";
import { publishedSigns } from "@/lib/records";
import { parseObservations } from "@/lib/observations";
import { RESEARCH, FIELD_TEST } from "@/lib/research";
import { TrendChart } from "@/components/TrendChart";
import { mx, my, rectOf, tileUrl, viewOf, OFFA, WOLAITA, type Box } from "@/lib/mapgeo";

// Served from cache and refreshed every 5 minutes, or at once when researchers change a record.
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = dict(lang).rdash;
  return { title: d.title, description: d.lead, alternates: { languages: { en: "/en/dashboard", am: "/am/dashboard" } } };
}

const SODO = { lat: 6.855, lon: 37.761 };
const VIEW: Box = { w: 37.3, e: 38.25, s: 6.42, n: 7.28 };

export default async function Dashboard({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const d = dict(lang);
  const t = d.rdash;
  const signs = await publishedSigns();
  const obs = signs.flatMap((s) => parseObservations(s.observation_period || ""));
  const bySeason = { belg: 0, kiremt: 0, bega: 0 } as Record<string, number>;
  obs.forEach((o) => (bySeason[o.season] = (bySeason[o.season] ?? 0) + 1));
  const [conf, all] = RESEARCH.standard;
  const ch = RESEARCH.rainfall.chirps, el = RESEARCH.rainfall.era5_land;
  const series = Object.values(RESEARCH.datasets);
  const v = viewOf(VIEW);
  const fmt = (n: number, dp = 0) => n.toLocaleString("en", { maximumFractionDigits: dp, minimumFractionDigits: dp });
  const chartT = { unit: "mm", normal: t.normal, table: t.showTable, year: t.year };
  const seasonName = { belg: d.calendar.seasons.belg[0], kiremt: d.calendar.seasons.kiremt[0], bega: d.calendar.seasons.bega[0] };

  return (
    <main className="rdash">
      <header className="rdash__head">
        <div className="wrap">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="lead">{t.lead}</p>
          <p className="rdash__stamp small">
            {t.stamp} {RESEARCH.run.generated.slice(0, 10)} · {t.prereg} {RESEARCH.run.specs_fixed}
          </p>
        </div>
      </header>

      <div className="wrap rdash__body">
        <section aria-labelledby="kpi-title">
          <h2 id="kpi-title" className="sr-only">
            {t.kpiTitle}
          </h2>
          <ul className="kpis">
            <li>
              <strong>{signs.length}</strong>
              <span>{t.kpi.signs}</span>
              <small>{t.kpi.signsNote}</small>
            </li>
            <li>
              <strong>283</strong>
              <span>{t.kpi.households}</span>
              <small>{t.kpi.householdsNote}</small>
            </li>
            <li>
              <strong>{obs.length}</strong>
              <span>{t.kpi.obs}</span>
              <small>
                {(["belg", "kiremt", "bega"] as const).map((k) => `${seasonName[k]} ${bySeason[k] ?? 0}`).join(" · ")}
              </small>
            </li>
            <li>
              <strong>1981–2026</strong>
              <span>{t.kpi.coverage}</span>
              <small>{t.kpi.coverageNote.replace("{n}", String(series.length)).replace("{m}", String(series.reduce((a, s) => a + s.missing, 0)))}</small>
            </li>
            <li>
              <strong>{all.n}</strong>
              <span>{t.kpi.tests}</span>
              <small>{t.kpi.testsNote}</small>
            </li>
            <li>
              <strong>{FIELD_TEST.farmers}</strong>
              <span>{t.kpi.farmers}</span>
              <small>{t.kpi.farmersNote}</small>
            </li>
          </ul>
        </section>

        <section className="rdash__panel rdash__panel--navy" aria-labelledby="ver-title">
          <h2 id="ver-title">{t.verTitle}</h2>
          <p className="rdash__verdict">{t.verdict}</p>
          <div className="table-scroll">
            <table className="rdash__table">
              <thead>
                <tr>
                  <th scope="col">{t.col.set}</th>
                  <th scope="col">{t.col.n}</th>
                  <th scope="col">{t.col.hits}</th>
                  <th scope="col">{t.col.chance}</th>
                  <th scope="col">HSS</th>
                  <th scope="col">{t.col.p}</th>
                </tr>
              </thead>
              <tbody>
                {[conf, all].map((r, i) => (
                  <tr key={r.set}>
                    <th scope="row">{i === 0 ? t.setConfirmed : t.setAll}</th>
                    <td className="num">{r.n}</td>
                    <td className="num">{r.hits}</td>
                    <td className="num">{fmt(r.expected_hits, 2)}</td>
                    <td className="num">{fmt(r.HSS, 2)}</td>
                    <td className="num">{fmt(r.p_exact, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small rdash__note">{t.verNote}</p>
          <p>
            <Link href={`/${lang}/science#results`} className="rdash__link">
              {t.verLink}
            </Link>
          </p>
        </section>

        <section className="rdash__panel" aria-labelledby="lvl-title">
          <h2 id="lvl-title">{t.levelsTitle}</h2>
          <ol className="levels">
            {t.levels.map(([name, state, text], i) => (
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

        <section className="rdash__panel" aria-labelledby="trend-title">
          <h2 id="trend-title">{t.trendTitle}</h2>
          <p className="muted">{t.trendHelp}</p>
          <TrendChart
            t={chartT}
            normal={ch.normal_1991_2020}
            normalLabel={t.normalChirps.replace("{mm}", fmt(ch.normal_1991_2020))}
            series={[
              { key: "chirps", label: "CHIRPS v2.0", cls: "trend--ref", points: ch.annual },
              { key: "era5", label: "ERA5-Land", cls: "trend--target", points: el.annual },
            ]}
          />
          <p className="small muted">{t.trendSource}</p>
        </section>

        <div className="rdash__two">
          {(["belg", "kiremt"] as const).map((s) => (
            <section key={s} className="rdash__panel" aria-labelledby={`season-${s}`}>
              <h2 id={`season-${s}`}>{t.seasonTitle.replace("{s}", seasonName[s])}</h2>
              <p className="muted small">{t.seasonHelp[s]}</p>
              <TrendChart
                t={chartT}
                height={220}
                highlight={[2025, 2026]}
                normal={ch.season_normal_1991_2020[s]}
                normalLabel={t.normalChirps.replace("{mm}", fmt(ch.season_normal_1991_2020[s]))}
                series={[
                  { key: "chirps", label: "CHIRPS v2.0", cls: "trend--ref", points: ch.seasons[s] },
                  { key: "era5", label: "ERA5-Land", cls: "trend--target", points: el.seasons[s] },
                ]}
              />
            </section>
          ))}
        </div>

        <div className="rdash__two">
          <section className="rdash__panel" aria-labelledby="loc-title">
            <h2 id="loc-title">{t.locTitle}</h2>
            <figure className="rdash__map">
              <svg viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`} role="img" aria-label={t.locTitle}>
                <rect x={v.x} y={v.y} width={v.w} height={v.h} className="envx__bg" />
                {v.tiles.map(({ x, y }) => (
                  <image key={`${x}-${y}`} href={tileUrl(x, y)} x={x * 256} y={y * 256} width={256} height={256} preserveAspectRatio="none" />
                ))}
                <rect {...rectOf(WOLAITA)} className="envx__box envx__box--zone" />
                <rect {...rectOf(OFFA)} className="envx__box envx__box--offa" />
                <circle cx={mx(37.5)} cy={my(6.75)} r={9} className="rdash__pt rdash__pt--main" />
                <circle cx={mx(SODO.lon)} cy={my(SODO.lat)} r={7} className="rdash__pt" />
                <text x={mx(37.5) + 14} y={my(6.75) + 5} className="envx__label">
                  Offa
                </text>
                <text x={mx(SODO.lon) + 12} y={my(SODO.lat) + 5} className="envx__label">
                  Sodo
                </text>
              </svg>
              <figcaption className="small muted">{t.mapCredit}</figcaption>
            </figure>
            <ul className="rdash__locs">
              {t.locs.map(([name, text]) => (
                <li key={name}>
                  <strong>{name}</strong>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rdash__panel" aria-labelledby="field-title">
            <h2 id="field-title">{t.fieldTitle}</h2>
            <p className="muted small">{t.fieldHelp}</p>
            <ul className="rbars">
              {[
                [t.field.identified, Math.round((FIELD_TEST.identified / FIELD_TEST.farmers) * 100), `${FIELD_TEST.identified}/${FIELD_TEST.farmers}`],
                [t.field.understood, FIELD_TEST.understoodPct, `${FIELD_TEST.understoodPct}%`],
                [t.field.matched, FIELD_TEST.matchedPct, `${FIELD_TEST.matchedPct}%`],
              ].map(([label, pct, text]) => (
                <li key={String(label)}>
                  <span>{label}</span>
                  <span className="rbars__track">
                    <i style={{ width: `${pct}%` }} />
                  </span>
                  <span className="num">{text}</span>
                </li>
              ))}
            </ul>
            <p className="small muted">{t.fieldNote}</p>

            <h3>{t.dataTitle}</h3>
            <div className="table-scroll">
              <table className="rdash__table rdash__table--light">
                <thead>
                  <tr>
                    <th scope="col">{t.col.series}</th>
                    <th scope="col">{t.col.period}</th>
                    <th scope="col">{t.col.days}</th>
                    <th scope="col">{t.col.missing}</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(RESEARCH.datasets)
                    .filter(([k]) => k.endsWith("offa_point"))
                    .map(([k, s]) => (
                      <tr key={k}>
                        <th scope="row">{k.startsWith("chirps_v3") ? "CHIRPS v3.0" : k.startsWith("chirps") ? "CHIRPS v2.0" : "ERA5-Land"}</th>
                        <td>
                          {s.first} – {s.last}
                        </td>
                        <td className="num">{s.rows.toLocaleString("en")}</td>
                        <td className="num">{s.missing}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
            <p className="small muted">{t.dataNote}</p>
          </section>
        </div>
      </div>
    </main>
  );
}
