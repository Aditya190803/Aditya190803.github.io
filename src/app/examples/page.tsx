import Link from "next/link";
import { ExampleCard } from "@/components/ExampleCard";
import { JsonLd } from "@/components/JsonLd";
import { PageHead } from "@/components/PageHead";
import { EXAMPLE_NOTE, examples } from "@/lib/examples";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Examples of what I build",
  description: "Working examples by Aditya Mer: a private bank statement analyser, a SaaS landing page and a café website, each with a live demo.",
  path: "/examples",
});

export default function ExamplesPage() {
  return (
    <>
      <JsonLd graph={[breadcrumbLd({ name: "Examples", path: "/examples" })]} />
      <PageHead title="What I can build">
        Working examples you can open and use, each with a short note on how it works. My client work is on the{" "}
        <Link className="cue" href="/#work">
          home page
        </Link>
        .
      </PageHead>
      <section className="page-body">
        <p className="cs-note mono">{EXAMPLE_NOTE}</p>
        <div className="cs-grid">
          {examples.map((e, i) => (
            <ExampleCard e={e} i={i} key={e.slug} />
          ))}
        </div>
      </section>
    </>
  );
}
