import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseCover } from "@/components/CaseStudyCard";
import { DemoFrame } from "@/components/DemoFrame";
import { ArrowIcon, GitHubIcon, OutIcon } from "@/components/icons";
import { Field } from "@/components/ScrollFx";
import { Rule, delay } from "@/components/Site";
import { CONCEPT_NOTE, caseStudies, caseStudyBySlug } from "@/lib/caseStudies";
import { profile } from "@/lib/data";

export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map((c) => ({ slug: c.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = caseStudyBySlug((await params).slug);
  if (!c) return {};
  return {
    title: `${c.client} case study (concept)`,
    description: `${c.hook} A concept project by ${profile.name}.`,
    alternates: { canonical: `/work/${c.slug}` },
    openGraph: { title: `${c.client}: ${c.kind} (concept project)`, description: c.summary, type: "article" },
  };
}

const ext = { target: "_blank", rel: "noopener" } as const;

export default async function CaseStudyPage({ params }: Props) {
  const c = caseStudyBySlug((await params).slug);
  if (!c) notFound();
  const i = caseStudies.indexOf(c);
  const next = caseStudies[(i + 1) % caseStudies.length];

  return (
    <article className="cs-page">
      <section className="page-head">
        <Field />
        <Link className="crumb mono rv" href="/work">
          <ArrowIcon />
          Case studies
        </Link>
        <p className="cs-flag mono rv" style={delay(1)}>
          Concept project · {c.client} is fictional
        </p>
        <h1 className="h1p rv mask" style={delay(1)}>
          <span>{c.client}</span>
        </h1>
        <p className="page-sub rv" style={delay(2)}>
          {c.hook}
        </p>
        <dl className="cs-facts mono rv" style={delay(3)}>
          <div>
            <dt>Sector</dt>
            <dd>{c.sector}</dd>
          </div>
          <div>
            <dt>Deliverable</dt>
            <dd>{c.kind}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{c.year}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{c.stack.join(", ")}</dd>
          </div>
        </dl>
        <div className="actions rv" style={delay(4)}>
          <a className="btn btn-ink" href={c.demo} {...ext}>
            Open the live demo <OutIcon />
          </a>
          {c.demoPages?.map((p) => (
            <a className="btn btn-line" href={p.href} {...ext} key={p.href}>
              {p.label} <OutIcon />
            </a>
          ))}
          <a className="ghlink" href={c.repo} {...ext} aria-label={`${c.client} source code on GitHub`} title="Source on GitHub">
            <GitHubIcon />
          </a>
        </div>
      </section>

      <section className="page-body cs-body">
        <figure className="cs-preview rv">
          <div className="win cs-win">
            <div className="bar">
              <i />
              <i />
              <i />
              <span>adityamer.dev{c.demo.replace(/\/index\.html$/, "")}</span>
            </div>
            <DemoFrame src={c.demo} title={`${c.client} demo, live`} />
          </div>
          <figcaption className="mono faint">The live demo, running in the page. Open it to click around.</figcaption>
        </figure>
        <div className="cs-cover-mobile">
          <CaseCover c={c} large />
        </div>

        <p className="cs-note mono">{CONCEPT_NOTE}</p>

        <div className="row">
          <h2 className="mono">The client</h2>
          <p className="cs-lead">{c.context}</p>
        </div>
        <div className="row">
          <h2 className="mono">The problem</h2>
          <ul className="cs-list">
            {c.problem.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="row">
          <h2 className="mono">Decisions</h2>
          <ol className="cs-steps">
            {c.approach.map((a) => (
              <li key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="row">
          <h2 className="mono">What I built</h2>
          <ul className="cs-list">
            {c.built.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div className="row">
          <h2 className="mono">By the numbers</h2>
          <div>
            <ul className="cs-stats">
              {c.shows.map((s) => (
                <li key={s.label}>
                  <b>{s.value}</b>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
            <p className="faint cs-small">Measured on the demo itself. There are no client results to report, because there is no client.</p>
          </div>
        </div>
        <div className="row">
          <h2 className="mono">For a real client</h2>
          <p className="cs-lead">{c.next}</p>
        </div>
      </section>

      <section className="sec sec-pad cs-cta">
        <Rule />
        <h2 className="h2">Want something like this for your business?</h2>
        <p className="sec-sub">Tell me what you need. After a short call you get a written proposal with a fixed quote.</p>
        <div className="actions">
          <Link className="btn btn-ink" href="/#contact">
            Start a project <ArrowIcon />
          </Link>
          <Link className="cue" href={`/work/${next.slug}`}>
            Next case study: {next.client} <ArrowIcon />
          </Link>
        </div>
      </section>
    </article>
  );
}
