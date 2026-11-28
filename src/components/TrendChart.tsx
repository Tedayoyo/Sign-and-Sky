"use client";
import { useMemo, useRef, useState } from "react";

// Line chart of yearly values for one or two series, with a reference line (e.g. the 1991–2020 normal),
// a crosshair and tooltip on hover, keyboard support and a data-table fallback. One y-axis only.
export type TrendSeries = { key: string; label: string; cls: string; points: { year: number; mm: number }[] };

type T = { unit: string; normal: string; table: string; year: string };

export function TrendChart({ series, normal, normalLabel, t, height = 260, highlight = [] }: { series: TrendSeries[]; normal?: number; normalLabel?: string; t: T; height?: number; highlight?: number[] }) {
  const W = 760, H = height, L = 52, R = 16, TOP = 16, B = 30;
  const years = useMemo(() => Array.from(new Set(series.flatMap((s) => s.points.map((p) => p.year)))).sort((a, b) => a - b), [series]);
  const all = series.flatMap((s) => s.points.map((p) => p.mm)).concat(normal ?? []);
  const lo = Math.floor((Math.min(...all) * 0.9) / 100) * 100;
  const hi = Math.ceil((Math.max(...all) * 1.05) / 100) * 100;
  const x = (y: number) => L + ((y - years[0]) / Math.max(1, years.at(-1)! - years[0])) * (W - L - R);
  const y = (v: number) => TOP + (1 - (v - lo) / (hi - lo || 1)) * (H - TOP - B);
  const ticks = Array.from({ length: 5 }, (_, i) => lo + ((hi - lo) * i) / 4);
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  const pick = (clientX: number) => {
    const r = svg.current!.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    let best = years[0];
    for (const yr of years) if (Math.abs(x(yr) - px) < Math.abs(x(best) - px)) best = yr;
    setHover(best);
  };
  const val = (s: TrendSeries, yr: number) => s.points.find((p) => p.year === yr)?.mm;

  return (
    <figure className="trend">
      <ul className="trend__legend" aria-hidden="true">
        {series.map((s) => (
          <li key={s.key}>
            <i className={`trend__key ${s.cls}`} /> {s.label}
          </li>
        ))}
        {normal !== undefined && (
          <li>
            <i className="trend__key trend__key--normal" /> {normalLabel ?? t.normal}
          </li>
        )}
      </ul>
      <div className="trend__wrap">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={series.map((s) => s.label).join(", ")}
          tabIndex={0}
          onPointerMove={(e) => pick(e.clientX)}
          onPointerLeave={() => setHover(null)}
          onKeyDown={(e) => {
            const i = hover === null ? years.length - 1 : years.indexOf(hover);
            if (e.key === "ArrowLeft") setHover(years[Math.max(0, i - 1)]);
            if (e.key === "ArrowRight") setHover(years[Math.min(years.length - 1, i + 1)]);
            if (e.key === "Escape") setHover(null);
          }}
        >
          {ticks.map((v) => (
            <g key={v}>
              <line className="ev-grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
              <text className="ev-axis" x={L - 8} y={y(v) + 4} textAnchor="end">
                {Math.round(v).toLocaleString("en")}
              </text>
            </g>
          ))}
          {years.filter((yr) => yr % 5 === 0).map((yr) => (
            <text key={yr} className="ev-axis" x={x(yr)} y={H - 8} textAnchor="middle">
              {yr}
            </text>
          ))}
          {highlight.map((yr) => years.includes(yr) && <rect key={yr} className="trend__hl" x={x(yr) - 6} width={12} y={TOP} height={H - TOP - B} rx={3} />)}
          {normal !== undefined && <line className="trend__normal" x1={L} x2={W - R} y1={y(normal)} y2={y(normal)} />}
          {series.map((s) => (
            <polyline key={s.key} className={`trend__line ${s.cls}`} points={s.points.map((p) => `${x(p.year)},${y(p.mm)}`).join(" ")} />
          ))}
          {hover !== null && (
            <g className="trend__cross">
              <line x1={x(hover)} x2={x(hover)} y1={TOP} y2={H - B} />
              {series.map((s) => {
                const v = val(s, hover);
                return v === undefined ? null : <circle key={s.key} className={`trend__dot ${s.cls}`} cx={x(hover)} cy={y(v)} r={5} />;
              })}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div className="trend__tip" style={{ left: `${Math.min(86, Math.max(14, (x(hover) / W) * 100))}%` }} role="status">
            <strong>{hover}</strong>
            {series.map((s) => {
              const v = val(s, hover);
              return (
                <span key={s.key}>
                  <i className={`trend__key ${s.cls}`} /> {s.label}: {v === undefined ? "–" : `${v.toLocaleString("en", { maximumFractionDigits: 0 })} ${t.unit}`}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <details className="trend__table">
        <summary>{t.table}</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t.year}</th>
                {series.map((s) => (
                  <th key={s.key} scope="col">
                    {s.label} ({t.unit})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map((yr) => (
                <tr key={yr}>
                  <td>{yr}</td>
                  {series.map((s) => (
                    <td key={s.key} className="num">
                      {val(s, yr)?.toLocaleString("en", { maximumFractionDigits: 1 }) ?? "–"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
