import { useState } from 'preact/hooks';
import type { Lang, PriceCategory, PriceItem } from '../../lib/types';

type CalcPriceItem = Pick<
  PriceItem,
  'id' | 'category' | 'priceMin' | 'priceMax' | 'priceType' | 'inCalculator'
> & {
  name: string | PriceItem['name'];
};

interface Props {
  lang: Lang;
  items: CalcPriceItem[];
  hourlyRateGel: number;
  expandedByDefault?: boolean;
  copy: {
    eyebrow: string;
    title: string;
    subtitle: string;
    hourlyNote: string;
    selectedCount: string;
    totalLabel: string;
    bookWithList: string;
    clearBtn: string;
    showFullPrice: string;
    hideFullPrice: string;
    categories: Record<PriceCategory, string>;
  };
}

function getItemName(item: CalcPriceItem, lang: Lang): string {
  return typeof item.name === 'string' ? item.name : item.name[lang];
}

function formatPriceText(item: CalcPriceItem, lang: Lang): string {
  const fromWord = lang === 'ka' ? 'დან' : lang === 'en' ? 'from ' : 'от ';
  if (item.priceType === 'fixed') return item.priceMin + ' ₾';
  if (item.priceType === 'from') return lang === 'ka' ? item.priceMin + ' ₾-' + fromWord : fromWord + item.priceMin + ' ₾';
  if (item.priceType === 'range') return item.priceMin + '–' + item.priceMax + ' ₾';
  if (item.priceType === 'per_hour') {
    if (lang === 'ka') return item.priceMin + ' ₾/სთ';
    if (lang === 'en') return fromWord + item.priceMin + ' ₾/hr';
    return fromWord + item.priceMin + ' ₾/час';
  }
  return lang === 'ka' ? 'შეთანხმებით' : lang === 'en' ? 'Negotiable' : 'Договорная';
}

const CATEGORY_ORDER: PriceCategory[] = [
  'diagnostics',
  'maintenance',
  'suspension',
  'engine',
  'brakes',
  'transmission',
  'electric',
  'body_interior',
];

export default function PriceCalculator({ lang, items, hourlyRateGel, expandedByDefault = false, copy }: Props) {
  const calcItems = items.filter((item) => item.inCalculator);
  const [selectedIds, setSelectedIds] = useState<string[]>(['oil_change_engine']);
  const [showFull, setShowFull] = useState<boolean>(expandedByDefault);

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const selectedList = calcItems.filter((item) => selectedIds.includes(item.id));
  const minTotal = selectedList.reduce((sum, i) => sum + i.priceMin, 0);
  const maxTotal = selectedList.reduce((sum, i) => sum + (i.priceMax || i.priceMin), 0);

  const totalText =
    selectedList.length === 0
      ? '0 ₾'
      : minTotal === maxTotal
        ? minTotal + ' ₾'
        : minTotal + ' – ' + maxTotal + ' ₾';

  const handleBookFromCalc = () => {
    const names = selectedList.map((i) => getItemName(i, lang)).join(', ');
    window.dispatchEvent(
      new CustomEvent('gla:open-booking', {
        detail: {
          serviceIds: selectedIds,
          estimatedTotalGel: minTotal,
          comment: names,
        },
      })
    );
  };

  return (
    <section class="section section-light" id="prices">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow">{copy.eyebrow}</div>
          <h2>{copy.title}</h2>
          <p>{copy.subtitle}</p>
          <p style="margin-top: 8px; font-size: 0.9rem; font-weight: 600; color: var(--accent);">
            {copy.hourlyNote.replace('50', String(hourlyRateGel))}
          </p>
        </div>

        <div class="calc-grid">
          <div class="calc-list">
            {calcItems.map((item) => {
              const checked = selectedIds.includes(item.id);
              return (
                <label class={'calc-item' + (checked ? ' checked' : '')} key={item.id}>
                  <span class="calc-item-left">
                    <input type="checkbox" checked={checked} onChange={() => toggleItem(item.id)} />
                    <span style="font-size: 0.92rem; font-weight: 600;">{getItemName(item, lang)}</span>
                  </span>
                  <b style="white-space: nowrap; font-size: 0.92rem;">{formatPriceText(item, lang)}</b>
                </label>
              );
            })}
          </div>

          <div class="calc-summary">
            <div style="font-size: 0.85rem; color: var(--text-on-dark-muted);">
              {copy.selectedCount} <strong style="color: #fff;">{selectedList.length}</strong>
            </div>
            <div style="margin-top: 10px; font-size: 0.9rem; color: var(--text-on-dark-muted);">
              {copy.totalLabel}
            </div>
            <div class="calc-total-num">{totalText}</div>

            {selectedList.length > 0 && (
              <ul style="margin: 0 0 18px; padding-left: 18px; font-size: 0.86rem; color: #d0d5df; display: flex; flex-direction: column; gap: 4px;">
                {selectedList.map((s) => (
                  <li key={s.id}>{getItemName(s, lang)}</li>
                ))}
              </ul>
            )}

            <div style="display: flex; flex-direction: column; gap: 10px;">
              <button
                type="button"
                class="btn btn-primary"
                onClick={handleBookFromCalc}
                disabled={selectedList.length === 0}
              >
                {copy.bookWithList}
              </button>
              {selectedList.length > 0 && (
                <button type="button" class="btn btn-outline-light btn-sm" onClick={() => setSelectedIds([])}>
                  {copy.clearBtn}
                </button>
              )}
            </div>
          </div>
        </div>

        <div style="margin-top: 28px;">
          <button type="button" class="btn btn-outline-dark" onClick={() => setShowFull((v) => !v)}>
            {showFull ? copy.hideFullPrice + ' ▲' : copy.showFullPrice + ' ▼'}
          </button>

          {showFull && (
            <div class="grid-2" style="margin-top: 24px;">
              {CATEGORY_ORDER.map((cat) => {
                const catItems = items.filter((i) => i.category === cat);
                if (catItems.length === 0) return null;
                return (
                  <div class="card-light" key={cat}>
                    <h3 style="font-size: 1.15rem; margin-bottom: 12px; color: var(--accent);">
                      {copy.categories[cat]}
                    </h3>
                    {catItems.map((it) => (
                      <div class="price-table-row" key={it.id}>
                        <span>{getItemName(it, lang)}</span>
                        <b>{formatPriceText(it, lang)}</b>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
