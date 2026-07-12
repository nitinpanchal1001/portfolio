import { Hero } from "@/components/hero/hero";
import { Header } from "@/components/layout/header";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";

/**
 * Single long-scroll page — deliberate: the chat's citation engine (Phase 3)
 * can scroll to any `data-cite-id` anchor without a route change.
 */
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Projects />
        <Experience />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
