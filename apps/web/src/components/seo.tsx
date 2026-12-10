import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useSiteSettings } from '@/hooks/use-site-settings';

const siteUrl = 'https://pureshadeblinds.co.uk';

const pageMetadata: Array<{ matches: (path: string) => boolean; title: string; description: string }> = [
  { matches: (path) => path === '/', title: 'Pure Shade Blinds | Made-to-measure blinds and shutters', description: 'Made-to-measure blinds and shutters with a free home consultation from Pure Shade Blinds.' },
  { matches: (path) => path === '/catalog' || path.startsWith('/catalog/'), title: 'Blinds & Shutters Collection | Pure Shade Blinds', description: 'Explore made-to-measure roller, venetian and roman blinds, plus plantation shutters.' },
  { matches: (path) => path === '/gallery', title: 'Our Work Gallery | Pure Shade Blinds', description: 'See recent made-to-measure blinds and shutters completed by Pure Shade Blinds.' },
  { matches: (path) => path === '/about', title: 'Our Process | Pure Shade Blinds', description: 'From home consultation to professional fitting, discover the Pure Shade Blinds process.' },
  { matches: (path) => path === '/quote' || path === '/checkout', title: 'Book a Free Consultation | Pure Shade Blinds', description: 'Book a free home consultation for made-to-measure blinds and shutters.' },
  { matches: (path) => path === '/terms' || path === '/privacy', title: 'Terms of Use & Privacy | Pure Shade Blinds', description: 'Website terms of use and privacy information for Pure Shade Blinds.' },
];

export function Seo() {
  const [path] = useLocation();
  const { data: settings } = useSiteSettings();
  const metadata = pageMetadata.find((page) => page.matches(path)) ?? pageMetadata[0];
  const canonical = `${siteUrl}${path === '/' ? '/' : path}`;

  useEffect(() => {
    document.title = metadata.title;
    document.querySelector('meta[name="robots"]')?.setAttribute('content', (['/admin', '/quote', '/checkout'].includes(path) || !pageMetadata.some(page => page.matches(path))) ? 'noindex, nofollow' : 'index, follow');
    for (const key of ['og:title', 'twitter:title']) document.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.setAttribute('content', metadata.title);
    for (const key of ['og:description', 'twitter:description']) document.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.setAttribute('content', metadata.description);
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute('content', metadata.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical);
  }, [canonical, metadata]);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: 'Pure Shade Blinds',
    url: siteUrl,
    description: 'Made-to-measure blinds and shutters with home consultations.',
    areaServed: settings.serviceArea,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />;
}
