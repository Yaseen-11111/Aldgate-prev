const pages: Record<string, [string, string]> = {
  '/': ['Made-to-measure blinds and shutters | Pure Shade Blinds', 'Made-to-measure blinds and shutters with a free home consultation, measuring and fitting from Pure Shade Blinds.'],
  '/catalog': ['Blinds & Shutters Collection | Pure Shade Blinds', 'Explore roller, Venetian and Roman blinds, plus plantation shutters. Build a shortlist for your home consultation.'],
  '/gallery': ['Our Work | Pure Shade Blinds', 'Explore blinds and shutters from Pure Shade Blinds.'],
  '/about': ['Measuring & Fitting Process | Pure Shade Blinds', 'Discover how home consultation, measuring, manufacture and fitting work.'],
  '/checkout': ['Request a Consultation | Pure Shade Blinds', 'Choose a preferred appointment and request a free home consultation.'],
  '/quote': ['Your Consultation Shortlist | Pure Shade Blinds', 'Review your chosen blinds and shutters before requesting a home consultation.'],
  '/terms': ['Website & Consultation Terms | Pure Shade Blinds', 'Read our website and consultation request terms.'],
  '/privacy': ['Privacy Notice | Pure Shade Blinds', 'How Pure Shade Blinds uses consultation details and how to contact us about privacy.'],
  '/admin': ['Admin | Pure Shade Blinds', 'Private administration portal.'],
};
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function pageMetadata(path: string, product?: { name: string; description: string } | null) {
  if (/^\/catalog\/\d+$/.test(path)) return product ? { title: `${product.name} | Pure Shade Blinds`, description: product.description.slice(0, 180), found: true } : { title: 'Product not found | Pure Shade Blinds', description: 'This product is unavailable.', found: false };
  const page = pages[path];
  return { title: page?.[0] ?? 'Page not found | Pure Shade Blinds', description: page?.[1] ?? 'The requested page could not be found.', found: !!page };
}
export function renderMetadata(html: string, path: string, metadata: ReturnType<typeof pageMetadata>) {
  const title = escape(metadata.title), description = escape(metadata.description);
  const canonical = escape(`https://pureshadeblinds.co.uk${path}`);
  const privatePage = ['/admin', '/quote', '/checkout'].includes(path) || !metadata.found;
  return html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_match, prefix) => `${prefix}${description}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_match, prefix) => `${prefix}${title}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_match, prefix) => `${prefix}${description}`)
    .replace(/(<meta name="twitter:title" content=")[^"]*/, (_match, prefix) => `${prefix}${title}`)
    .replace(/(<meta name="twitter:description" content=")[^"]*/, (_match, prefix) => `${prefix}${description}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, (_match, prefix) => `${prefix}${canonical}`)
    .replace(/(<meta name="robots" content=")[^"]*/, `$1${privatePage ? 'noindex, nofollow' : 'index, follow'}`)
    .replace('</head>', '<meta property="og:image" content="https://pureshadeblinds.co.uk/products/roller-blinds.jpg" /><meta name="twitter:image" content="https://pureshadeblinds.co.uk/products/roller-blinds.jpg" /></head>');
}
