import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { ProjectLinks } from "@/components/ProjectLinks";
import { detailedProjects } from "@/lib/data";
import { breadcrumbLd, pageMeta, projectLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => detailedProjects.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return detailedProjects.findIndex((p) => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = detailedProjects[await find(params)];
  if (!p) return {};
  return pageMeta({
    title: p.detail.seoTitle,
    description: p.detail.usedBy
      ? `Used in production at ${p.detail.usedBy.name}. ${p.description}`
      : p.description,
    path: `/projects/${p.slug}`,
    image: `/og/${p.slug}.jpg`,
  });
}

export default async function ProjectPage({ params }: Props) {
  const i = await find(params);
  const p = detailedProjects[i];
  if (!p) notFound();
  const { detail } = p;
  const next = detailedProjects[(i + 1) % detailedProjects.length];
  return (
    <>
      <JsonLd
        graph={[
          projectLd(p),
          breadcrumbLd(
            { name: "Projects", path: "/projects" },
            { name: p.title, path: `/projects/${p.slug}` },
          ),
        ]}
      />
      <PageHead
        title={p.title}
        back={{ href: "/projects", label: "Projects" }}
      >
        {p.description}
      </PageHead>
      <section className="page-body case">
        {detail.usedBy && (
          <div className="case-proof">
            <p className="case-proof-name">
              <span>In production at</span> {detail.usedBy.name}
            </p>
            <p>{detail.usedBy.body}</p>
          </div>
        )}
        <ProjectLinks project={p} />
        {p.image && (
          <div className="case-shot">
            <Image
              src={p.image}
              alt={p.imageAlt ?? p.title}
              width={1600}
              height={p.imageHeight ?? 1000}
              sizes="(max-width: 1280px) 94vw, 1184px"
              priority
            />
          </div>
        )}
        <div className="case-grid">
          <dl className="case-meta">
            <div>
              <dt className="mono">Type</dt>
              <dd>{p.category}</dd>
            </div>
            <div>
              <dt className="mono">Year</dt>
              <dd>{p.year}</dd>
            </div>
            <div>
              <dt className="mono">Built with</dt>
              <dd>{p.technologies.join(", ")}</dd>
            </div>
            <div>
              <dt className="mono">Status</dt>
              <dd>{detail.status}</dd>
            </div>
          </dl>
          <div className="case-text">
            <h2>Why it exists</h2>
            <p>{detail.why}</p>
            <h2>What it does</h2>
            {detail.parts.map((part) => (
              <div className="case-part" key={part.title}>
                <h3>{part.title}</h3>
                <p>{part.body}</p>
              </div>
            ))}
            {detail.shot && (
              <figure
                className={detail.shot.height > detail.shot.width ? "case-fig tall" : "case-fig"}
              >
                <Image
                  src={detail.shot.src}
                  alt={detail.shot.alt}
                  width={detail.shot.width}
                  height={detail.shot.height}
                  sizes={
                    detail.shot.height > detail.shot.width
                      ? "300px"
                      : "(max-width: 899px) 90vw, 760px"
                  }
                />
                <figcaption className="mono">{detail.shot.caption}</figcaption>
              </figure>
            )}
            <h2>How it&apos;s built</h2>
            <p>{detail.built}</p>
          </div>
        </div>
        {detail.hire && (
          <div className="case-hire">
            <h2>{detail.hire.title}</h2>
            <div>
              <p>{detail.hire.body}</p>
              <Link className="btn btn-ink" href="/#contact">
                Start a project <ArrowIcon />
              </Link>
            </div>
          </div>
        )}
        <div className="case-next">
          <div>
            <p className="mono faint">Next project</p>
            <Link className="case-next-link" href={`/projects/${next.slug}`}>
              {next.title} <ArrowIcon />
            </Link>
          </div>
          {!detail.hire && (
            <Link className="btn btn-ink" href="/#contact">
              Start a project <ArrowIcon />
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
