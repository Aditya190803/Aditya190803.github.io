import { Contact } from "@/components/Contact";
import { JsonLd } from "@/components/JsonLd";
import { About, Faq, Hero, Projects, Research, Services, Work } from "@/components/Home";
import { profilePageLd } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <JsonLd graph={[profilePageLd]} />
      <Hero />
      <Work />
      <Projects />
      <Services />
      <About />
      <Research />
      <Faq />
      <Contact />
    </>
  );
}
