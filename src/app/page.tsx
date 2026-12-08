import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { GallerySection } from '@/components/landing/GallerySection';
import { LocationAndRulesSection } from '@/components/landing/LocationAndRulesSection';
import { FooterWithFloatingSocial } from '@/components/landing/FooterWithFloatingSocial';
import { getGalleryItems } from '@/actions/gallery';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const galleryItems = await getGalleryItems();

  return (
    <div className="nt-mobile-compact flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <ServicesSection />
        <GallerySection items={galleryItems} />
        <LocationAndRulesSection />
      </main>
      <FooterWithFloatingSocial />
    </div>
  );
}