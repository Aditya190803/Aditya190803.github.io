"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** A live demo rendered at desktop width (1280px) and scaled to fit its frame. */
export function DemoFrame({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--cs-scale", String(el.clientWidth / 1280));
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
