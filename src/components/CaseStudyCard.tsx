import Link from "next/link";
import type { CSSProperties } from "react";
import type { CaseStudy } from "@/lib/caseStudies";
import { ArrowIcon } from "./icons";
import { delay } from "./Site";

/** Colour tile for a case study: the client's name on its own palette, marked as a concept. */
export function CaseCover({ c, large = false }: { c: CaseStudy; large?: boolean }) {
  const vars = { "--cs-bg": c.colors.bg, "--cs-ink": c.colors.ink, "--cs-accent": c.colors.accent } as CSSProperties;
  return (
    <div className={`cs-cover${large ? " lg" : ""}`} style={vars} aria-hidden="true">
      <span className="cs-badge mono">Concept · fictional client</span>
      <b>{c.client}</b>
      <span className="cs-kind mono">{c.kind}</span>
    </div>
  );
}

export function CaseStudyCard({ c, i = 0 }: { c: CaseStudy; i?: number }) {
  return (
    <article className="cs-card rv" style={delay(i)}>
      <Link href={`/work/${c.slug}`} className="cs-link" aria-label={`${c.client} case study`}>
        <CaseCover c={c} />
      </Link>
      <p className="sector mono">{c.sector}</p>
      <h3>
        <Link href={`/work/${c.slug}`}>{c.client}</Link>
      </h3>
      <p className="cs-hook">{c.hook}</p>
      <div className="links">
        <Link href={`/work/${c.slug}`}>
          Read the case study <ArrowIcon />
        </Link>
        <a href={c.demo} target="_blank" rel="noopener">
          Open the demo
        </a>
      </div>
    </article>
  );
}
