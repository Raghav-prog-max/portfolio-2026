import { SnapScroller } from "@/components/ui/SnapScroller";
import { VideoIntro } from "@/components/sections/VideoIntro";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { CredentialsSection } from "@/components/sections/CredentialsSection";
import { ContactSection } from "@/components/sections/ContactSection";

/**
 * Server component. Only the shell and the three interactive sections are
 * client code — Skills, Services, Experience, Credentials and Contact render
 * on the server and ship no component JS of their own.
 */
export default function Home() {
  return (
    <SnapScroller>
      <VideoIntro />
      <HeroSection />
      <AboutSection />
      <ProjectsSection />
      <SkillsSection />
      <ServicesSection />
      <ExperienceSection />
      <CredentialsSection />
      <ContactSection />
    </SnapScroller>
  );
}
