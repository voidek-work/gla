import { useState } from 'preact/hooks';
import type { Lang, PriceItem, SymptomItem } from '../../lib/types';

interface Props {
  lang: Lang;
  symptoms: SymptomItem[];
  prices: PriceItem[];
  copy: {
    eyebrow: string;
    title: string;
    subtitle: string;
    causesTitle: string;
    recommendedLabel: string;
    pricesLabel: string;
    bookAction: string;
    askInChat: string;
  };
}

function formatPriceText(item: PriceItem, lang: Lang): string {
  const fromWord = lang === 'ka' ? 'დან' : lang === 'en' ? 'from ' : 'от ';
  if (item.priceType === 'fixed') return item.priceMin + ' ₾';
  if (item.priceType === 'from') return lang === 'ka' ? item.priceMin + ' ₾-' + fromWord : fromWord + item.priceMin + ' ₾';
  if (item.priceType === 'range') return item.priceMin + '–' + item.priceMax + ' ₾';
  if (item.priceType === 'per_hour') return (lang === 'ka' ? item.priceMin + ' ₾/სთ' : fromWord + item.priceMin + ' ₾/час');
  return lang === 'ka' ? 'შეთანხმებით' : lang === 'en' ? 'Negotiable' : 'Договорная';
}

export default function SymptomChecker({ lang, symptoms, prices, copy }: Props) {
  const [selectedId, setSelectedId] = useState<string>(symptoms[0]?.id || 'knock');
  const active = symptoms.find((s) => s.id === selectedId) || symptoms[0];
  const matchedPrices = prices.filter((p) => active.priceIds.includes(p.id));

  const openBookingForSymptom = () => {
    window.dispatchEvent(
      new CustomEvent('gla:open-booking', {
        detail: {
          symptom: active.label[lang],
          serviceIds: active.priceIds.slice(0, 1),
        },
      })
    );
  };

  const openChatForSymptom = () => {
    window.dispatchEvent(
      new CustomEvent('gla:open-chat', {
        detail: {
          prefillText: active.label[lang] + ' — ',
        },
      })
    );
  };

  return (
    <section class="section section-muted" id="symptoms">
      <div class="container">
        <div class="section-header">
          <div class="eyebrow">{copy.eyebrow}</div>
          <h2>{copy.title}</h2>
          <p>{copy.subtitle}</p>
        </div>

        <div class="symptom-pills" role="tablist">
          {symptoms.map((sym) => (
            <button
              key={sym.id}
              type="button"
              role="tab"
              aria-selected={sym.id === active.id}
              class={'symptom-pill' + (sym.id === active.id ? ' active' : '')}
              onClick={() => setSelectedId(sym.id)}
            >
              {sym.label[lang]}
            </button>
          ))}
        </div>

        <div class="symptom-result">
          <div class="grid-2" style="align-items: start;">
            <div>
              <h3 style="margin-bottom: 10px;">{active.label[lang]}</h3>
              <p style="font-size: 0.88rem; font-weight: 700; color: var(--text-muted); margin: 0 0 8px;">
                {copy.causesTitle}
              </p>
              <ul style="margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px;">
                {active.causes.map((c, idx) => (
                  <li key={idx}>{c[lang]}</li>
                ))}
              </ul>
            </div>

            <div>
              <p style="font-size: 0.88rem; font-weight: 700; color: var(--text-muted); margin: 0 0 8px;">
                {copy.pricesLabel}
              </p>
              {matchedPrices.map((p) => (
                <div class="price-table-row" key={p.id}>
                  <span>{p.name[lang]}</span>
                  <b>{formatPriceText(p, lang)}</b>
                </div>
              ))}
            </div>
          </div>

          <div class="symptom-footer">
            <div class="symptom-rec-box">
              <strong>{copy.recommendedLabel}</strong> {active.recommendedDiagnostic[lang]}
            </div>
            <div class="symptom-actions">
              <button type="button" class="btn btn-primary" onClick={openBookingForSymptom}>
                {copy.bookAction}
              </button>
              <button type="button" class="btn btn-outline-dark" onClick={openChatForSymptom}>
                {copy.askInChat}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
