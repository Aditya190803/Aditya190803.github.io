import Link from "next/link";
import { ArrowIcon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { Process } from "@/components/Process";
import { services } from "@/lib/data";
import { examples } from "@/lib/examples";
import { breadcrumbLd, pageMeta, serviceLd } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Freelance web developer in Mumbai: services",
  description:
    "Websites, online stores, internal tools and AI work by Aditya Mer, a freelance full-stack developer in Mumbai. Fixed quotes, weekly progress and a proper handover.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        graph={[...services.map(serviceLd), breadcrumbLd({ name: "Services", path: "/services" })]}
      />
      <PageHead title="Services">
        I&apos;m a freelance full-stack developer in Mumbai, working with clients anywhere. Every
        project gets a written proposal and a fixed quote before work starts.
      </PageHead>
      <section className="page-body">
        {services.map((s) => (
          <article className="svc" id={s.slug} key={s.slug}>
            <div>
              <h2>{s.title}</h2>
              <p className="ex mono">
                {s.examples.length > 1 ? "Examples" : "Example"}
                {s.examples.map((e) => (
                  <Link href={e.href} key={e.label}>
                    {e.label}
                  </Link>
                ))}
                {examples
                  .filter((e) => e.service === s.title)
                  .map((e) => (
                    <Link href={`/examples/${e.slug}`} key={e.slug}>
                      {e.kind} (demo)
                    </Link>
                  ))}
              </p>
            </div>
            <div>
              <p>{s.detail}</p>
              <ul>
                {s.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
        <div className="svc-end">
          <Process />
          <div>
            <h2>Not sure which one you need?</h2>
            <p>
              Tell me what is slowing your team down. If something off the shelf would do the job,
              I&apos;ll say so. The <Link href="/#faq">FAQ</Link> covers pricing, ownership and
              support.
            </p>
            <Link className="btn btn-ink" href="/#contact">
              Start a project <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
