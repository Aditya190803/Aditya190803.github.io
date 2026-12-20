import Link from "next/link";
import type { CSSProperties } from "react";
import type { Example } from "@/lib/examples";
import { ArrowIcon } from "./icons";
import { delay } from "./Site";

/** Colour tile for an example: what it is, on its own palette, marked as an example. */
export function ExampleCover({ e, large = false }: { e: Example; large?: boolean }) {
  const vars = { "--cs-bg": e.colors.bg, "--cs-ink": e.colors.ink, "--cs-accent": e.colors.accent } as CSSProperties;
  return (
    <div className={`cs-cover${large ? " lg" : ""}`} style={vars} aria-hidden="true">
      <span className="cs-badge mono">Example · working demo</span>
      <b>{e.kind}</b>
      <span className="cs-kind mono">{e.name}</span>
    </div>
  );
}

export function ExampleCard({ e, i = 0 }: { e: Example; i?: number }) {
  return (
    <article className="cs-card rv" style={delay(i)}>
      <Link href={`/examples/${e.slug}`} className="cs-link" aria-label={`${e.kind}: how it works`}>
        <ExampleCover e={e} />
      </Link>
      <p className="sector mono">{e.category}</p>
      <h3>
        <Link href={`/examples/${e.slug}`}>{e.kind}</Link>
      </h3>
      <p className="cs-hook">{e.hook}</p>
      <div className="links">
        <a href={e.demo} target="_blank" rel="noopener">
          Try the demo
        </a>
        <Link href={`/examples/${e.slug}`}>
          How it works <ArrowIcon />
        </Link>
      </div>
    </article>
  );
}
