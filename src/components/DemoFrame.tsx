"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/**
 * A live demo, scaled to fit its frame. Wide frames show the desktop layout (1280px);
 * narrow ones show the phone layout (390px), so on a phone you see the demo as a phone would.
 */
export function DemoFrame({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const base = w < 600 ? 390 : 1280;
      const scale = w / base;
      el.style.setProperty("--cs-scale", String(scale));
      el.style.setProperty("--cs-w", `${base}px`);
      el.style.setProperty("--cs-h", `${Math.ceil(el.clientHeight / scale)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="cs-frame" ref={box} style={{ "--cs-scale": 0.75 } as CSSProperties}>
      {/* Not interactive here, so it stays out of the tab order; the buttons above open it properly. */}
      <iframe src={src} title={title} loading="lazy" tabIndex={-1} aria-hidden="true" />
    </div>
  );
}
