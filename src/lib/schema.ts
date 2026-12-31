import type { Lang, PriceItem, SiteSettings, SiteVacancy } from './types';

const AUTO_REPAIR_ID = 'https://sto-batumi.ge/#autorepair';

const AUTO_REPAIR_ADDRESS = {
  '@type': 'PostalAddress',
  streetAddress: '112 Nevrestan Shashikashvili',
  addressLocality: 'Batumi',
  addressRegion: 'Adjara',
  addressCountry: 'GE',
};

const DAY_INDEX_TO_SCHEMA: Record<number, string> = {
  0: 'Sunday',
  1: 'Monday',
  2: 'Tuesday',
  3: 'Wednesday',
  4: 'Thursday',
  5: 'Friday',
  6: 'Saturday',
  7: 'Sunday',
};

function mapWorkingDays(days?: number[]): string[] {
  const mapped: string[] = [];
  if (Array.isArray(days)) {
    for (const day of days) {
      const name = DAY_INDEX_TO_SCHEMA[day];
      if (name && !mapped.includes(name)) mapped.push(name);
    }
  }
  return mapped.length > 0 ? mapped : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
}

function buildPriceSpecification(item: PriceItem): Record<string, unknown> {
  if (item.priceType === 'fixed') {
    return {
      '@type': 'PriceSpecification',
      priceCurrency: 'GEL',
      price: String(item.priceMin),
    };
  }
  if (item.priceType === 'per_hour') {
    return {
      '@type': 'UnitPriceSpecification',
      priceCurrency: 'GEL',
      price: String(item.priceMin),
      unitCode: 'HUR',
    };
  }
  if (item.priceType === 'range' && item.priceMax > item.priceMin) {
    return {
      '@type': 'PriceSpecification',
      priceCurrency: 'GEL',
      minPrice: String(item.priceMin),
      maxPrice: String(item.priceMax),
    };
  }
  return {
    '@type': 'PriceSpecification',
    priceCurrency: 'GEL',
    minPrice: String(item.priceMin),
  };
}

export function buildAutoRepairSchema(settings: SiteSettings, lang: Lang): Record<string, unknown> {
  const descriptions: Record<Lang, string> = {
    ru: 'Мультибрендовый автосервис Georgia Like Auto в Батуми: диагностика, ходовая, двигатель, тормоза, электрика, подбор запчастей по VIN, гарантия до 6 месяцев.',
    ka: 'მულტიბრენდული ავტოსერვისი Georgia Like Auto ბათუმში: დიაგნოსტიკა, სავალი ნაწილი, ძრავა, მუხრუჭები, ელექტრიკა, ნაწილები VIN-ით.',
    en: 'Multibrand auto repair shop Georgia Like Auto in Batumi: diagnostics, suspension, engine, brakes, auto electrician, VIN parts sourcing, up to 6-month warranty.',
  };

  const mapsUrl = settings.mapsUrl || 'https://maps.app.goo.gl/8kb6Kq7EQt6SVVVCA';
  const sameAs = Array.from(
    new Set(
      [
        'https://www.instagram.com/sto_batumi/',
        'https://t.me/sto_batumi',
        'https://www.facebook.com/sto.batumi',
        settings.reputation?.google?.reviewUrl || mapsUrl,
        settings.reputation?.yandex?.reviewUrl || '',
      ].filter(Boolean)
    )
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    '@id': AUTO_REPAIR_ID,
    name: 'Georgia Like Auto',
    url: 'https://sto-batumi.ge/' + lang + '/',
    logo: 'https://sto-batumi.ge/img/logo.png',
    image: [
      'https://sto-batumi.ge/img/posters/service-exterior.jpg',
      'https://sto-batumi.ge/img/posters/diagnostics-poster.jpg',
      'https://sto-batumi.ge/img/logo.png',
    ],
    telephone: settings.phone,
    description: descriptions[lang],
    priceRange: '₾₾',
    currenciesAccepted: 'GEL',
    paymentAccepted: 'Cash, Credit Card, Bank Transfer',
    knowsLanguage: ['ru', 'ka', 'en'],
    hasMap: mapsUrl,
    areaServed: [
      { '@type': 'City', name: 'Batumi' },
      { '@type': 'AdministrativeArea', name: 'Adjara' },
    ],
    address: AUTO_REPAIR_ADDRESS,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 41.6256318,
      longitude: 41.6104269,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: mapWorkingDays(settings.workingHours.days),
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
      bestRating: '5',
      worstRating: '1',
    },
    sameAs,
  };
}

export function buildWebSiteSchema(lang: Lang): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://sto-batumi.ge/#website',
    name: 'Georgia Like Auto',
    alternateName: 'STO Batumi',
    url: 'https://sto-batumi.ge/' + lang + '/',
    inLanguage: lang,
    publisher: {
      '@id': AUTO_REPAIR_ID,
    },
  };
}

function formatDateIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function buildJobPostingSchema(
  vacancy: SiteVacancy,
  _settings: SiteSettings,
  url: string
): Record<string, unknown> {
  const parsedDate = vacancy.updatedAt ? new Date(vacancy.updatedAt) : null;
  const postedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : new Date('2026-01-01T00:00:00.000Z');
  const datePosted = formatDateIso(postedDate);

  const validThroughDate = new Date(postedDate.getTime());
  validThroughDate.setUTCDate(validThroughDate.getUTCDate() + 90);
  const validThrough = formatDateIso(validThroughDate);

  const descriptionParts: string[] = [];
  if (vacancy.summary && vacancy.summary.trim()) {
    descriptionParts.push(vacancy.summary.trim());
  }
  if (Array.isArray(vacancy.blocks)) {
    for (const block of vacancy.blocks) {
      if ((block.type === 'heading' || block.type === 'paragraph') && block.text?.trim()) {
        descriptionParts.push(block.text.trim());
      } else if (block.type === 'list' && Array.isArray(block.items) && block.items.length > 0) {
        descriptionParts.push(block.items.map((item) => `- ${item.trim()}`).join('\n'));
      }
    }
  }
  const description = descriptionParts.length > 0 ? descriptionParts.join('\n\n') : vacancy.title;

  let baseSalary: Record<string, unknown> | undefined;
  const salaryMatch = vacancy.salary?.trim().match(/^(\d[\d\s]*)\s*(GEL|₾)/i);
  if (salaryMatch) {
    const minValue = Number(salaryMatch[1].replace(/\s+/g, ''));
    if (Number.isFinite(minValue) && minValue > 0) {
      baseSalary = {
        '@type': 'MonetaryAmount',
        currency: 'GEL',
        value: {
          '@type': 'QuantitativeValue',
          minValue,
          unitText: 'MONTH',
        },
      };
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: vacancy.title,
    description,
    datePosted,
    validThrough,
    employmentType: 'FULL_TIME',
    url,
    hiringOrganization: {
      '@type': 'Organization',
      '@id': AUTO_REPAIR_ID,
      name: 'Georgia Like Auto',
      sameAs: 'https://sto-batumi.ge',
      logo: 'https://sto-batumi.ge/img/logo.png',
    },
    jobLocation: {
      '@type': 'Place',
      address: AUTO_REPAIR_ADDRESS,
    },
    ...(baseSalary ? { baseSalary } : {}),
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
  lang = 'ru',
}: {
  name: string;
  description: string;
  url: string;
  prices: PriceItem[];
  settings: SiteSettings;
  lang?: Lang;
}): Record<string, unknown> {
  const validPrices = prices.filter((p) => p.priceMin > 0 && p.priceType !== 'negotiable');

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
      '@id': AUTO_REPAIR_ID,
      name: 'Georgia Like Auto',
      url: 'https://sto-batumi.ge/' + lang + '/',
      telephone: settings.phone,
      address: AUTO_REPAIR_ADDRESS,
    },
    ...(validPrices.length > 0
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name,
            itemListElement: validPrices.map((item) => ({
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: item.name[lang],
              },
              priceSpecification: buildPriceSpecification(item),
            })),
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
