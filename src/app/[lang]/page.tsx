import type { Metadata } from "next";
import Link from "next/link";
import { dict, SPEECH, type Locale } from "@/lib/i18n";
import { BUILTIN } from "@/lib/records";
import { RESEARCH, FIELD_TEST } from "@/lib/research";
import { RainField } from "@/components/RainField";
import { CountUp } from "@/components/CountUp";
import AskClient from "@/components/AskClient";
import { ForecastStrip } from "@/components/ForecastStrip";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";
import { StepIcon } from "@/components/StepIcon";
import { MEDIA, type MediaKey } from "@/lib/media";

// Served from cache and refreshed every 5 minutes, or at once when researchers change a record (revalidatePath).
export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const d = dict(lang);
  return { title: { absolute: `Sign & Sky — ${d.nav.ask}` }, description: d.meta.description };
}

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const d = dict(lang);
  const L = d.landing;
  const H = d.home2;
  const days = RESEARCH.datasets.chirps__offa_point.rows;
  const allTests = RESEARCH.standard[1];
  // Sections in the order the team chose for its photographs.
  const explore: { key: MediaKey; href: string; text: string[] }[] = [
    { key: "signs", href: `/${lang}/signs`, text: L.explore.signs },
    { key: "environment", href: `/${lang}/environment`, text: L.explore.environment },
    { key: "community", href: `/${lang}/share`, text: L.explore.community },
    { key: "calendar", href: `/${lang}/calendar`, text: L.explore.calendar },
    { key: "team", href: `/${lang}/team`, text: L.explore.team },
    { key: "stories", href: `/${lang}/stories`, text: L.explore.stories },
  ];

  return (
    <main>
      <section className="hero hero--photo hero--live">
        <div className="hero__media">
          <Photo name="hero" alt={d.media.hero} priority sizes="100vw" />
        </div>
        <div className="hero__shade" aria-hidden="true" />
        <RainField normals={RESEARCH.rainfall.chirps.monthly_normal_1991_2020} months={d.calendar.months} label={H.rainLabel} source={H.rainSource} />
        <div className="wrap hero__content">
          <p className="hero__live rise">
            <span className="hero__dot" aria-hidden="true" />
            {H.live.replace("{days}", days.toLocaleString("en"))}
          </p>
          <h1 className="rise" style={{ animationDelay: "0.08s" }}>
            {d.home.title}
          </h1>
          <p className="hero__lead rise" style={{ animationDelay: "0.16s" }}>
            {H.lead}
          </p>
          <form className="hero__ask rise" style={{ animationDelay: "0.24s" }} action={`/${lang}#ask`} method="get" role="search">
            <label htmlFor="hero-q" className="sr-only">
              {H.askLabel}
            </label>
            <input id="hero-q" name="q" type="search" placeholder={H.askPlaceholder} maxLength={300} autoComplete="off" />
            <button type="submit" className="btn cta cta--gold">
              {H.askButton} <span aria-hidden="true">→</span>
            </button>
          </form>
          <p className="hero__links rise" style={{ animationDelay: "0.32s" }}>
            <Link href={`/${lang}/dashboard`}>
              {H.toEvidence} <span aria-hidden="true">→</span>
            </Link>
            <Link href={`/${lang}/signs`}>
              {H.toSigns} <span aria-hidden="true">→</span>
            </Link>
            <Link href={`/${lang}/environment`}>
              {H.toData} <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </section>

      <section className="glance" aria-labelledby="glance-title">
        <div className="wrap">
          <h2 id="glance-title" className="sr-only">
            {H.glanceTitle}
          </h2>
          <ul className="glance__list">
            <li>
              <strong><CountUp to={17} /></strong>
              <span>{H.glance.signs}</span>
            </li>
            <li>
              <strong><CountUp to={283} /></strong>
              <span>{H.glance.households}</span>
            </li>
            <li>
              <strong><CountUp to={days} /></strong>
              <span>{H.glance.days}</span>
            </li>
            <li>
              <strong><CountUp to={allTests.n} /></strong>
              <span>{H.glance.tests}</span>
            </li>
            <li>
              <strong><CountUp to={Math.round((FIELD_TEST.identified / FIELD_TEST.farmers) * 100)} />%</strong>
              <span>{H.glance.recognised}</span>
            </li>
          </ul>
          <p className="glance__src">
            {H.glanceSource} <Link href={`/${lang}/dashboard`}>{H.toEvidence} →</Link>
          </p>
        </div>
      </section>

      <div className="wrap narrow ask-anchor" id="ask">
        <AskClient
          lang={lang as Locale}
          speechLang={SPEECH[lang as Locale]}
          t={{ ask: d.ask, trust: d.trust, places: d.places, home: d.home }}
          categories={BUILTIN.map((s) => s.category)}
        />
      </div>

      <div className="wrap">
        <ForecastStrip t={d.pwa.forecast} lang={lang} />
      </div>

      <section className="how" aria-labelledby="how-title">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">{L.how.eyebrow}</p>
            <h2 id="how-title">{L.how.title}</h2>
          </Reveal>
          <ol className="how__steps">
            {L.how.steps.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={i * 120} className="how__step">
                <span className="how__icon">
                  <StepIcon step={i} />
                </span>
                <span className="how__num" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="explore" aria-labelledby="explore-title">
        <div className="wrap">
          <Reveal>
            <h2 id="explore-title">{L.explore.title}</h2>
          </Reveal>
          <ul className="explore__grid">
            {explore.map((x, i) => (
              <Reveal as="li" key={x.key} delay={(i % 3) * 100} className={`explore__card explore__card--${x.key}`}>
                <Link href={x.href}>
                  <Photo name={x.key} alt={d.media[x.key]} sizes="(max-width: 700px) 92vw, 360px" className="explore__img" />
                  <span className="explore__text">
                    <strong>{x.text[0]}</strong>
                    <span>{x.text[1]}</span>
                  </span>
                  {MEDIA[x.key].illustrative && <span className="photo-credit">{d.media.illustrative}</span>}
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <section className="uses" aria-labelledby="uses-title">
        <div className="wrap">
          <Reveal>
            <p className="eyebrow">{H.usesEyebrow}</p>
            <h2 id="uses-title">{H.usesTitle}</h2>
          </Reveal>
          <ul className="uses__grid">
            {H.uses.map(([title, text], i) => (
              <Reveal as="li" key={title} delay={(i % 4) * 80}>
                <strong>{title}</strong>
                <span>{text}</span>
              </Reveal>
            ))}
          </ul>
          <p className="uses__data">
            <span>{H.dataBy}</span> CHIRPS · ERA5-Land · ERA5 · Open-Meteo · Sentinel-2 (EOX) · Addis AI
          </p>
        </div>
      </section>
    </main>
  );
}
