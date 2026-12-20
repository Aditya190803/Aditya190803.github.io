import { Contact } from "@/components/Contact";
import { About, Examples, Faq, Hero, Projects, Research, Services, Work } from "@/components/Home";
import { LatestPosts } from "@/components/LatestPosts";

export default function Home() {
  return (
    <>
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
