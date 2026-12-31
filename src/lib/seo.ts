import { formatPrice } from './crm-build';
import type { Lang, PriceItem } from './types';

const PRICE_PATTERN = /₾|\bGEL\b|лари|ლარი/i;
const SENTENCE_BREAK_PATTERN = /\. (?=[А-ЯЁA-Z\u10A0-\u10FF])/u;

const BOILERPLATE_SUFFIXES: Record<Lang, string> = {
  ru: ' — цена, сроки, запись',
  ka: ' — ფასი და ჩაწერა',
  en: ' — Prices & Booking',
};

const PRICE_PREFIXES: Record<Lang, string> = {
  ru: 'Цена',
  ka: 'ფასი',
  en: 'Price',
};

function isDisplayablePrice(price: PriceItem | undefined): price is PriceItem {
  return Boolean(price && price.priceMin > 0 && price.priceType !== 'negotiable');
}

export function resolveOrderedPrices(allItems: PriceItem[], priceIds: string[]): PriceItem[] {
  const byId = new Map(allItems.map((item) => [item.id, item]));
  const seen = new Set<string>();
  const ordered: PriceItem[] = [];

  for (const id of priceIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const match = byId.get(id);
    if (match) ordered.push(match);
  }

  return ordered;
}

export function buildPriceAwareTitle(
  baseTitle: string,
  primaryPrice: PriceItem | undefined,
  lang: Lang
): string {
  if (!isDisplayablePrice(primaryPrice)) return baseTitle;
  if (PRICE_PATTERN.test(baseTitle)) return baseTitle;

  const priceLabel = formatPrice(primaryPrice, lang);
  const boilerplate = BOILERPLATE_SUFFIXES[lang];

  if (baseTitle.includes(boilerplate)) {
    return baseTitle.replace(boilerplate, ` — ${priceLabel}`);
  }

  if (baseTitle.includes(' | Georgia Like Auto')) {
    return baseTitle.replace(' | Georgia Like Auto', ` — ${priceLabel} | Georgia Like Auto`);
  }

  return `${baseTitle} — ${priceLabel} | Georgia Like Auto`;
}

export function buildPriceAwareDescription(
  baseDesc: string,
  primaryPrice: PriceItem | undefined,
  lang: Lang
): string {
  if (!isDisplayablePrice(primaryPrice)) return baseDesc;
  if (PRICE_PATTERN.test(baseDesc)) return baseDesc;

  const priceLabel = formatPrice(primaryPrice, lang);
  const snippet = `${PRICE_PREFIXES[lang]}: ${priceLabel}.`;

  const match = SENTENCE_BREAK_PATTERN.exec(baseDesc);
  if (match && match.index < 120) {
    const insertAt = match.index + 1;
    return `${baseDesc.slice(0, insertAt)} ${snippet}${baseDesc.slice(insertAt)}`;
  }

  const trimmed = baseDesc.trim();
  const separator = /[.!?]$/.test(trimmed) ? ' ' : '. ';
  return `${trimmed}${separator}${snippet}`;
}

const BRAND_TITLE_REPLACEMENTS: Record<Lang, [string, string]> = {
  ru: [' — цены, диагностика, запчасти | Georgia Like Auto', ' — диагностика 0 ₾* | Georgia Like Auto'],
  ka: [' — ფასები | Georgia Like Auto', ' — დიაგნოსტიკა 0 ₾* | Georgia Like Auto'],
  en: ['Repair & Maintenance in Batumi — Prices & Diagnostics | Georgia Like Auto', 'Repair in Batumi — 0 ₾* Check | Georgia Like Auto'],
};

const BRAND_DESC_SUFFIX: Record<Lang, string> = {
  ru: 'Диагностика ходовой 0 ₾* при ремонте.',
  ka: 'სავალი ნაწილის შემოწმება 0 ₾* რემონტისას.',
  en: 'Chassis check 0 ₾* with repair.',
};

export function buildBrandSeoTitle(baseTitle: string, lang: Lang): string {
  if (PRICE_PATTERN.test(baseTitle)) return baseTitle;
  const [from, to] = BRAND_TITLE_REPLACEMENTS[lang];
  if (baseTitle.includes(from)) return baseTitle.replace(from, to);
  return baseTitle;
}

export function buildBrandSeoDescription(baseDesc: string, lang: Lang): string {
  if (PRICE_PATTERN.test(baseDesc)) return baseDesc;
  const trimmed = baseDesc.trim();
  const separator = /[.!?]$/.test(trimmed) ? ' ' : '. ';
  return `${trimmed}${separator}${BRAND_DESC_SUFFIX[lang]}`;
}
