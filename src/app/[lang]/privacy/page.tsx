import type { Metadata } from "next";
import { dict } from "@/lib/i18n";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const p = dict(lang).privacy;
  return { title: p.title, description: p.lead };
}

// Describes what the code actually does; update it whenever data handling changes.
export default async function Privacy({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const p = dict(lang).privacy;
  return (
    <main className="wrap narrow doc-page">
      <header className="page-head">
        <p className="eyebrow">{p.updated}</p>
        <h1>{p.title}</h1>
        <p>{p.lead}</p>
      </header>
      {p.sections.map(([title, ...paras]) => (
        <section key={title}>
          <h2>{title}</h2>
          {paras.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
