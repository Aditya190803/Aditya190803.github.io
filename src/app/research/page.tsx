import Link from "next/link";
import { ArrowIcon, OutIcon } from "@/components/icons";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/JsonLd";
import { papers, profile } from "@/lib/data";
import { breadcrumbLd, pageMeta, paperLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Research on misinformation and code documentation",
  description:
    "Published research by Aditya Mer on misinformation detection (IEEE TENSYMP 2024) and automated code documentation (Taylor & Francis, 2025).",
  path: "/research",
});

const RELATED = [
  { slug: "facets", label: "Facets" },
  { slug: "fastwrite", label: "FastWrite" },
];

export default function ResearchPage() {
  return (
    <>
      <JsonLd
        graph={[...papers.map(paperLd), breadcrumbLd({ name: "Research", path: "/research" })]}
      />
      <PageHead title="Research">
        {papers.length} published works from my time studying AI and data science, on misinformation
        detection and automated code documentation.
      </PageHead>
      <section className="page-body">
        {papers.map((p) => (
          <article className="paper rv" id={p.slug} key={p.slug}>
            <div className="meta mono">
              <b>{p.venueShort}</b>
              <span>{p.kind}</span>
              <span>{p.year}</span>
              <span>{p.status}</span>
            </div>
            <div>
              <h2>
                <a href={p.url} target="_blank" rel="noopener">
                  {p.title}
                </a>
              </h2>
              <p className="abs">{p.abstract}</p>
              <ul>
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p className="authors">
                {p.authors.map((a, i) => (
                  <span key={a.name}>
                    {i > 0 && ", "}
                    {a.name === profile.name || !a.url ? (
                      <span className={a.name === profile.name ? "me" : undefined}>{a.name}</span>
                    ) : (
                      <a href={a.url} target="_blank" rel="noopener">
                        {a.name}
                      </a>
                    )}
                  </span>
                ))}
              </p>
              <p className="tags mono">
                {p.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </p>
              <div className="links">
                <a href={p.url} target="_blank" rel="noopener">
                  Read on {p.readOn} <OutIcon />
                </a>
              </div>
            </div>
          </article>
        ))}
        <div className="related">
          <p className="mono">Related projects</p>
          <div className="links">
            {RELATED.map((r) => (
              <Link key={r.slug} href={`/projects#${r.slug}`}>
                {r.label} <ArrowIcon />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
