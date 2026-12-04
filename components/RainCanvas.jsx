"use client";

import { useEffect, useRef } from "react";

// Full-screen rain. Only animates while `active`, so it costs nothing in Sunny Mood.
export default function RainCanvas({ active = true }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!active) return;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let drops = [];
    let raf = 0;
    let stopTimer = 0;

    const slant = 0.12; // how far a drop drifts sideways per pixel it falls

    const makeDrop = (fromTop) => ({
      x: Math.random() * (w + 200) - 100,
      y: fromTop ? -Math.random() * 100 : Math.random() * h,
      len: 10 + Math.random() * 22,
      speed: (reduceMotion ? 6 : 12) + Math.random() * 14,
      alpha: 0.15 + Math.random() * 0.35,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(260, Math.floor((w * h) / 7000)) * (reduceMotion ? 0.35 : 1);
      drops = Array.from({ length: Math.floor(count) }, () => makeDrop(false));
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";

      for (const d of drops) {
        ctx.strokeStyle = `rgba(200, 220, 255, ${d.alpha})`;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + d.len * slant, d.y + d.len);
        ctx.stroke();

        d.y += d.speed;
        d.x += d.speed * slant;

        if (d.y > h) Object.assign(d, makeDrop(true));
      }

      raf = requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      // Let the fade-out finish before the animation stops.
      stopTimer = window.setTimeout(() => cancelAnimationFrame(raf), 1300);
      return () => clearTimeout(stopTimer);
    };
  }, [active]);

  return <canvas ref={ref} className="block h-full w-full" aria-hidden="true" />;
}
