import { describe, expect, it } from 'vitest';
import { getAlternateUrls, getDict, getLocalizedPath, SUPPORTED_LANGS } from '../../src/lib/i18n';
import { buildAutoRepairSchema, buildBreadcrumbSchema, buildServiceSchema } from '../../src/lib/schema';
import { getBuildData } from '../../src/lib/crm-build';
import type { PriceItem } from '../../src/lib/types';

describe('i18n dictionaries and URL helpers', () => {
  it('loads ru, ka, en dictionaries without mojibake', () => {
    const ru = getDict('ru');
    const ka = getDict('ka');
    const en = getDict('en');

    expect(ru.hero.title).toMatch(/[А-Яа-яЁё]/);
    expect(ka.hero.title).toMatch(/[\u10A0-\u10FF]/);
    expect(en.hero.title).toMatch(/[A-Za-z]/);

    for (const lang of SUPPORTED_LANGS) {
      const serialized = JSON.stringify(getDict(lang));
      expect(serialized).not.toContain('\uFFFD');
      expect(serialized).not.toContain('Р§Р');
      expect(serialized).not.toContain('РџР');
      expect(serialized).not.toMatch(/рубл|₽|\bRUB\b/i);
      expect(serialized).not.toMatch(/\bCRM\b|ЦРМ|\.ics|Экосистема|Ecosystem|ეკოსისტემა|\(Demo\)|\bB2B\b/i);
    }
  });

  it('builds localized paths and hreflang alternates cleanly', () => {
    expect(getLocalizedPath('ru')).toBe('/ru/');
    expect(getLocalizedPath('ka', 'prices')).toBe('/ka/prices/');
    expect(getLocalizedPath('en', '/services/')).toBe('/en/services/');

    const alts = getAlternateUrls('brands');
    expect(alts).toHaveLength(4);
    expect(alts.find((a) => a.lang === 'x-default')?.href).toBe('https://sto-batumi.ge/ru/brands/');
    expect(alts.find((a) => a.lang === 'ka')?.href).toBe('https://sto-batumi.ge/ka/brands/');
  });
});

describe('JSON-LD schema builders', () => {
  it('builds AutoRepair and BreadcrumbList schemas', async () => {
    process.env.CRM_MOCK = 'true';
    const { settings } = await getBuildData();
    const autoRepair = buildAutoRepairSchema(settings, 'ru');

    expect(autoRepair['@type']).toBe('AutoRepair');
    expect(autoRepair['@id']).toBe('https://sto-batumi.ge/#autorepair');
    expect(autoRepair.url).toBe('https://sto-batumi.ge/ru/');
    expect(autoRepair.telephone).toBe(settings.phone);
    expect(autoRepair.aggregateRating).toMatchObject({
      '@type': 'AggregateRating',
      bestRating: '5',
      worstRating: '1',
    });

    const breadcrumbs = buildBreadcrumbSchema([
      { name: 'Home', url: 'https://sto-batumi.ge/ru/' },
      { name: 'Prices', url: 'https://sto-batumi.ge/ru/prices/' },
    ]);
    expect(breadcrumbs['@type']).toBe('BreadcrumbList');
    expect((breadcrumbs.itemListElement as unknown[]).length).toBe(2);
  });

  it('builds Service schema with hasOfferCatalog and PriceSpecification without e-commerce offers', async () => {
    process.env.CRM_MOCK = 'true';
    const { settings } = await getBuildData();

    const samplePrices: PriceItem[] = [
      {
        id: 'fixed_item',
        category: 'diagnostics',
        name: { ru: 'Фикс', ka: 'ფიქს', en: 'Fixed' },
        priceMin: 120,
        priceMax: 120,
        priceType: 'fixed',
        durationMinutes: 60,
        isPopular: true,
        inCalculator: true,
      },
      {
        id: 'from_item',
        category: 'diagnostics',
        name: { ru: 'От', ka: 'დან', en: 'From' },
        priceMin: 30,
        priceMax: 30,
        priceType: 'from',
        durationMinutes: 30,
        isPopular: true,
        inCalculator: true,
      },
      {
        id: 'range_item',
        category: 'diagnostics',
        name: { ru: 'Диапазон', ka: 'დიაპაზონი', en: 'Range' },
        priceMin: 30,
        priceMax: 60,
        priceType: 'range',
        durationMinutes: 45,
        isPopular: false,
        inCalculator: true,
      },
      {
        id: 'hourly_item',
        category: 'diagnostics',
        name: { ru: 'Почасовая', ka: 'საათობრივი', en: 'Hourly' },
        priceMin: 50,
        priceMax: 50,
        priceType: 'per_hour',
        durationMinutes: 60,
        isPopular: false,
        inCalculator: false,
      },
      {
        id: 'negotiable_item',
        category: 'diagnostics',
        name: { ru: 'Договорная', ka: 'შეთანხმებით', en: 'Negotiable' },
        priceMin: 100,
        priceMax: 200,
        priceType: 'negotiable',
        durationMinutes: 60,
        isPopular: false,
        inCalculator: false,
      },
      {
        id: 'zero_item',
        category: 'diagnostics',
        name: { ru: 'Ноль', ka: 'ნული', en: 'Zero' },
        priceMin: 0,
        priceMax: 0,
        priceType: 'fixed',
        durationMinutes: 30,
        isPopular: false,
        inCalculator: false,
      },
    ];

    const serviceEn = buildServiceSchema({
      name: 'Diagnostics in Batumi',
      description: 'Full diagnostics',
      url: 'https://sto-batumi.ge/en/services/diagnostics/',
      prices: samplePrices,
      settings,
      lang: 'en',
    });

    expect(serviceEn['@type']).toBe('Service');
    expect(serviceEn.offers).toBeUndefined();
    expect(JSON.stringify(serviceEn)).not.toContain('InStock');
    expect(serviceEn.provider).toMatchObject({
      '@type': 'AutoRepair',
      '@id': 'https://sto-batumi.ge/#autorepair',
      url: 'https://sto-batumi.ge/en/',
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'GE',
      },
    });

    const catalog = serviceEn.hasOfferCatalog as {
      '@type': string;
      name: string;
      itemListElement: Array<{
        '@type': string;
        itemOffered: { '@type': string; name: string };
        priceSpecification: Record<string, unknown>;
      }>;
    };
    expect(catalog['@type']).toBe('OfferCatalog');
    expect(catalog.name).toBe('Diagnostics in Batumi');
    expect(catalog.itemListElement).toEqual([
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Fixed' },
        priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'GEL', price: '120' },
      },
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'From' },
        priceSpecification: { '@type': 'PriceSpecification', priceCurrency: 'GEL', minPrice: '30' },
      },
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Range' },
        priceSpecification: {
          '@type': 'PriceSpecification',
          priceCurrency: 'GEL',
          minPrice: '30',
          maxPrice: '60',
        },
      },
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Hourly' },
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          priceCurrency: 'GEL',
          price: '50',
          unitCode: 'HUR',
        },
      },
    ]);

    const serviceKa = buildServiceSchema({
      name: 'დიაგნოსტიკა',
      description: 'სრული დიაგნოსტიკა',
      url: 'https://sto-batumi.ge/ka/services/diagnostics/',
      prices: [samplePrices[0]],
      settings,
      lang: 'ka',
    });
    expect(
      ((serviceKa.hasOfferCatalog as { itemListElement: Array<{ itemOffered: { name: string } }> })
        .itemListElement)[0].itemOffered.name
    ).toBe('ფიქს');

    const serviceEmpty = buildServiceSchema({
      name: 'Custom Repair',
      description: 'Custom quote',
      url: 'https://sto-batumi.ge/ru/services/custom/',
      prices: samplePrices.slice(4),
      settings,
      lang: 'ru',
    });
    expect(serviceEmpty.offers).toBeUndefined();
    expect(serviceEmpty.hasOfferCatalog).toBeUndefined();
  });
});
