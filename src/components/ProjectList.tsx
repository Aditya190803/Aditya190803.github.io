"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { flushSync } from "react-dom";
import type { Project } from "@/lib/data";
import { PlusIcon } from "./icons";
import { ProjectLinks } from "./ProjectLinks";
import { delay } from "./Site";

export function ProjectList({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("all");
  // Once a filter has been used, cards stay revealed (the scroll observer only runs once per page).
  const [touched, setTouched] = useState(false);

  function pick(c: string) {
    const apply = () => {
      setTouched(true);
      setFilter(c);
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Let the cards slide to their new places where the browser supports it.
    if (!reduce && "startViewTransition" in document)
      document.startViewTransition(() => flushSync(apply));
    else apply();
  }

  const categories = Array.from(new Set(projects.map((p) => p.category)));
  const shown = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter by category">
        {["all", ...categories].map((c) => (
          <button
            key={c}
            className="chip"
            type="button"
            aria-pressed={filter === c}
            onClick={() => pick(c)}
          >
            {c === "all" ? "All" : c}
            <span>
              {c === "all" ? projects.length : projects.filter((p) => p.category === c).length}
            </span>
          </button>
        ))}
      </div>
      <div className="pgrid">
        {shown.map((p, i) => (
          // Cards shown after a filter change skip the scroll reveal and show straight away.
          <article
            className={`pcard rv${touched ? " in" : ""}`}
            id={p.slug}
            style={{ ...delay(i % 2), viewTransitionName: `p-${p.slug}` }}
            key={p.slug}
          >
            {p.image && (
              <div className="pshot">
                <Image
                  src={p.image}
                  alt={p.imageAlt ?? p.title}
                  width={1600}
                  height={p.imageHeight ?? 1000}
                  sizes="(max-width: 899px) 90vw, 560px"
                />
              </div>
            )}
            <div className="top mono">
              <span>{p.category}</span>
              <span>{p.year}</span>
            </div>
            <h2>{p.detail ? <Link href={`/projects/${p.slug}`}>{p.title}</Link> : p.title}</h2>
            <p className="d">{p.description}</p>
            {p.stat && (
              <p className="stat">
                <b style={{ fontWeight: 500 }}>{p.stat.value}</b>&nbsp;{p.stat.label}
              </p>
            )}
            <p className="tags mono">
              {p.technologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </p>
            <details>
              <summary>
                <PlusIcon />
                What it does
              </summary>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </details>
            <ProjectLinks project={p} />
          </article>
        ))}
      </div>
    </>
  );
}
