import Image from "next/image";
import Link from "next/link";
import {
  clientWork,
  education,
  experience,
  faqs,
  flier,
  homeProjects,
  papers,
  profile,
  projects,
  services,
} from "@/lib/data";
import { examples } from "@/lib/examples";
import { ExampleCard } from "./ExampleCard";
import { ArrowIcon, DownIcon, GitHubIcon, LockIcon, OutIcon, PlusIcon } from "./icons";
import { Process } from "./Process";
import { ProjectLinks } from "./ProjectLinks";
import { Rule, Section, delay } from "./Site";
import { Squares } from "./Squares";

const ext = { target: "_blank", rel: "noopener" } as const;

const flierProject = projects.find((p) => p.slug === "flier")!;

/** The stack, as a quiet line of monospaced names. */
function Tags({ items }: { items: string[] }) {
  return (
    <p className="tags mono">
      {items.map((t) => (
        <span key={t}>{t}</span>
      ))}
    </p>
  );
}

/** Flier leads the work: it is the strongest proof on the site. */
function LeadWork() {
  const p = flierProject;
  return (
    <article className="card lead rv" id="flier">
      <Link
        className="shot"
        href="/projects/flier"
        aria-label={`${p.title}: read the case study`}
      >
        <Image
          src={p.image!}
          alt={p.imageAlt ?? p.title}
          width={1600}
          height={p.imageHeight ?? 1000}
          sizes="(max-width: 899px) 90vw, 860px"
        />
      </Link>
      <div className="lead-body">
        <p className="sector mono">
          {p.title}, my own product, {p.year}
        </p>
        <h3>
          <span>In production at</span> {flier.usedBy}
        </h3>
        <p>{p.description}</p>
        <p>{p.build}</p>
        <Tags items={p.technologies} />
        <div className="links">
          <Link href="/projects/flier">
            Read the case study <ArrowIcon />
          </Link>
          <ProjectLinks project={p} className="links" />
        </div>
      </div>
    </article>
  );
}

export function Hero() {
  return (
    <section className="hero" aria-labelledby="h1">
      <div>
        <h1 className="name rv mask" id="h1" style={delay(1)}>
          <span>{profile.name}</span>
        </h1>
        <p className="role rv" style={delay(2)}>
          {profile.intro}
        </p>
        <div className="actions rv" style={delay(3)}>
          <Link className="btn btn-ink" href="#contact">
            Start a project <ArrowIcon />
          </Link>
          <Link className="cue" href="#work">
            See my work <DownIcon />
          </Link>
        </div>
        <Link className="proof rv" style={delay(4)} href="/projects/flier">
          <span className="mono">In production at</span>
          <b>{flier.usedBy}</b>
          <span className="proof-by">
            {flier.name}, a mail merge tool I built <ArrowIcon />
          </span>
        </Link>
      </div>
      <figure className="me">
        <Squares />
      </figure>
    </section>
  );
}

export function Work() {
  return (
    <Section
      id="work"
      title="Work"
      sub="A product in use at a hospital, two client sites I designed, built and handed over, and the internal work I do for a firm now."
    >
      <LeadWork />
      <div className="clients">
        {clientWork.map((w, i) => (
          <article className="card rv" id={w.slug} style={delay(i)} key={w.slug}>
            {w.image ? (
              <a className="shot" href={w.url} {...ext}>
                <Image
                  src={w.image}
                  alt={`${w.client} website home page`}
                  width={1600}
                  height={w.imageHeight ?? 1000}
                  sizes="(max-width: 899px) 90vw, 380px"
                />
              </a>
            ) : (
              // No picture and no link: a screenshot of the firm's website would look like my work.
              <div className="tile">
                <b>Internal work</b>
                <span className="mono lock">
                  <LockIcon style={{ width: 12, height: 12 }} />
                  Private to the firm
                </span>
              </div>
            )}
            <div className="card-body">
              <div>
                <p className="sector mono">{w.sector}</p>
                <h3>{w.client}</h3>
                <p className="kind">{w.kind}</p>
              </div>
              {w.url && (
                <a className="go" href={w.url} {...ext}>
                  {w.domain} <OutIcon />
                </a>
              )}
              <p className="sum">{w.summary}</p>
              {w.technologies && <Tags items={w.technologies} />}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Examples() {
  return (
    <Section
      id="examples"
      title="Example builds"
      sub="Demos I made to show the kind of thing I can build for you. They work, but they are not client projects."
    >
      <div className="cs-grid">
        {examples.map((e, i) => (
          <ExampleCard e={e} i={i} key={e.slug} />
        ))}
      </div>
      <div className="links sec-foot">
        <Link href="/examples">
          How each one works <ArrowIcon />
        </Link>
      </div>
    </Section>
  );
}

export function Projects() {
  return (
    <Section
      id="projects"
      title="Projects"
      sub="Apps and tools I design, build and maintain alongside client work."
    >
      <div className="show">
        {homeProjects.map((p, i) => (
          <article className="sp rv" style={delay(i < 2 ? i : i - 2)} key={p.slug}>
            {p.image && (
              <div className="sp-shot">
                <Image
                  src={p.image}
                  alt={p.imageAlt ?? p.title}
                  width={1600}
                  height={1000}
                  sizes={
                    i < 2 ? "(max-width: 899px) 90vw, 580px" : "(max-width: 899px) 90vw, 380px"
                  }
                />
              </div>
            )}
            <h3>
              <Link href={`/projects/${p.slug}`}>{p.title}</Link>
            </h3>
            <p>{p.short}</p>
            {p.build && <p className="sp-build">{p.build}</p>}
            <Tags items={p.technologies} />
            <ProjectLinks project={p} className="links sp-links" />
          </article>
        ))}
      </div>
      <div className="fp-more">
        <Link className="btn btn-line" href="/projects">
          See all {projects.length} projects <ArrowIcon />
        </Link>
        <a
          className="ghlink"
          href={profile.github}
          {...ext}
          aria-label="All my code on GitHub"
          title="GitHub"
        >
          <GitHubIcon />
        </a>
      </div>
    </Section>
  );
}

export function Services() {
  return (
    <Section
      id="services"
      title="Services"
      sub="Four kinds of work, each quoted as a fixed project."
    >
      <div className="svc-wrap">
        <ul className="svc2">
          {services.map((s, i) => (
            <li className="rv" style={delay(i)} key={s.title}>
              <div>
                <h3>
                  <Link href={`/services#${s.slug}`}>{s.title}</Link>
                </h3>
                <p>{s.body}</p>
              </div>
              <p className="ex mono">
                Example <Link href={s.examples[0].href}>{s.examples[0].label}</Link>
              </p>
            </li>
          ))}
        </ul>
        <Process />
      </div>
    </Section>
  );
}

export function About() {
  const roles = experience.filter((e) => e.summary || e.note).slice(0, 3);
  const degree = education[0];
  return (
    <Section id="about" title="About">
      {/* Two inline runs so each can ink in with the scroll (see "ink" in globals.css). */}
      <p className="bio">
        <span className="ink-a">{profile.bio}</span>{" "}
        <span className="ink-b">{profile.bioMuted}</span>
      </p>
      <div className="row">
        <h3 className="mono">Experience</h3>
        <ol className="list">
          {roles.map((e) => (
            <li key={e.company}>
              <span className="mono when">{e.period}</span>
              <div>
                <h4>
                  {e.role}, {e.company}
                </h4>
                {e.summary && <p>{e.summary}</p>}
                {e.note && <p className="mono sub">{e.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="row">
        <h3 className="mono">Education</h3>
        <ol className="list">
          <li>
            <span className="mono when">{degree.period}</span>
            <div>
              <h4>{degree.degree}</h4>
              <p>{degree.institution}</p>
            </div>
          </li>
        </ol>
      </div>
      <Link className="resume-link" href="/resume">
        Full résumé with skills and certifications <ArrowIcon />
      </Link>
    </Section>
  );
}

export function Research() {
  return (
    <Section
      id="research"
      title="Research"
      sub="Published work from my AI and data science studies."
    >
      <div className="rlist">
        {papers.map((p) => (
          <Link href={`/research#${p.slug}`} key={p.slug}>
            <span className="mono">
              {p.venueShort}, {p.year}
            </span>
            <h3>{p.title}</h3>
            <ArrowIcon />
          </Link>
        ))}
      </div>
      <div className="links sec-foot">
        <Link href="/research">
          Abstracts, authors and links <ArrowIcon />
        </Link>
      </div>
    </Section>
  );
}

export function Faq() {
  return (
    <section className="sec sec-pad sec-split" id="faq" aria-labelledby="faq-h">
      <Rule />
      <div className="sec-head">
        <div>
          <h2 className="h2 rv mask" id="faq-h">
            <span>FAQ</span>
          </h2>
          <p className="sec-sub rv" style={delay(1)}>
            Something else on your mind? Ask it on the first call.
          </p>
        </div>
      </div>
      <div className="sec-body faq">
        {faqs.map((f) => (
          <details key={f.q}>
            <summary>
              {f.q}
              <PlusIcon />
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
