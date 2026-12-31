import { describe, expect, it } from 'vitest';
import { getAlternateUrls, getDict, getLocalizedPath, SUPPORTED_LANGS } from '../../src/lib/i18n';
import {
  buildAutoRepairSchema,
  buildBreadcrumbSchema,
  buildJobPostingSchema,
  buildServiceSchema,
  buildWebSiteSchema,
} from '../../src/lib/schema';
import {
  buildBrandSeoDescription,
  buildBrandSeoTitle,
  buildPriceAwareDescription,
  buildPriceAwareTitle,
  resolveOrderedPrices,
} from '../../src/lib/seo';
import { getBuildData } from '../../src/lib/crm-build';
import type { PriceItem, SiteVacancy } from '../../src/lib/types';

describe('i18n dictionaries and URL helpers', () => {
  it('loads ru, ka, en dictionaries without mojibake', () => {
    const ru = getDict('ru');
    const ka = getDict('ka');
    const en = getDict('en');

    expect(ru.hero.title).toMatch(/[А-Яа-яЁё]/);
    expect(ka.hero.title).toMatch(/[\u10A0-\u10FF]/);
    expect(en.hero.title).toMatch(/[A-Za-z]/);

    for (const lang of SUPPORTED_LANGS) {
      const dict = getDict(lang);
      const serialized = JSON.stringify(dict);
      expect(serialized).not.toContain('\uFFFD');
      expect(serialized).not.toContain('Р§Р');
      expect(serialized).not.toContain('РџР');
      expect(serialized).not.toMatch(/рубл|₽|\bRUB\b/i);
      expect(serialized).not.toMatch(/\bCRM\b|ЦРМ|\.ics|Экосистема|Ecosystem|ეკოსისტემა|\(Demo\)|\bB2B\b/i);

      expect(dict.footer.cvJointLink).toBeTruthy();
      expect(dict.footer.timingChainLink).toBeTruthy();
      expect(dict.footer.brakesLink).toBeTruthy();
      expect(dict.footer.heaterCoreLink).toBeTruthy();
      if (lang !== 'ru') {
        expect(JSON.stringify(dict.footer)).not.toMatch(/[А-Яа-яЁё]/);
      }
      if (lang === 'ka') {
        expect(JSON.stringify(dict.seo)).not.toMatch(/[А-Яа-яЁё]/);
      }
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
    expect(autoRepair.logo).toBe('https://sto-batumi.ge/img/logo.png');
    expect(autoRepair.hasMap).toBe(settings.mapsUrl);
    expect(autoRepair.image).toEqual([
      'https://sto-batumi.ge/img/posters/og-cover.jpg',
      'https://sto-batumi.ge/img/posters/diagnostics-poster.webp',
      'https://sto-batumi.ge/img/logo.png',
    ]);
    expect(autoRepair.areaServed).toEqual([
      { '@type': 'City', name: 'Batumi' },
      { '@type': 'AdministrativeArea', name: 'Adjara' },
    ]);
    expect(autoRepair.knowsLanguage).toEqual(['ru', 'ka', 'en']);
    expect(autoRepair.paymentAccepted).toBe('Cash, Credit Card, Bank Transfer');
    expect(autoRepair.aggregateRating).toMatchObject({
      '@type': 'AggregateRating',
      bestRating: '5',
      worstRating: '1',
    });
    expect(autoRepair.sameAs).toContain(settings.mapsUrl);

    const customSettings = {
      ...settings,
      workingHours: { ...settings.workingHours, days: [1, 2, 3, 4, 5, 6] },
      reputation: {
        ...(settings.reputation || {
          combinedRating: 4.8,
          combinedReviews: 150,
          reviews: [],
          google: { rating: 4.7, totalReviews: 100, reviewUrl: 'https://maps.google.com/?cid=123' },
          yandex: { rating: 5.0, totalReviews: 50, reviewUrl: 'https://yandex.ru/maps/org/test/1/' },
        }),
        google: { rating: 4.7, totalReviews: 100, reviewUrl: 'https://maps.google.com/?cid=123' },
        yandex: { rating: 5.0, totalReviews: 50, reviewUrl: 'https://yandex.ru/maps/org/test/1/' },
      },
    };
    const customAutoRepair = buildAutoRepairSchema(customSettings, 'en');
    expect(
      (customAutoRepair.openingHoursSpecification as Array<{ dayOfWeek: string[] }>)[0].dayOfWeek
    ).toEqual(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);
    expect(customAutoRepair.sameAs).toContain('https://maps.google.com/?cid=123');
    expect(customAutoRepair.sameAs).toContain('https://yandex.ru/maps/org/test/1/');

    const webSite = buildWebSiteSchema('ka');
    expect(webSite).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': 'https://sto-batumi.ge/#website',
      name: 'Georgia Like Auto',
      alternateName: 'STO Batumi',
      url: 'https://sto-batumi.ge/ka/',
      inLanguage: 'ka',
      publisher: { '@id': 'https://sto-batumi.ge/#autorepair' },
    });

    const breadcrumbs = buildBreadcrumbSchema([
      { name: 'Home', url: 'https://sto-batumi.ge/ru/' },
      { name: 'Prices', url: 'https://sto-batumi.ge/ru/prices/' },
    ]);
    expect(breadcrumbs['@type']).toBe('BreadcrumbList');
    expect((breadcrumbs.itemListElement as unknown[]).length).toBe(2);
  });

  it('builds JobPosting schema with required datePosted, validThrough, logo, and optional baseSalary', async () => {
    process.env.CRM_MOCK = 'true';
    const { settings } = await getBuildData();

    const salariedVacancy: SiteVacancy = {
      id: 1,
      slug: 'parts-manager',
      title: 'Менеджер по подбору запчастей',
      department: 'Запчасти',
      salary: '1300 GEL + 8–10% от маржи',
      schedule: '10:00 – 19:00',
      location: 'Батуми',
      summary: 'Подбор запчастей по VIN.',
      blocks: [
        { type: 'heading', text: 'Задачи' },
        { type: 'list', items: ['Заказы у поставщиков', 'Учёт склада'] },
      ],
      updatedAt: '2026-12-01T10:00:00.000Z',
    };

    const jobWithSalary = buildJobPostingSchema(
      salariedVacancy,
      settings,
      'https://sto-batumi.ge/ru/careers/'
    );
    expect(jobWithSalary['@type']).toBe('JobPosting');
    expect(jobWithSalary.datePosted).toBe('2026-12-01');
    expect(jobWithSalary.validThrough).toBe('2027-03-01');
    expect(jobWithSalary.hiringOrganization).toMatchObject({
      '@type': 'Organization',
      '@id': 'https://sto-batumi.ge/#autorepair',
      logo: 'https://sto-batumi.ge/img/logo.png',
    });
    expect(jobWithSalary.jobLocation).toMatchObject({
      '@type': 'Place',
      address: {
        '@type': 'PostalAddress',
        addressCountry: 'GE',
      },
    });
    expect(jobWithSalary.baseSalary).toEqual({
      '@type': 'MonetaryAmount',
      currency: 'GEL',
      value: {
        '@type': 'QuantitativeValue',
        minValue: 1300,
        unitText: 'MONTH',
      },
    });
    expect(String(jobWithSalary.description)).toContain('Подбор запчастей по VIN.');
    expect(String(jobWithSalary.description)).toContain('- Заказы у поставщиков');

    const textSalaryJob = buildJobPostingSchema(
      { ...salariedVacancy, salary: 'Прозрачная выработка', updatedAt: 'invalid-date' },
      settings,
      'https://sto-batumi.ge/ru/careers/'
    );
    expect(textSalaryJob.baseSalary).toBeUndefined();
    expect(textSalaryJob.datePosted).toBe('2026-01-01');
    expect(textSalaryJob.validThrough).toBe('2026-04-01');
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

describe('SEO price ordering and snippet helpers', () => {
  const catalog: PriceItem[] = [
    {
      id: 'chassis_diagnostics',
      category: 'diagnostics',
      name: { ru: 'Диагностика ходовой', ka: 'სავალი ნაწილის დიაგნოსტიკა', en: 'Chassis Diagnostics' },
      priceMin: 30,
      priceMax: 30,
      priceType: 'fixed',
      durationMinutes: 30,
      isPopular: true,
      inCalculator: true,
    },
    {
      id: 'cv_joint',
      category: 'suspension',
      name: { ru: 'Замена ШРУСа', ka: 'ყუმბარის შეცვლა', en: 'CV Joint Replacement' },
      priceMin: 120,
      priceMax: 150,
      priceType: 'range',
      durationMinutes: 90,
      isPopular: false,
      inCalculator: false,
    },
    {
      id: 'negotiable_item',
      category: 'engine',
      name: { ru: 'Сложный ремонт', ka: 'რთული შეკეთება', en: 'Complex Repair' },
      priceMin: 100,
      priceMax: 200,
      priceType: 'negotiable',
      durationMinutes: 120,
      isPopular: false,
      inCalculator: false,
    },
  ];

  it('orders prices by crmPriceIds, deduplicates, and ignores unknown IDs', () => {
    const ordered = resolveOrderedPrices(catalog, [
      'cv_joint',
      'missing_id',
      'cv_joint',
      'chassis_diagnostics',
    ]);
    expect(ordered.map((p) => p.id)).toEqual(['cv_joint', 'chassis_diagnostics']);
  });

  it('injects localized prices into titles without duplicating existing prices', () => {
    const cvJoint = catalog[1];
    const negotiable = catalog[2];

    expect(
      buildPriceAwareTitle(
        'Замена ШРУСа (гранаты) и пыльника в Батуми — цена, сроки, запись | Georgia Like Auto',
        cvJoint,
        'ru'
      )
    ).toBe('Замена ШРУСа (гранаты) и пыльника в Батуми — 120 – 150 ₾ | Georgia Like Auto');

    expect(
      buildPriceAwareTitle(
        'ყუმბარის შეცვლა ბათუმში — ფასი და ჩაწერა | Georgia Like Auto',
        cvJoint,
        'ka'
      )
    ).toBe('ყუმბარის შეცვლა ბათუმში — 120 – 150 ₾ | Georgia Like Auto');

    expect(
      buildPriceAwareTitle(
        'CV Joint Replacement in Batumi — Prices & Booking | Georgia Like Auto',
        cvJoint,
        'en'
      )
    ).toBe('CV Joint Replacement in Batumi — 120 – 150 ₾ | Georgia Like Auto');

    expect(
      buildPriceAwareTitle('Ремонт подвески Audi в Батуми | Georgia Like Auto', cvJoint, 'ru')
    ).toBe('Ремонт подвески Audi в Батуми — 120 – 150 ₾ | Georgia Like Auto');

    expect(buildPriceAwareTitle('Диагностика двигателя BMW в Батуми', cvJoint, 'ru')).toBe(
      'Диагностика двигателя BMW в Батуми — 120 – 150 ₾ | Georgia Like Auto'
    );

    expect(
      buildPriceAwareTitle('Замена ГБЦ от 1200 ₾ | Georgia Like Auto', cvJoint, 'ru')
    ).toBe('Замена ГБЦ от 1200 ₾ | Georgia Like Auto');

    expect(
      buildPriceAwareTitle('Сложный ремонт в Батуми | Georgia Like Auto', negotiable, 'ru')
    ).toBe('Сложный ремонт в Батуми | Georgia Like Auto');
    expect(buildPriceAwareTitle('Сложный ремонт в Батуми', undefined, 'ru')).toBe(
      'Сложный ремонт в Батуми'
    );
  });

  it('inserts price after the first sentence without breaking decimals or existing prices', () => {
    const cvJoint = catalog[1];
    const negotiable = catalog[2];

    expect(
      buildPriceAwareDescription(
        'Замена ШРУСа в Батуми. Среднее время: 1.5 часа. Гарантия до 6 мес.',
        cvJoint,
        'ru'
      )
    ).toBe('Замена ШРУСа в Батуми. Цена: 120 – 150 ₾. Среднее время: 1.5 часа. Гарантия до 6 мес.');

    expect(
      buildPriceAwareDescription(
        'Время работы 1.5 часа, без лишней замены деталей',
        cvJoint,
        'ru'
      )
    ).toBe('Время работы 1.5 часа, без лишней замены деталей. Цена: 120 – 150 ₾.');

    expect(
      buildPriceAwareDescription('Уже указано 1200 ₾ за работу.', cvJoint, 'ru')
    ).toBe('Уже указано 1200 ₾ за работу.');

    expect(
      buildPriceAwareDescription('Договорная оценка на месте.', negotiable, 'ru')
    ).toBe('Договорная оценка на месте.');
  });

  it('optimizes brand page titles and descriptions with 0 ₾* diagnostic hook', () => {
    expect(
      buildBrandSeoTitle('Ремонт BMW в Батуми — цены, диагностика, запчасти | Georgia Like Auto', 'ru')
    ).toBe('Ремонт BMW в Батуми — диагностика 0 ₾* | Georgia Like Auto');

    expect(
      buildBrandSeoTitle('BMW შეკეთება და დიაგნოსტიკა ბათუმში — ფასები | Georgia Like Auto', 'ka')
    ).toBe('BMW შეკეთება და დიაგნოსტიკა ბათუმში — დიაგნოსტიკა 0 ₾* | Georgia Like Auto');

    expect(
      buildBrandSeoTitle(
        'BMW Repair & Maintenance in Batumi — Prices & Diagnostics | Georgia Like Auto',
        'en'
      )
    ).toBe('BMW Repair in Batumi — 0 ₾* Check | Georgia Like Auto');

    expect(buildBrandSeoTitle('Ремонт BMW — от 30 ₾ | Georgia Like Auto', 'ru')).toBe(
      'Ремонт BMW — от 30 ₾ | Georgia Like Auto'
    );

    expect(
      buildBrandSeoDescription('BMW პროფესიონალური სერვისი ბათუმში.', 'ka')
    ).toBe('BMW პროფესიონალური სერვისი ბათუმში. სავალი ნაწილის შემოწმება 0 ₾* რემონტისას.');

    expect(
      buildBrandSeoDescription('Диагностика ходовой 0 ₾ при ремонте.', 'ru')
    ).toBe('Диагностика ходовой 0 ₾ при ремонте.');
  });
});
