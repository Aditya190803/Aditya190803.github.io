import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoFrame } from "@/components/DemoFrame";
import { ArrowIcon, GitHubIcon, OutIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { Field } from "@/components/ScrollFx";
import { Rule, delay } from "@/components/Site";
import { profile } from "@/lib/data";
import { EXAMPLE_NOTE, exampleBySlug, examples } from "@/lib/examples";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => examples.map((e) => ({ slug: e.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = exampleBySlug((await params).slug);
  if (!e) return {};
  return pageMeta({
    title: `${e.kind}: ${e.name} (example)`,
    description: `${e.hook} A working example by ${profile.name}.`,
    path: `/examples/${e.slug}`,
  });
}

const ext = { target: "_blank", rel: "noopener" } as const;

export default async function ExamplePage({ params }: Props) {
  const e = exampleBySlug((await params).slug);
  if (!e) notFound();
  const next = examples[(examples.indexOf(e) + 1) % examples.length];

  return (
    <article className="cs-page">
      <JsonLd
        graph={[
          breadcrumbLd(
            { name: "Examples", path: "/examples" },
            { name: e.kind, path: `/examples/${e.slug}` },
          ),
        ]}
      />
      <section className="page-head">
        <Field />
        <Link className="crumb mono rv" href="/examples">
          <ArrowIcon />
          Examples
        </Link>
        <p className="cs-flag mono rv" style={delay(1)}>
          Example project · working demo
        </p>
        <h1 className="h1p rv mask" style={delay(1)}>
          <span>{e.kind}</span>
        </h1>
        <p className="page-sub rv" style={delay(2)}>
          {e.hook}
        </p>
        <dl className="cs-facts mono rv" style={delay(3)}>
          <div>
            <dt>Name</dt>
            <dd>{e.name}</dd>
          </div>
          <div>
            <dt>Kind of work</dt>
            <dd>{e.service}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{e.year}</dd>
          </div>
          <div>
            <dt>Stack</dt>
            <dd>{e.stack.join(", ")}</dd>
          </div>
        </dl>
        <div className="actions rv" style={delay(4)}>
          <a className="btn btn-ink" href={e.demo} {...ext}>
            Try the demo <OutIcon />
          </a>
          {e.demoPages?.map((p) => (
            <a className="btn btn-line" href={p.href} {...ext} key={p.href}>
              {p.label} <OutIcon />
            </a>
          ))}
          {e.repo && (
            <a className="ghlink" href={e.repo} {...ext} aria-label={`${e.name} source code on GitHub`} title="Source on GitHub">
              <GitHubIcon />
            </a>
          )}
        </div>
      </section>

      <section className="page-body cs-body">
        <figure className="cs-preview rv">
          <div className="win cs-win">
            <div className="bar">
              <i />
              <i />
              <i />
              <span>adityamer.dev{e.demo.replace(/\/index\.html$/, "")}</span>
            </div>
            <a className="cs-frame-link" href={e.demo} {...ext} aria-label={`Open the ${e.name} demo`}>
              <DemoFrame src={e.demo} title={`${e.kind} demo, live`} />
            </a>
          </div>
          <figcaption className="mono faint">The live demo, running in the page. Tap it to open and try it properly.</figcaption>
        </figure>

        <p className="cs-note mono">{EXAMPLE_NOTE}</p>

        <div className="row">
          <h2 className="mono">Who it&apos;s for</h2>
          <p className="cs-lead">{e.forWho}</p>
        </div>
        <div className="row">
          <h2 className="mono">The problem it solves</h2>
          <ul className="cs-list">
            {e.problem.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
        <div className="row">
          <h2 className="mono">How it works</h2>
          <ol className="cs-steps">
            {e.approach.map((a) => (
              <li key={a.title}>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="row">
          <h2 className="mono">What&apos;s in it</h2>
          <ul className="cs-list">
            {e.built.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div className="row">
          <h2 className="mono">By the numbers</h2>
          <ul className="cs-stats">
            {e.shows.map((s) => (
              <li key={s.label}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="row">
          <h2 className="mono">Making it yours</h2>
          <p className="cs-lead">{e.adapt}</p>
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
          <Link className="cue" href={`/examples/${next.slug}`}>
            Next example: {next.kind} <ArrowIcon />
          </Link>
        </div>
      </section>
    </article>
  );
}
