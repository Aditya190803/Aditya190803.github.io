import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { ProjectList } from "@/components/ProjectList";
import { JsonLd } from "@/components/JsonLd";
import { projects } from "@/lib/data";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Projects: web apps, tools and mobile apps",
  description:
    "Apps and tools designed and built by Aditya Mer: Flier, Facets, OpenHex, a TallyPrime dashboard, a résumé analyser and more.",
  path: "/projects",
});

export default function ProjectsPage() {
  return (
    <>
      <JsonLd graph={[breadcrumbLd({ name: "Projects", path: "/projects" })]} />
      <PageHead title="Projects">
        My own products, internal tools and open-source work. My client work is on the{" "}
        <Link className="cue" href="/#work">
          home page
        </Link>
        .
      </PageHead>
      <section className="page-body">
        <ProjectList projects={projects} />
      </section>
    </>
  );
}
