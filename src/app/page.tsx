import { Contact } from "@/components/Contact";
import { JsonLd } from "@/components/JsonLd";
import { About, Examples, Faq, Hero, Projects, Research, Services, Work } from "@/components/Home";
import { LatestPosts } from "@/components/LatestPosts";
import { profilePageLd } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <JsonLd graph={[profilePageLd]} />
      <Hero />
      <Work />
      <Examples />
      <Projects />
      <Services />
      <About />
      <Research />
      <LatestPosts />
      <Faq />
      <Contact />
    </>
  );
}
