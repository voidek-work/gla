import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error JS script module
import { swapDistAtomically } from '../../scripts/build-with-settings.mjs';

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

  it('retries transient CRM fetch errors and deduplicates concurrent getBuildData calls', async () => {
    let settingsCalls = 0;
    let pricesCalls = 0;
    const server = http.createServer((req, res) => {
      if (req.url === '/site/settings') {
        settingsCalls++;
        if (settingsCalls === 1) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'temporary' }));
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            hourlyRateGel: 50,
            phone: '+995 591 545 105',
            whatsappNumber: '995591545105',
            address: 'Batumi',
            partsSiteUrl: 'https://parts.sto-batumi.ge',
            workingHours: {
              timezone: 'Asia/Tbilisi',
              days: [1, 2, 3, 4, 5],
              open: '10:00',
              close: '19:00',
              label: { ru: 'пн-пт', ka: 'ორშ-პარ', en: 'Mon-Fri' },
            },
            stats: { repairsCount: 1000, liftsCount: 3, warrantyMonths: 6, cashbackMaxPercent: 7 },
          })
        );
        return;
      }
      if (req.url === '/site/prices') {
        pricesCalls++;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            updatedAt: new Date().toISOString(),
            currency: 'GEL',
            items: [
              {
                id: 'oil_change_engine',
                category: 'maintenance',
                name: { ru: 'Масло', ka: 'ზეთი', en: 'Oil' },
                priceMin: 40,
                priceMax: 40,
                priceType: 'from',
                durationMinutes: 30,
                isPopular: true,
                inCalculator: true,
              },
            ],
          })
        );
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const addr = server.address() as { port: number };
    try {
      process.env.CRM_MOCK = 'false';
      process.env.CRM_API_URL = `http://127.0.0.1:${addr.port}`;
      process.env.CRM_API_KEY = 'test-key';
      process.env.CRM_FETCH_RETRY_DELAY_MS = '10';
      process.env.CRM_FETCH_TIMEOUT_MS = '2000';
      vi.resetModules();

      const { getBuildData } = await import('../../src/lib/crm-build');
      const [first, second] = await Promise.all([getBuildData(), getBuildData()]);

      expect(first.settings.phone).toBe('+995 591 545 105');
      expect(second.prices.items[0].id).toBe('oil_change_engine');
      expect(settingsCalls).toBe(2);
      expect(pricesCalls).toBe(1);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('swapDistAtomically preserves live dist/ on incomplete build and swaps cleanly when complete', () => {
    const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'gla-atomic-dist-'));
    try {
      const write = (rel: string, content: string) => {
        const full = path.join(tmpBase, rel);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, content, 'utf8');
      };

      write('dist/ru/index.html', 'OLD');

      // Incomplete build (missing sitemap-index.xml)
      write('dist_next/index.html', 'NEW');
      write('dist_next/404.html', 'NEW');
      write('dist_next/ru/index.html', 'NEW');
      write('dist_next/ka/index.html', 'NEW');
      write('dist_next/en/index.html', 'NEW');

      expect(() => swapDistAtomically(tmpBase)).toThrow(/incomplete/i);
      expect(fs.existsSync(path.join(tmpBase, 'dist_next'))).toBe(false);
      expect(fs.readFileSync(path.join(tmpBase, 'dist/ru/index.html'), 'utf8')).toBe('OLD');

      // Complete build
      write('dist_next/index.html', 'NEW');
      write('dist_next/404.html', 'NEW');
      write('dist_next/ru/index.html', 'NEW');
      write('dist_next/ka/index.html', 'NEW');
      write('dist_next/en/index.html', 'NEW');
      write('dist_next/sitemap-index.xml', '<sitemapindex/>');

      swapDistAtomically(tmpBase);
      expect(fs.readFileSync(path.join(tmpBase, 'dist/ru/index.html'), 'utf8')).toBe('NEW');
      expect(fs.existsSync(path.join(tmpBase, 'dist_next'))).toBe(false);
      expect(fs.existsSync(path.join(tmpBase, 'dist_prev'))).toBe(false);
    } finally {
      fs.rmSync(tmpBase, { recursive: true, force: true });
    }
  });
});
