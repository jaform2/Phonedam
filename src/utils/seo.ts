import type { Phone } from '../types/phone';

export const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const phonePath = (phone: Pick<Phone, 'slug' | 'id'>) =>
  `/phone/${phone.slug || phone.id}-price-in-bangladesh`;

export const brandPath = (brand: string) => `/brand/${slugify(brand)}-mobile-price-in-bangladesh`;

export const routePath = (route: string) =>
  ({ home: '/', phones: '/phones', compare: '/compare', reviews: '/reviews', news: '/news', guides: '/guides', admin: '/admin' } as Record<string, string>)[route] ?? '/';

function setMeta(selector: string, attr: string, value: string) {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) {
    el = document.createElement(selector.startsWith('link') ? 'link' : 'meta');
    document.head.appendChild(el);
  }
  if (selector.includes('canonical')) el.setAttribute('rel', 'canonical');
  const name = selector.match(/\[(?:name|property)="([^"]+)"/)?.[1];
  if (name) el.setAttribute(selector.includes('property=') ? 'property' : 'name', name);
  el.setAttribute(attr, value);
}

const basePath = () => import.meta.env.BASE_URL.replace(/\/$/, '');
export function applySeo(opts: { title: string; description: string; path: string; image?: string; jsonLd?: unknown }) {
  if (typeof document === 'undefined') return;
  const url = `${window.location.origin}${basePath()}${opts.path === '/' ? '/' : opts.path}`;
  document.title = opts.title;
  setMeta('meta[name="description"]', 'content', opts.description);
  setMeta('link[rel="canonical"]', 'href', url);
  setMeta('meta[property="og:title"]', 'content', opts.title);
  setMeta('meta[property="og:description"]', 'content', opts.description);
  setMeta('meta[property="og:url"]', 'content', url);
  setMeta('meta[property="og:image"]', 'content', opts.image ? new URL(opts.image.startsWith('/') ? `${basePath()}${opts.image}` : opts.image, window.location.origin).href : `${window.location.origin}${basePath()}/og-image.png`);
  setMeta('meta[name="twitter:title"]', 'content', opts.title);
  setMeta('meta[name="twitter:description"]', 'content', opts.description);
  let script = document.getElementById('phonedam-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'phonedam-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(opts.jsonLd ?? {
    '@context': 'https://schema.org', '@type': 'WebSite', name: 'PhoneDam BD', url: `${window.location.origin}${basePath()}/`,
    potentialAction: { '@type': 'SearchAction', target: `${window.location.origin}${basePath()}/phones?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
  });
}

export function phoneJsonLd(phone: Phone) {
  const price = phone.basePriceBDT ?? phone.variants?.[0]?.official?.currentPriceBDT ?? phone.variants?.[0]?.unofficial?.currentPriceBDT;
  return {
    '@context': 'https://schema.org', '@type': 'Product',
    name: `${phone.brand} ${phone.model}`,
    image: phone.image ? [new URL(phone.image.startsWith('/') ? `${basePath()}${phone.image}` : phone.image, window.location.origin).href] : undefined,
    brand: { '@type': 'Brand', name: phone.brand },
    description: phone.verdict?.en,
    aggregateRating: phone.ratings?.reviewCount ? { '@type': 'AggregateRating', ratingValue: phone.ratings.overall, reviewCount: phone.ratings.reviewCount } : undefined,
    offers: price ? { '@type': 'Offer', priceCurrency: 'BDT', price, availability: 'https://schema.org/InStock', url: `${window.location.origin}${basePath()}${phonePath(phone)}` } : undefined,
  };
}
