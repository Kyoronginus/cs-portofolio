// app/page.tsx
import HeroSection from '@/components/sections/HeroSection';
import AboutSection from '@/components/sections/AboutSection';
import ProjectsSection from '@/components/sections/Project/ProjectSection';
import Certification from '@/components/sections/Certification/CertificationSection';
import ContactSection from '@/components/sections/ContactSection';
import { getCertifications, getProjects } from '@/lib/portfolioData';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [projects, certifications] = await Promise.all([
    getProjects(),
    getCertifications(),
  ]);

  return (
    <main>
      <HeroSection />
      <AboutSection />
      <ProjectsSection projects={projects} />
      <Certification certifications={certifications} />
      <ContactSection />
    </main>
  );
}
