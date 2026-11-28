"use client";
import { useEffect, useRef, useState } from "react";

// Animated hero background: rain streaks over the landscape whose density and speed follow the real
// 1991–2020 monthly rainfall normal at the Offa study point (CHIRPS), cycling through the year.
// The streaks are decorative; their intensity per month is data. A small 12-bar chart shows the month being played.
// Pauses when off screen or in a background tab; shows one still frame for people who prefer reduced motion.

type Props = { normals: number[]; months: string[]; label: string; source: string };

const MONTH_MS = 1300;

export function RainField({ normals, months, label, source }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [month, setMonth] = useState(6); // July: the heart of Kiremt
  const monthRef = useRef(6);
  const max = Math.max(...normals);

  useEffect(() => {
    const c = canvas.current!;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0, visible = true, last = performance.now(), monthClock = 0;
    type Drop = { x: number; y: number; len: number; v: number; a: number };
    let drops: Drop[] = [];

    const size = () => {
      const r = c.getBoundingClientRect();
      w = r.width;
      h = r.height;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cap = w < 600 ? 110 : 260;
      drops = Array.from({ length: cap }, () => spawn(true));
    };
    const spawn = (anywhere = false): Drop => ({
      x: Math.random() * (w + 200) - 100,
      y: anywhere ? Math.random() * h : -20 - Math.random() * 80,
      len: 10 + Math.random() * 22,
      v: 0.6 + Math.random() * 0.6,
      a: 0.25 + Math.random() * 0.5,
    });

    const draw = (dt: number) => {
      const intensity = normals[monthRef.current] / max; // 0..1 from the real normal
      ctx.clearRect(0, 0, w, h);
      const active = Math.round(drops.length * (0.08 + 0.92 * intensity));
      const speed = 0.55 + 0.9 * intensity; // px per ms
      ctx.lineCap = "round";
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        if (i >= active) continue;
        d.y += d.v * speed * dt;
        d.x -= d.v * speed * dt * 0.22;
        if (d.y > h + 30 || d.x < -40) Object.assign(d, spawn());
        const g = ctx.createLinearGradient(d.x, d.y, d.x + d.len * 0.22, d.y - d.len);
        g.addColorStop(0, `rgba(196, 225, 255, ${d.a * (0.5 + 0.5 * intensity)})`);
        g.addColorStop(1, "rgba(196, 225, 255, 0)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.len * 0.22, d.y - d.len);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      monthClock += dt;
      if (monthClock > MONTH_MS) {
        monthClock = 0;
        monthRef.current = (monthRef.current + 1) % 12;
        setMonth(monthRef.current);
      }
      draw(dt);
      if (visible && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    size();
    if (reduce) {
      draw(16);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(c);
    const onVis = () => !document.hidden && visible && start();
    document.addEventListener("visibilitychange", onVis);
    const ro = new ResizeObserver(size);
    ro.observe(c);
    start();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [normals, max]);

  return (
    <>
      <canvas ref={canvas} className="rainfield" aria-hidden="true" />
      <figure className="rainclock" aria-label={source}>
        <div className="rainclock__bars" aria-hidden="true">
          {normals.map((v, i) => (
            <i key={i} className={i === month ? "is-on" : undefined} style={{ height: `${Math.max(6, (v / max) * 100)}%` }} />
          ))}
        </div>
        <figcaption>
          <span className="rainclock__month">{months[month]}</span> {label.replace("{mm}", String(Math.round(normals[month])))}
          <span className="rainclock__src">{source}</span>
        </figcaption>
      </figure>
    </>
  );
}
