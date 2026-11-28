import type { Metadata } from "next";
import Link from "next/link";
import { dict } from "@/lib/i18n";
import { SOCIAL, GITHUB } from "@/lib/site";
import { SocialIcon } from "@/components/SocialIcon";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const c = dict(lang).contact;
  return { title: c.title, description: c.lead };
}

export default async function Contact({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const d = dict(lang);
  const c = d.contact;
  const why = c.channels as Record<string, string>;
  return (
    <main className="wrap narrow doc-page">
      <header className="page-head">
        <p className="eyebrow">{c.eyebrow}</p>
        <h1>{c.title}</h1>
        <p>{c.lead}</p>
      </header>
      <ul className="contact-list">
        {SOCIAL.map((s) => (
          <li key={s.key}>
            <a href={s.href} target="_blank" rel="noopener noreferrer me" className="contact-card">
              <span className={`contact-card__icon social__link--${s.key}`}>
                <SocialIcon name={s.key} />
              </span>
              <span>
                <strong>{s.label}</strong>
                <span className="muted small">{why[s.key]}</span>
              </span>
            </a>
          </li>
        ))}
        <li>
          <a href={`${GITHUB}/issues`} target="_blank" rel="noopener noreferrer" className="contact-card">
            <span className="contact-card__icon">
              <SocialIcon name="github" />
            </span>
            <span>
              <strong>GitHub</strong>
              <span className="muted small">{why.github}</span>
            </span>
          </a>
        </li>
      </ul>
      <h2>{c.farmersTitle}</h2>
      <p>
        {c.farmers} <Link href={`/${lang}/share`}>{d.nav.share}</Link>
      </p>
      <p className="muted small">{c.note}</p>
    </main>
  );
}
