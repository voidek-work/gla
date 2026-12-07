import { describe, expect, it } from 'vitest';
import { getAlternateUrls, getDict, getLocalizedPath, SUPPORTED_LANGS } from '../../src/lib/i18n';
import { buildAutoRepairSchema, buildBreadcrumbSchema } from '../../src/lib/schema';
import { getBuildData } from '../../src/lib/crm-build';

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
    expect(autoRepair.url).toBe('https://sto-batumi.ge/ru/');
    expect(autoRepair.telephone).toBe(settings.phone);

    const breadcrumbs = buildBreadcrumbSchema([
      { name: 'Home', url: 'https://sto-batumi.ge/ru/' },
      { name: 'Prices', url: 'https://sto-batumi.ge/ru/prices/' },
    ]);
    expect(breadcrumbs['@type']).toBe('BreadcrumbList');
    expect((breadcrumbs.itemListElement as unknown[]).length).toBe(2);
  });
});
