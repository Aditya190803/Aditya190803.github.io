import type { Metadata } from "next";
import Link from "next/link";
import { CaseStudyCard } from "@/components/CaseStudyCard";
import { PageHead } from "@/components/PageHead";
import { CONCEPT_NOTE, caseStudies } from "@/lib/caseStudies";

export const metadata: Metadata = {
  title: "Case studies",
  description: "Concept case studies by Aditya Mer: an AI document assistant, a private bank statement analyser, a SaaS launch page and a café website, each with a working demo.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHead title="Case studies">
        How I approach a brief, from the problem to the decisions to a working demo. Real client work is on the{" "}
        <Link className="cue" href="/#work">
          home page
        </Link>
        .
      </PageHead>
      <section className="page-body">
        <p className="cs-note mono">{CONCEPT_NOTE}</p>
        <div className="cs-grid">
          {caseStudies.map((c, i) => (
            <CaseStudyCard c={c} i={i} key={c.slug} />
          ))}
        </div>
      </section>
    </>
  );
}
