import { Link } from 'wouter';
import { useSiteSettings } from '@/hooks/use-site-settings';
import { EditableText, InlineEditButton } from '@/components/inline-editor';

const heroImage = '/products/roller-blinds.jpg';

/** Full-bleed homepage hero with the two primary calls to action. */
export function HeroSection() {
  const { data: settings } = useSiteSettings();
  return (
    <section className="relative min-h-[90vh] flex flex-col justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Premium Pure Shade Blinds"
          className="w-full h-full object-cover object-center opacity-40 mix-blend-multiply"
          width={1024}
          height={1024}
          loading="eager"
          fetchPriority="high"
          decoding="async"
        />
        <div
            className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />
      </div>

      <div
          className="container mx-auto px-4 md:px-6 relative z-10 pt-20">
        <div
            className="max-w-3xl">
          <h1
              className="text-5xl md:text-7xl lg:text-8xl font-serif mb-6 leading-[1.1] animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <EditableText field="heroTitle" label="homepage heading" value={settings.heroTitle} />
          </h1>
          <p
              className="text-lg md:text-xl font-light text-foreground/80 mb-10 max-w-xl leading-relaxed animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150">
            <EditableText field="heroDescription" label="homepage introduction" value={settings.heroDescription} multiline />
          </p>
          <div className="flex flex-col sm:flex-row gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
            <div className="inline-flex items-center"><Link
                href="/catalog"
                className="inline-flex items-center justify-center h-14 px-8
                bg-primary text-primary-foreground hover:bg-primary/90 transition-colors tracking-wide font-medium">
              {settings.heroPrimaryLabel}
            </Link><InlineEditButton field="heroPrimaryLabel" label="collection button" value={settings.heroPrimaryLabel} /></div>
            <div className="inline-flex items-center"><Link
                href="/checkout"
                id="hero-booking-cta"
                className="inline-flex items-center justify-center h-14 px-8
                bg-[#B46A3C] hover:bg-[#B87A3E] text-white border border-[#B46A3C] transition-colors tracking-wide font-medium"
            >
              {settings.heroBookingLabel}
            </Link><InlineEditButton field="heroBookingLabel" label="booking button" value={settings.heroBookingLabel} /></div>
          </div>
          <details className="mt-5 max-w-xl text-sm text-foreground/80">
            <summary className="cursor-pointer py-2 font-medium">View consultation coverage and postcodes</summary>
            <p className="mt-2 leading-relaxed">
            <EditableText field="serviceArea" label="service area" value={settings.serviceArea} />
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}
