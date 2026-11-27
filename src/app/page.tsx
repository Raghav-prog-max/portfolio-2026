import { PageScroller } from "@/components/ui/PageScroller";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { CredentialsSection } from "@/components/sections/CredentialsSection";
import { ContactSection } from "@/components/sections/ContactSection";

/**
 * Server component. Only the shell and the genuinely interactive pieces are
 * client code — the sections themselves render on the server.
 */
export default function Home() {
  return (
    <PageScroller>
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <SkillsSection />
      <ExperienceSection />
      <CredentialsSection />
      {/* The commercial offer comes after all the engineering proof, so a
          recruiter reading top-down never has to scroll past a price list. */}
      <ServicesSection />
      <ContactSection />
    </PageScroller>
  );
}
