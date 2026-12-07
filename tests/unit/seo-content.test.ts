import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getBuildData } from '../../src/lib/crm-build';

const contentRoot = path.resolve(process.cwd(), 'src', 'content');

function readCollectionFiles(collectionName: string) {
  const dir = path.join(contentRoot, collectionName);
  const results: Array<{ file: string; raw: string; data: Record<string, any> }> = [];

  for (const lang of ['ru', 'ka', 'en']) {
    const langDir = path.join(dir, lang);
    if (!fs.existsSync(langDir)) continue;
    for (const fname of fs.readdirSync(langDir)) {
      if (!fname.endsWith('.md')) continue;
      const full = path.join(langDir, fname);
      const raw = fs.readFileSync(full, 'utf8');
      const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!match) {
        throw new Error('Missing frontmatter in ' + full);
      }
      const data: Record<string, any> = {};
      for (const line of match[1].split(/\r?\n/)) {
        const idx = line.indexOf(': ');
        if (idx === -1) continue;
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 2).trim();
        data[key] = JSON.parse(val);
      }
      results.push({ file: path.join(collectionName, lang, fname), raw, data });
    }
  }
  return results;
}

describe('Stage 2 SEO Markdown collections integrity', () => {
  it('contains exact expected file counts for brands (90), services (141), and combos (36)', () => {
    const brands = readCollectionFiles('brands');
    const services = readCollectionFiles('services');
    const combos = readCollectionFiles('combos');

    expect(brands).toHaveLength(90);
    expect(services).toHaveLength(141);
    expect(combos).toHaveLength(36);
  });

  it('references only valid crmPriceIds and excludes wheel alignment / ruble copy / mojibake', async () => {
    process.env.CRM_MOCK = 'true';
    const { prices } = await getBuildData();
    const validIds = new Set(prices.items.map((p) => p.id));

    const allEntries = [
      ...readCollectionFiles('brands'),
      ...readCollectionFiles('services'),
      ...readCollectionFiles('combos'),
    ];

    expect(allEntries).toHaveLength(267);

    const titlesByLang: Record<string, Set<string>> = { ru: new Set(), ka: new Set(), en: new Set() };
    const descsByLang: Record<string, Set<string>> = { ru: new Set(), ka: new Set(), en: new Set() };

    for (const entry of allEntries) {
      const { lang, title, description, crmPriceIds, slugKey } = entry.data;
      expect(slugKey).not.toBe('alignment');
      expect(slugKey).not.toBe('wheel-alignment');

      expect(entry.raw).not.toMatch(/рубл|₽|\bRUB\b/i);
      expect(entry.raw).not.toContain('\uFFFD');
      const strippedRaw = entry.raw.replace(/^crmPriceIds:.*$/gm, '');
      expect(strippedRaw).not.toMatch(/\bCRM\b|ЦРМ|at build time|\(Demo\)|\bB2B\b/i);

      for (const pid of crmPriceIds as string[]) {
        expect(validIds.has(pid), entry.file + ' references unknown crmPriceId: ' + pid).toBe(true);
      }

      expect(titlesByLang[lang].has(title), 'Duplicate title in ' + entry.file + ': ' + title).toBe(false);
      titlesByLang[lang].add(title);

      expect(descsByLang[lang].has(description), 'Duplicate description in ' + entry.file).toBe(false);
      descsByLang[lang].add(description);
    }
  });
});
