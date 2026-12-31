import { useState } from 'preact/hooks';
import type { Lang, LocalizedText, PriceItem, SymptomItem } from '../../lib/types';

type SymptomPriceItem = Pick<PriceItem, 'id' | 'priceMin' | 'priceMax' | 'priceType'> & {
  name: string | LocalizedText;
};

type SlimSymptomItem = {
  id: string;
  label: string | LocalizedText;
  causes: Array<string | LocalizedText>;
  recommendedDiagnostic: string | LocalizedText;
  priceIds: string[];
  serviceSlug: string;
};

interface Props {
  lang: Lang;
  symptoms: Array<SymptomItem | SlimSymptomItem>;
  prices: SymptomPriceItem[];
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

function getText(val: string | LocalizedText, lang: Lang): string {
  return typeof val === 'string' ? val : val[lang];
}

function formatPriceText(item: SymptomPriceItem, lang: Lang): string {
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

const SERVICE_LINK_MAP: Record<string, string> = {
  chassis_diagnostics: 'chassis-diagnostics',
  stabilizer_links: 'stabilizer-links',
  suspension_arm: 'control-arm',
  cv_joint: 'cv-joint',
  wheel_bearing: 'wheel-bearing',
  mt_diff_oil: 'mt-diff-oil-change',
  computer_diagnostics: 'computer-diagnostics',
  diagnostics_deep: 'deep-diagnostics',
  spark_plugs_4cyl: 'spark-plugs',
  cooling_system_diagnostics: 'cooling-diagnostics-co2',
  heater_core: 'heater-core',
  thermostat: 'thermostat',
  water_pump: 'water-pump',
  valve_cover_gasket: 'valve-cover-gasket',
  cabin_leak: 'cabin-water-leak',
  brake_discs_pads: 'brake-discs-pads',
  caliper_rebuild: 'caliper-rebuild',
  brake_fluid_change: 'brake-fluid-change',
  throttle_body_cleaning: 'throttle-body-cleaning',
  compression_test: 'compression-test',
  steering_rod: 'tie-rods',
  steering_rack: 'steering-rack',
};

export default function SymptomChecker({ lang, symptoms, prices, copy }: Props) {
  const [selectedId, setSelectedId] = useState<string>(symptoms[0]?.id || 'knock');
  const active = symptoms.find((s) => s.id === selectedId) || symptoms[0];
  const matchedPrices = prices.filter((p) => active.priceIds.includes(p.id));

  const openBookingForSymptom = () => {
    window.dispatchEvent(
      new CustomEvent('gla:open-booking', {
        detail: {
          symptom: getText(active.label, lang),
          serviceIds: active.priceIds.slice(0, 1),
        },
      })
    );
  };

  const openChatForSymptom = () => {
    window.dispatchEvent(
      new CustomEvent('gla:open-chat', {
        detail: {
          prefillText: getText(active.label, lang) + ' — ',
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

        <div class="symptom-command-shell">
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
                <span class="symptom-dot" aria-hidden="true" />
                <span>{getText(sym.label, lang)}</span>
              </button>
            ))}
          </div>

          <div class="symptom-result">
          <div class="grid-2" style="align-items: start;">
            <div>
              <h3 style="margin-bottom: 10px;">{getText(active.label, lang)}</h3>
              <p style="font-size: 0.88rem; font-weight: 700; color: var(--text-muted); margin: 0 0 8px;">
                {copy.causesTitle}
              </p>
              <ul style="margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px;">
                {active.causes.map((c, idx) => (
                  <li key={idx}>{getText(c, lang)}</li>
                ))}
              </ul>
            </div>

            <div>
              <p style="font-size: 0.88rem; font-weight: 700; color: var(--text-muted); margin: 0 0 8px;">
                {copy.pricesLabel}
              </p>
              {matchedPrices.map((p) => {
                const slug = SERVICE_LINK_MAP[p.id];
                return (
                  <div class="price-table-row" key={p.id}>
                    {slug ? (
                      <a
                        href={'/' + lang + '/services/' + slug + '/'}
                        style="text-decoration: underline; text-decoration-color: rgba(173,36,36,0.35); text-underline-offset: 3px;"
                      >
                        {getText(p.name, lang)}
                      </a>
                    ) : (
                      <span>{getText(p.name, lang)}</span>
                    )}
                    <b>{formatPriceText(p, lang)}</b>
                  </div>
                );
              })}
            </div>
          </div>

          <div class="symptom-footer">
            <div class="symptom-rec-box">
              <strong>{copy.recommendedLabel}</strong> {getText(active.recommendedDiagnostic, lang)}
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
      </div>
    </section>
  );
}
