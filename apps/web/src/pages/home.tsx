import { ConsultationHelp } from '@/components/home/consultation-help';
import { HeroSection } from '@/components/home/hero-section';
import { ProcessSection } from '@/components/home/process-section';
import { CategoriesSection } from '@/components/home/categories-section';

export default function Home() {
  return (
    <div className="flex flex-col">
        <HeroSection />
        <CategoriesSection />
        <ProcessSection />
        <ConsultationHelp />
    </div>
  );
}
