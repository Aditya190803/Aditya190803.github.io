import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Example } from "@/lib/examples";
import { ArrowIcon } from "./icons";
import { delay } from "./Site";

/** The example's own picture, on its own colour while it loads. */
export function ExampleCover({ e }: { e: Example }) {
  return (
    <div className="cs-cover" style={{ "--cs-bg": e.colors.bg } as CSSProperties}>
      <Image src={e.cover} alt="" width={1280} height={880} sizes="(max-width: 700px) 100vw, 640px" />
    </div>
  );
}

export function ExampleCard({ e, i = 0 }: { e: Example; i?: number }) {
  return (
    <article className="cs-card rv" style={delay(i)}>
      <Link href={`/examples/${e.slug}`} className="cs-link" aria-label={`${e.kind}: how it works`}>
        <ExampleCover e={e} />
      </Link>
      <p className="sector mono">Example, {e.category.toLowerCase()}</p>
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
