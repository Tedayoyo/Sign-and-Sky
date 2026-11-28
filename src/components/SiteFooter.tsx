import Link from "next/link";
import { SOCIAL, GITHUB } from "@/lib/site";
import { SocialIcon } from "./SocialIcon";

type T = {
  tagline: string; about: string; explore: string; project: string; follow: string; newTab: string; copyright: string; note: string;
  links: { ask: string; signs: string; dashboard: string; environment: string; aboutLink: string; research: string; team: string; contact: string; privacy: string; github: string };
};

// The one global footer, rendered by the language layout at the end of every page.
export function SiteFooter({ lang, t }: { lang: string; t: T }) {
  const L = t.links;
  return (
    <footer className="site-foot">
      <div className="wrap site-foot__grid">
        <div className="site-foot__brand">
          <Link href={`/${lang}`} className="site-foot__logo">
            <img src="/icon.svg" alt="" width={30} height={30} />
            <span>Sign &amp; Sky</span>
          </Link>
          <p className="site-foot__tagline">{t.tagline}</p>
          <p className="site-foot__about">{t.about}</p>
        </div>
        <nav aria-label={t.explore} className="site-foot__col">
          <h2>{t.explore}</h2>
          <ul>
            <li><Link href={`/${lang}`}>{L.ask}</Link></li>
            <li><Link href={`/${lang}/signs`}>{L.signs}</Link></li>
            <li><Link href={`/${lang}/dashboard`}>{L.dashboard}</Link></li>
            <li><Link href={`/${lang}/environment`}>{L.environment}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t.project} className="site-foot__col">
          <h2>{t.project}</h2>
          <ul>
            <li><Link href={`/${lang}/about`}>{L.aboutLink}</Link></li>
            <li><Link href={`/${lang}/science`}>{L.research}</Link></li>
            <li><Link href={`/${lang}/team`}>{L.team}</Link></li>
            <li><Link href={`/${lang}/contact`}>{L.contact}</Link></li>
            <li><Link href={`/${lang}/privacy`}>{L.privacy}</Link></li>
            <li>
              <a href={GITHUB} target="_blank" rel="noopener noreferrer">
                {L.github} <span className="sr-only">({t.newTab})</span>
              </a>
            </li>
          </ul>
        </nav>
        <div className="site-foot__col">
          <h2 id="follow-title">{t.follow}</h2>
          <ul className="social" aria-labelledby="follow-title">
            {SOCIAL.map((s) => (
              <li key={s.key}>
                <a className={`social__link social__link--${s.key}`} href={s.href} target="_blank" rel="noopener noreferrer me" aria-label={`Sign & Sky · ${s.label} (${t.newTab})`} title={s.label}>
                  <SocialIcon name={s.key} />
                </a>
              </li>
            ))}
            <li>
              <a className="social__link social__link--github" href={GITHUB} target="_blank" rel="noopener noreferrer" aria-label={`GitHub (${t.newTab})`} title="GitHub">
                <SocialIcon name="github" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="wrap site-foot__base">
        <p>{t.copyright}</p>
        <p>{t.note}</p>
      </div>
    </footer>
  );
}
