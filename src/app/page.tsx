import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { GallerySection } from '@/components/landing/GallerySection';
import { LocationAndRulesSection } from '@/components/landing/LocationAndRulesSection';
import { getGalleryItems } from '@/actions/gallery';
import { NOVATEC_INFO } from '@/lib/utils';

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
      <footer className="py-5 text-center text-xs nt-muted sm:py-8 sm:text-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="font-semibold nt-title">{NOVATEC_INFO.name}</p>
          <p className="mt-0.5 sm:mt-1">{NOVATEC_INFO.address}</p>
        </div>
      </footer>
    </div>
  );
}