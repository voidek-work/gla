import { useEffect, useState } from 'preact/hooks';
import type { Lang, SiteSettings, SiteVacanciesPayload, SiteVacancy } from '../../lib/types';

export interface CareersCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly heroCtaApply: string;
  readonly heroCtaWa: string;
  readonly perks: ReadonlyArray<{ readonly title: string; readonly desc: string }>;
  readonly openTitle: string;
  readonly openCountPrefix: string;
  readonly allDepartments: string;
  readonly expandBtn: string;
  readonly collapseBtn: string;
  readonly applyBtn: string;
  readonly askWaBtn: string;
  readonly emptyTitle: string;
  readonly emptyDesc: string;
  readonly formTitle: string;
  readonly formSubtitle: string;
  readonly vacancyLabel: string;
  readonly initiativeOption: string;
  readonly nameLabel: string;
  readonly namePlaceholder: string;
  readonly contactLabel: string;
  readonly contactPlaceholder: string;
  readonly experienceLabel: string;
  readonly experiencePlaceholder: string;
  readonly resumeLabel: string;
  readonly resumePlaceholder: string;
  readonly submitBtn: string;
  readonly submittingBtn: string;
  readonly successTitle: string;
  readonly successDesc: string;
  readonly submitAnotherBtn: string;
  readonly validationError: string;
  readonly sendError: string;
}

interface Props {
  lang: Lang;
  settings: SiteSettings;
  initialVacancies: SiteVacanciesPayload;
  copy: CareersCopy;
}

export default function CareersPageContent({ lang, settings, initialVacancies, copy }: Props) {
  const [vacanciesData, setVacanciesData] = useState<SiteVacanciesPayload>(initialVacancies);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('ALL');
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>(() => {
    const firstId = initialVacancies.items?.[0]?.id;
    return firstId ? { [firstId]: true } : {};
  });

  // Form state
  const [selectedVacancyId, setSelectedVacancyId] = useState<string>(
    initialVacancies.items?.[0] ? String(initialVacancies.items[0].id) : 'custom'
  );
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  // Refresh live vacancies from CRM runtime endpoint (falls back silently to build-time snapshot)
  useEffect(() => {
    let active = true;
    fetch('/api/v1/site/public/vacancies')
      .then((res) => (res.ok ? res.json() : null))
      .then((live: SiteVacanciesPayload | null) => {
        if (!active || !live || !Array.isArray(live.items)) return;
        setVacanciesData(live);
        if (live.items.length > 0) {
          setSelectedVacancyId((prev) =>
            prev === 'custom' || live.items.some((v) => String(v.id) === prev)
              ? prev
              : String(live.items[0].id)
          );
          setExpandedIds((prev) =>
            Object.keys(prev).length > 0 ? prev : { [live.items[0].id]: true }
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const items: SiteVacancy[] =
    vacanciesData.enabled !== false && Array.isArray(vacanciesData.items) ? vacanciesData.items : [];

  const departmentSet = new Set<string>();
  items.forEach((v) => {
    if (v.department) departmentSet.add(v.department);
  });
  const departments = Array.from(departmentSet);

  const visibleItems =
    selectedDepartment === 'ALL' ? items : items.filter((v) => v.department === selectedDepartment);

  const hrWaNumber = (vacanciesData.hrWhatsappNumber || settings.whatsappNumber || '995591545105').replace(/\D/g, '');
  const hrPhone = vacanciesData.hrPhone || settings.phone;
  const hrTelegram = (vacanciesData.hrTelegram || 'sto_batumi').replace(/^@/, '');

  const buildWaUrl = (vacancyTitle?: string) => {
    const text = vacancyTitle
      ? `Здравствуйте! Меня интересует вакансия "${vacancyTitle}" в Georgia Like Auto (Батуми).`
      : 'Здравствуйте! Пишу по поводу работы в команде Georgia Like Auto (Батуми).';
    return `https://wa.me/${hrWaNumber}?text=${encodeURIComponent(text)}`;
  };

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleChooseForApply = (vac: SiteVacancy) => {
    setSelectedVacancyId(String(vac.id));
    setSubmitted(false);
    setErrorMsg(null);
    const el = document.getElementById('careers-apply-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanName = name.trim();
    const cleanContact = phone.trim();
    const digits = cleanContact.replace(/\D/g, '');
    const isTg = /^@[a-zA-Z0-9_]{4,}$/.test(cleanContact);

    if (cleanName.length < 2 || (digits.length < 7 && !isTg)) {
      setErrorMsg(copy.validationError);
      return;
    }

    const chosenVacancy = items.find((v) => String(v.id) === selectedVacancyId);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/v1/site/public/vacancies/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vacancyId: chosenVacancy ? chosenVacancy.id : null,
          vacancyTitle: chosenVacancy ? chosenVacancy.title : copy.initiativeOption,
          name: cleanName,
          phone: cleanContact,
          experience: experience.trim(),
          resumeUrl: resumeUrl.trim(),
          lang,
          sourceUrl: typeof window !== 'undefined' ? window.location.href : '',
          website,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.ok === false) {
        throw new Error(json.error || copy.sendError);
      }
      setSubmitted(true);
      setName('');
      setPhone('');
      setExperience('');
      setResumeUrl('');
    } catch (err: any) {
      setErrorMsg(err?.message || copy.sendError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* 1. Dark Hero Section */}
      <section class="section section-dark" style="padding-top: 72px; padding-bottom: 64px;">
        <div class="container">
          <div style="max-width: 780px; margin-bottom: 34px;">
            <div class="eyebrow">{copy.eyebrow}</div>
            <h1 style="font-size: clamp(2rem, 4vw, 2.9rem); color: #fff; margin-bottom: 14px; line-height: 1.15;">
              {copy.title}
            </h1>
            <p style="font-size: 1.05rem; color: #c7d0df; margin: 0 0 26px; line-height: 1.65;">
              {copy.subtitle}
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 12px;">
              <a href="#careers-apply-form" class="btn btn-primary">
                {copy.heroCtaApply}
              </a>
              <a
                href={buildWaUrl()}
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline-light"
              >
                {copy.heroCtaWa} ↗
              </a>
            </div>
          </div>

          <div class="grid-2" style="gap: 14px;">
            {copy.perks.map((perk) => (
              <div class="card-dark" style="padding: 18px 20px;">
                <h3 style="color: #fff; font-size: 1.02rem; margin: 0 0 6px;">{perk.title}</h3>
                <p style="color: #b4bece; font-size: 0.9rem; margin: 0; line-height: 1.55;">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Open Vacancies List + Candidate Application Form */}
      <section class="section section-muted" id="careers-list">
        <div class="container">
          <div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 24px;">
            <div>
              <div class="eyebrow">Georgia Like Auto · {copy.openCountPrefix} {items.length}</div>
              <h2 style="margin: 0;">{copy.openTitle}</h2>
            </div>

            {departments.length > 1 && (
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                <button
                  type="button"
                  data-dept-filter="ALL"
                  onClick={() => setSelectedDepartment('ALL')}
                  class={selectedDepartment === 'ALL' ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
                  style={
                    selectedDepartment === 'ALL'
                      ? ''
                      : 'background: #fff; color: var(--text-dark); border: 1px solid var(--border-light);'
                  }
                >
                  {copy.allDepartments} ({items.length})
                </button>
                {departments.map((dep) => {
                  const count = items.filter((v) => v.department === dep).length;
                  const active = selectedDepartment === dep;
                  return (
                    <button
                      type="button"
                      key={dep}
                      data-dept-filter={dep}
                      onClick={() => setSelectedDepartment(dep)}
                      class={active ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
                      style={
                        active
                          ? ''
                          : 'background: #fff; color: var(--text-dark); border: 1px solid var(--border-light);'
                      }
                    >
                      {dep} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {visibleItems.length === 0 ? (
            <div class="card-light" style="padding: 28px; margin-bottom: 36px;">
              <h3 style="margin: 0 0 8px;">{copy.emptyTitle}</h3>
              <p style="margin: 0; color: var(--text-muted); font-size: 0.95rem;">{copy.emptyDesc}</p>
            </div>
          ) : (
            <div style="display: flex; flex-direction: column; gap: 18px; margin-bottom: 44px;">
              {visibleItems.map((vac) => {
                const isExpanded = Boolean(expandedIds[vac.id]);
                return (
                  <article
                    key={vac.id}
                    id={`vacancy-card-${vac.id}`}
                    class="card-light"
                    style="padding: 24px; display: flex; flex-direction: column; gap: 14px;"
                  >
                    <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px;">
                      <button
                        type="button"
                        onClick={() => setSelectedDepartment(vac.department)}
                        title={vac.department}
                        style="margin: 0; padding: 4px 12px; border-radius: 999px; font-family: var(--font-mono); font-size: 0.76rem; font-weight: 700; letter-spacing: 0.03em; background: #fef2f2; color: #b91c1c; border: 1px solid #fecaca; cursor: pointer;"
                      >
                        {vac.department}
                      </button>
                      <span
                        style="font-size: 0.78rem; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: #f1f5f9; color: #334155;"
                      >
                        📍 {vac.location}
                      </span>
                      {vac.salary && (
                        <span
                          style="font-size: 0.8rem; font-weight: 700; padding: 4px 10px; border-radius: 999px; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;"
                        >
                          💰 {vac.salary}
                        </span>
                      )}
                      {vac.schedule && (
                        <span
                          style="font-size: 0.78rem; font-weight: 600; padding: 4px 10px; border-radius: 999px; background: #f8fafc; color: #475569; border: 1px solid #e2e8f0;"
                        >
                          🕒 {vac.schedule}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 style="margin: 0 0 8px; font-size: 1.25rem; line-height: 1.3;">{vac.title}</h3>
                      {vac.summary && (
                        <p style="margin: 0; color: var(--text-muted); font-size: 0.95rem; line-height: 1.6;">
                          {vac.summary}
                        </p>
                      )}
                    </div>

                    {isExpanded && Array.isArray(vac.blocks) && vac.blocks.length > 0 && (
                      <div style="padding-top: 14px; border-top: 1px solid var(--border-light); display: flex; flex-direction: column; gap: 10px;">
                        {vac.blocks.map((block, bIdx) => {
                          if (block.type === 'heading') {
                            return (
                              <h4
                                key={bIdx}
                                style="margin: 6px 0 2px; font-size: 0.98rem; font-weight: 800; color: var(--text-dark);"
                              >
                                {block.text}
                              </h4>
                            );
                          }
                          if (block.type === 'list' && Array.isArray(block.items)) {
                            return (
                              <ul
                                key={bIdx}
                                style="margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; color: var(--text-dark); font-size: 0.92rem; line-height: 1.55;"
                              >
                                {block.items.map((itemText, iIdx) => (
                                  <li key={iIdx}>{itemText}</li>
                                ))}
                              </ul>
                            );
                          }
                          return (
                            <p key={bIdx} style="margin: 0; color: var(--text-muted); font-size: 0.92rem; line-height: 1.6;">
                              {block.text}
                            </p>
                          );
                        })}
                      </div>
                    )}

                    <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding-top: 10px; border-top: 1px solid var(--border-light);">
                      <button
                        type="button"
                        onClick={() => toggleExpand(vac.id)}
                        style="background: transparent; border: none; padding: 6px 0; color: #334155; font-weight: 700; font-size: 0.88rem; cursor: pointer;"
                      >
                        {isExpanded ? copy.collapseBtn : copy.expandBtn}
                      </button>

                      <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                        <a
                          href={buildWaUrl(vac.title)}
                          target="_blank"
                          rel="noopener noreferrer"
                          class="btn btn-sm"
                          style="background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;"
                        >
                          {copy.askWaBtn} ↗
                        </a>
                        <button
                          type="button"
                          onClick={() => handleChooseForApply(vac)}
                          class="btn btn-primary btn-sm"
                        >
                          {copy.applyBtn}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* 3. Candidate Application Form */}
          <div
            id="careers-apply-form"
            class="card-light"
            style="padding: 28px; border: 1px solid #cbd5e1; width: 100%; box-sizing: border-box;"
          >
            <h3 style="margin: 0 0 8px; font-size: 1.35rem;">{copy.formTitle}</h3>
            <p style="margin: 0 0 20px; color: var(--text-muted); font-size: 0.92rem; line-height: 1.55;">
              {copy.formSubtitle}
            </p>

            {submitted ? (
              <div style="padding: 20px; border-radius: 14px; background: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46;">
                <h4 style="margin: 0 0 6px; font-size: 1.05rem;">✓ {copy.successTitle}</h4>
                <p style="margin: 0 0 14px; font-size: 0.92rem;">{copy.successDesc}</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  class="btn btn-primary btn-sm"
                >
                  {copy.submitAnotherBtn}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style="display: flex; flex-direction: column; gap: 14px;">
                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  name="website"
                  value={website}
                  onInput={(e) => setWebsite((e.target as HTMLInputElement).value)}
                  tabIndex={-1}
                  autoComplete="off"
                  style="position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0;"
                />

                <div>
                  <label style="display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px;">
                    {copy.vacancyLabel}
                  </label>
                  <select
                    id="careers-vacancy-select"
                    value={selectedVacancyId}
                    onChange={(e) => setSelectedVacancyId((e.target as HTMLSelectElement).value)}
                    style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; background: #fff; font-size: 0.94rem;"
                  >
                    {items.map((v) => (
                      <option key={v.id} value={String(v.id)}>
                        {v.title}
                      </option>
                    ))}
                    <option value="custom">{copy.initiativeOption}</option>
                  </select>
                </div>

                <div class="grid-2" style="gap: 14px;">
                  <div>
                    <label style="display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px;">
                      {copy.nameLabel}
                    </label>
                    <input
                      id="careers-name-input"
                      type="text"
                      required
                      value={name}
                      placeholder={copy.namePlaceholder}
                      onInput={(e) => setName((e.target as HTMLInputElement).value)}
                      style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 0.94rem; box-sizing: border-box;"
                    />
                  </div>
                  <div>
                    <label style="display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px;">
                      {copy.contactLabel}
                    </label>
                    <input
                      id="careers-contact-input"
                      type="text"
                      required
                      value={phone}
                      placeholder={copy.contactPlaceholder}
                      onInput={(e) => setPhone((e.target as HTMLInputElement).value)}
                      style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 0.94rem; box-sizing: border-box;"
                    />
                  </div>
                </div>

                <div>
                  <label style="display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px;">
                    {copy.experienceLabel}
                  </label>
                  <textarea
                    id="careers-experience-input"
                    rows={3}
                    value={experience}
                    placeholder={copy.experiencePlaceholder}
                    onInput={(e) => setExperience((e.target as HTMLTextAreaElement).value)}
                    style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 0.94rem; font-family: inherit; box-sizing: border-box;"
                  />
                </div>

                <div>
                  <label style="display: block; font-size: 0.84rem; font-weight: 700; margin-bottom: 6px;">
                    {copy.resumeLabel}
                  </label>
                  <input
                    id="careers-resume-input"
                    type="url"
                    value={resumeUrl}
                    placeholder={copy.resumePlaceholder}
                    onInput={(e) => setResumeUrl((e.target as HTMLInputElement).value)}
                    style="width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid #cbd5e1; font-size: 0.94rem; box-sizing: border-box;"
                  />
                </div>

                {errorMsg && (
                  <div style="padding: 10px 12px; border-radius: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; font-size: 0.88rem; font-weight: 600;">
                    {errorMsg}
                  </div>
                )}

                <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; margin-top: 6px;">
                  <button
                    id="careers-submit-btn"
                    type="submit"
                    disabled={isSubmitting}
                    class="btn btn-primary"
                  >
                    {isSubmitting ? copy.submittingBtn : copy.submitBtn}
                  </button>

                  <div style="font-size: 0.84rem; color: var(--text-muted); display: flex; flex-wrap: wrap; gap: 12px;">
                    <a href={`tel:${hrPhone.replace(/[^+\d]/g, '')}`} style="font-weight: 700; color: var(--text-dark);">
                      📞 {hrPhone}
                    </a>
                    <a href={`https://t.me/${hrTelegram}`} target="_blank" rel="noopener noreferrer" style="font-weight: 700; color: #0284c7;">
                      ✈️ @{hrTelegram}
                    </a>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
