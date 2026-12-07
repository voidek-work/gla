import { afterEach, describe, expect, it, vi } from 'vitest';

describe('crm-build loader', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it('aborts strictly when CRM_MOCK is not true and CRM_API_URL is unset', async () => {
    delete process.env.CRM_MOCK;
    delete process.env.CRM_API_URL;
    vi.resetModules();

    const { getBuildData } = await import('../../src/lib/crm-build');
    await expect(getBuildData()).rejects.toThrow(/PRODUCTION BUILD ABORTED/);
  });

  it('returns typed settings and full price catalog when CRM_MOCK=true', async () => {
    process.env.CRM_MOCK = 'true';
    vi.resetModules();

    const { getBuildData } = await import('../../src/lib/crm-build');
    const { settings, prices } = await getBuildData();

    expect(settings.hourlyRateGel).toBe(50);
    expect(settings.phone).toContain('591 545 105');
    expect(settings.partsSiteUrl).toMatch(/^https:\/\//);
    expect(prices.currency).toBe('GEL');
    expect(prices.items.length).toBeGreaterThanOrEqual(50);

    const categories = new Set(prices.items.map((i) => i.category));
    expect(categories.size).toBe(8);

    expect(prices.items.some((i) => i.id === 'alignment')).toBe(false);
    const gbc = prices.items.find((i) => i.id === 'cylinder_head_4cyl');
    expect(gbc?.priceMin).toBe(1200);
    expect(gbc?.priceType).toBe('from');
  });

  it('formats all price types across ru, ka, en', async () => {
    const { formatPrice } = await import('../../src/lib/crm-build');

    expect(
      formatPrice(
        {
          id: 't1',
          category: 'diagnostics',
          name: { ru: 'a', ka: 'b', en: 'c' },
          priceMin: 120,
          priceMax: 120,
          priceType: 'fixed',
          durationMinutes: 60,
          isPopular: true,
          inCalculator: true,
        },
        'ru'
      )
    ).toBe('120 ₾');

    expect(
      formatPrice(
        {
          id: 't2',
          category: 'maintenance',
          name: { ru: 'a', ka: 'b', en: 'c' },
          priceMin: 40,
          priceMax: 40,
          priceType: 'from',
          durationMinutes: 30,
          isPopular: true,
          inCalculator: true,
        },
        'en'
      )
    ).toBe('from 40 ₾');

    expect(
      formatPrice(
        {
          id: 't3',
          category: 'brakes',
          name: { ru: 'a', ka: 'b', en: 'c' },
          priceMin: 90,
          priceMax: 120,
          priceType: 'range',
          durationMinutes: 60,
          isPopular: true,
          inCalculator: true,
        },
        'ru'
      )
    ).toBe('90 – 120 ₾');

    expect(
      formatPrice(
        {
          id: 't4',
          category: 'body_interior',
          name: { ru: 'a', ka: 'b', en: 'c' },
          priceMin: 0,
          priceMax: 0,
          priceType: 'negotiable',
          durationMinutes: 60,
          isPopular: false,
          inCalculator: false,
        },
        'ka'
      )
    ).toBe('შეთანხმებით');
  });
});
