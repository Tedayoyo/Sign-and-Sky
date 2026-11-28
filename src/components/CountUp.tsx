"use client";
import { useEffect, useRef, useState } from "react";

// Counts up to a real figure when it scrolls into view (instant for reduced motion). The final value is in the HTML.
export function CountUp({ to, ms = 1100 }: { to: number; ms?: number }) {
  const [v, setV] = useState(to);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / ms);
        setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      setV(0);
      raf = requestAnimationFrame(step);
    });
    io.observe(el.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, ms]);
  return <span ref={el}>{v.toLocaleString("en")}</span>;
}
