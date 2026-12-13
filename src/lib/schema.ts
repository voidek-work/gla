import type { Lang, PriceItem, SiteSettings } from './types';

export function buildAutoRepairSchema(settings: SiteSettings, lang: Lang): Record<string, unknown> {
  const descriptions: Record<Lang, string> = {
    ru: 'Мультибрендовый автосервис Georgia Like Auto в Батуми: диагностика, ходовая, двигатель, тормоза, электрика, подбор запчастей по VIN, гарантия до 6 месяцев.',
    ka: 'მულტიბრენდული ავტოსერვისი Georgia Like Auto ბათუმში: დიაგნოსტიკა, სავალი ნაწილი, ძრავა, მუხრუჭები, ელექტრიკა, ნაწილები VIN-ით.',
    en: 'Multibrand auto repair shop Georgia Like Auto in Batumi: diagnostics, suspension, engine, brakes, auto electrician, VIN parts sourcing, up to 6-month warranty.',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: 'Georgia Like Auto',
    url: 'https://sto-batumi.ge/' + lang + '/',
    image: 'https://sto-batumi.ge/img/logo.png',
    telephone: settings.phone,
    description: descriptions[lang],
    priceRange: '₾₾',
    currenciesAccepted: 'GEL',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '112 Nevrestan Shashikashvili',
      addressLocality: 'Batumi',
      addressRegion: 'Adjara',
      addressCountry: 'GE',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 41.6256318,
      longitude: 41.6104269,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: settings.workingHours.open,
        closes: settings.workingHours.close,
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue:
        settings.reputation && settings.reputation.combinedRating > 0
          ? String(settings.reputation.combinedRating)
          : '4.9',
      reviewCount:
        settings.reputation && settings.reputation.combinedReviews > 0
          ? String(settings.reputation.combinedReviews)
          : '120',
    },
    sameAs: [
      'https://www.instagram.com/sto_batumi/',
      'https://t.me/georgia_like_auto_batumi',
      'https://www.facebook.com/sto.batumi',
    ],
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; url: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildServiceSchema({
  name,
  description,
  url,
  prices,
  settings,
}: {
  name: string;
  description: string;
  url: string;
  prices: PriceItem[];
  settings: SiteSettings;
}): Record<string, unknown> {
  const validPrices = prices.filter((p) => p.priceMin > 0);
  const lowPrice = validPrices.length > 0 ? Math.min(...validPrices.map((p) => p.priceMin)) : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url,
    serviceType: name,
    areaServed: {
      '@type': 'City',
      name: 'Batumi',
    },
    provider: {
      '@type': 'AutoRepair',
      name: 'Georgia Like Auto',
      telephone: settings.phone,
      address: settings.address,
    },
    ...(lowPrice
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'GEL',
            price: String(lowPrice),
            availability: 'https://schema.org/InStock',
          },
        }
      : {}),
  };
}

export function buildFaqSchema(faq: Array<{ q: string; a: string }>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}
