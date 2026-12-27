import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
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
import { Field } from "./ScrollFx";
import { Rule, Section, delay } from "./Site";

const ext = { target: "_blank", rel: "noopener" } as const;

/** How far a tall capture travels inside its 16:10 frame (`--pan` in CSS), as a share of its own height. */
const pan = (height = 1000) =>
  ({ "--pan": `${(((height - 1000) / height) * 100).toFixed(2)}%` }) as CSSProperties;

export function Hero() {
  return (
    <section className="hero" aria-labelledby="h1">
      <Field />
      <div>
        <h1 className="name rv mask" id="h1" style={delay(1)}>
          <span>{profile.name}</span>
        </h1>
        <p className="role rv" style={delay(2)}>
          {profile.intro}
        </p>
        <p className="now mono rv" style={delay(3)}>
          <span>Currently</span>
          <b>
            {profile.current.title} at {profile.current.company}
          </b>
        </p>
        <div className="actions rv" style={delay(4)}>
          <Link className="btn btn-ink" href="#contact">
            Start a project <ArrowIcon />
          </Link>
          <Link className="cue" href="#work">
            See my work <DownIcon />
          </Link>
        </div>
      </div>

      <figure className="flag">
        <a
          className="stage"
          href={flier.url}
          {...ext}
          aria-label={`${flier.name}, open ${flier.domain}`}
        >
          <div className="win rv" style={delay(3)}>
            <div className="bar">
              <i />
              <i />
              <i />
              <span>{flier.domain}</span>
            </div>
            {/* Tall capture: the page scrolls inside its window as the visitor scrolls (see "scr" in globals.css). */}
            <div className="scr">
              <Image
                src={flier.image}
                alt="Flier mail-merge app"
                width={1600}
                height={2600}
                sizes="(max-width: 899px) 80vw, 520px"
                priority
              />
            </div>
          </div>
          <div className="phone rv" style={delay(5)}>
            <div className="scr">
              <Image
                src={flier.imageMobile}
                alt="Flier on a phone"
                width={585}
                height={2700}
                sizes="140px"
                priority
              />
            </div>
          </div>
        </a>
        <figcaption className="flag-cap rv" style={delay(4)}>
          <div>
            <p className="eyebrow mono">My product</p>
            <h2>{flier.name}</h2>
            <p className="desc">{flier.tagline}</p>
          </div>
          <div className="flag-links">
            <a
              className="ghlink"
              href={flier.github}
              {...ext}
              aria-label="Flier source code on GitHub"
              title="Source on GitHub"
            >
              <GitHubIcon />
            </a>
            <a className="btn btn-line" href={flier.url} {...ext}>
              Visit {flier.domain} <OutIcon />
            </a>
          </div>
          <p className="usedby">
            <span className="mono">Used at</span>
            <b>{flier.usedBy}</b>
          </p>
        </figcaption>
      </figure>
    </section>
  );
}

export function Work() {
  return (
    <Section
      id="work"
      title="Work"
      sub="Two client sites I designed, built and handed over, and the internal work I do for a firm now."
    >
      <div className="clients">
        {clientWork.map((w, i) => (
          <article className="card rv" style={delay(i)} key={w.slug}>
            {w.image ? (
              <a className="shot" href={w.url} {...ext} style={pan(w.imageHeight)}>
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
      title="What I can build"
      sub="Working examples you can open and use: a finance tool, a product launch page and a small-business website."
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
    <section className="sec sec-pad" id="faq" aria-labelledby="faq-h">
      <Rule />
      <Field />
      <div className="faq-grid">
        <div>
          <h2 className="h2 rv mask" id="faq-h">
            <span>FAQ</span>
          </h2>
          <p className="sec-sub rv" style={delay(1)}>
            Something else on your mind? Ask it on the first call.
          </p>
        </div>
        <div className="faq">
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
      </div>
    </section>
  );
}
