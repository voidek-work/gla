import { useEffect, useState } from 'preact/hooks';
import { resolveApiBase } from '../../lib/api-base';
import { trackEvent } from '../../lib/analytics';
import {
  formatBookingDatePill,
  formatConfirmationDateTime,
  isPastSlotInTbilisi,
} from '../../lib/date-format';
import type { Lang } from '../../lib/types';

interface PriceOption {
  id: string;
  name: string;
  priceMin: number;
  priceMax: number;
  priceType: string;
}

interface DaySlots {
  date: string;
  slots: string[];
}

interface Props {
  lang: Lang;
  copy: {
    title: string;
    steps: readonly string[];
    serviceSectionLabel: string;
    dateSectionLabel: string;
    addDetailsToggle: string;
    quickChips: ReadonlyArray<{ id: string; label: string }>;
    chassisNote: string;
    brandLabel: string;
    brandPlaceholder: string;
    modelLabel: string;
    modelPlaceholder: string;
    vinLabel: string;
    vinPlaceholder: string;
    commentLabel: string;
    commentPlaceholder: string;
    slotsLoading: string;
    slotsUnavailableNote: string;
    askManagerBtn: string;
    confirmationPendingTime: string;
    nameLabel: string;
    namePlaceholder: string;
    phoneLabel: string;
    preferWaLabel: string;
    nextBtn: string;
    backBtn: string;
    submitBtn: string;
    submittingBtn: string;
    successTitle: string;
    successText: string;
    successSub: string;
    addCalendarBtn: string;
    routeBtn: string;
    closeBtn: string;
    portalInviteTitle?: string;
    portalInviteText?: string;
    portalOpenBtn?: string;
    errRequired: string;
    errNetwork: string;
  };
  priceOptions: PriceOption[];
  quickChips?: ReadonlyArray<{ id: string; label: string }>;
  brands: string[];
  address: string;
  mapsUrl?: string;
  portalHref?: string;
}

function downloadIcs(dateStr: string, timeStr: string, address: string, title: string) {
  const cleanTime = timeStr && /^\d{2}:\d{2}$/.test(timeStr) ? timeStr.replace(':', '') + '00' : '100000';
  const cleanDate = dateStr.replace(/-/g, '');
  const dtStart = cleanDate + 'T' + cleanTime;
  const endHour = String(Math.min(23, Number(cleanTime.slice(0, 2)) + 1)).padStart(2, '0');
  const dtEnd = cleanDate + 'T' + endHour + cleanTime.slice(2);

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Georgia Like Auto//Booking//EN',
    'BEGIN:VEVENT',
    'UID:gla-' + Date.now() + '@sto-batumi.ge',
    'DTSTAMP:' + cleanDate + 'T000000Z',
    'DTSTART:' + dtStart,
    'DTEND:' + dtEnd,
    'SUMMARY:' + title,
    'LOCATION:' + address,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'georgia-like-auto-booking.ics';
  a.click();
  URL.revokeObjectURL(url);
}

export default function BookingWidget({
  lang,
  copy,
  priceOptions,
  quickChips,
  brands,
  address,
  mapsUrl,
  portalHref,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);

  const [serviceIds, setServiceIds] = useState<string[]>(['complex_diagnostics']);
  const [estimatedTotalGel, setEstimatedTotalGel] = useState<number | null>(null);
  const [symptom, setSymptom] = useState('');
  const [brand, setBrand] = useState('');
  const [modelYear, setModelYear] = useState('');
  const [vin, setVin] = useState('');
  const [comment, setComment] = useState('');
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);

  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsUnavailable, setSlotsUnavailable] = useState(false);
  const [days, setDays] = useState<DaySlots[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+995 ');
  const [preferWa, setPreferWa] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState('');

  const loadSlots = async (primaryServiceId?: string) => {
    setSlotsLoading(true);
    setSlotsUnavailable(false);
    try {
      const qs = new URLSearchParams({ days: '10' });
      if (primaryServiceId) qs.set('serviceId', primaryServiceId);
      const res = await fetch(resolveApiBase() + '/api/booking/slots?' + qs.toString());
      if (!res.ok) throw new Error('slots error');
      const data = await res.json();
      if (data && !data.fallback && Array.isArray(data.days)) {
        const now = new Date();
        const futureDays: DaySlots[] = data.days
          .map((d: DaySlots) => ({
            date: String(d.date || ''),
            slots: Array.isArray(d.slots)
              ? d.slots.filter((slot) => !isPastSlotInTbilisi(String(d.date || ''), String(slot), now))
              : [],
          }))
          .filter((d: DaySlots) => d.date && d.slots.length > 0);

        if (futureDays.length > 0) {
          setDays(futureDays);
          setSelectedDate(futureDays[0].date);
          setSelectedTime(futureDays[0].slots[0] || '');
          setSlotsUnavailable(false);
          return;
        }
      }
      setDays([]);
      setSelectedDate('');
      setSelectedTime('');
      setSlotsUnavailable(true);
    } catch (_) {
      setDays([]);
      setSelectedDate('');
      setSelectedTime('');
      setSlotsUnavailable(true);
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    const openWithDetail = (detail: Record<string, unknown>) => {
      delete (window as any).__glaPendingBooking;

      if (Array.isArray(detail.serviceIds) && detail.serviceIds.length > 0) {
        setServiceIds(detail.serviceIds.map(String));
      }
      if (typeof detail.brand === 'string') {
        setBrand(detail.brand);
      } else {
        setBrand('');
      }
      if (typeof detail.symptom === 'string') {
        setSymptom(detail.symptom);
        setComment((prev) => prev || String(detail.symptom));
        setShowOptionalDetails(true);
      }
      if (typeof detail.comment === 'string') {
        setComment(detail.comment);
        setShowOptionalDetails(true);
      }
      if (typeof detail.estimatedTotalGel === 'number') {
        setEstimatedTotalGel(detail.estimatedTotalGel);
      } else {
        setEstimatedTotalGel(null);
      }
      if (!detail.symptom && !detail.comment) {
        setShowOptionalDetails(false);
      }

      setConfirmedRef('');
      setErrorMsg('');
      setStep(0);
      setIsOpen(true);
      document.body.classList.add('modal-open');
      loadSlots(Array.isArray(detail.serviceIds) ? String(detail.serviceIds[0]) : undefined);
    };

    const handler = (ev: Event) => {
      const customEv = ev as CustomEvent<Record<string, unknown>>;
      openWithDetail(customEv.detail || {});
    };

    window.addEventListener('gla:open-booking', handler);
    const pending = (window as any).__glaPendingBooking;
    if (pending) {
      openWithDetail(pending);
    }
    return () => window.removeEventListener('gla:open-booking', handler);
  }, []);

  const closeModal = () => {
    setIsOpen(false);
    document.body.classList.remove('modal-open');
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const toggleQuickService = (id: string) => {
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = async () => {
    const digits = phone.replace(/\D/g, '');
    if (!name.trim() || digits.length < 8) {
      setErrorMsg(copy.errRequired);
      return;
    }

    setErrorMsg('');
    setSubmitting(true);

    try {
      const params = new URLSearchParams(window.location.search);
      const payload = {
        lang,
        sourceUrl: window.location.href,
        utm: {
          source: params.get('utm_source') || '',
          medium: params.get('utm_medium') || '',
          campaign: params.get('utm_campaign') || '',
        },
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          preferWhatsapp: preferWa,
        },
        vehicle: {
          brand: brand.trim(),
          model: modelYear.trim(),
          vin: vin.trim().toUpperCase(),
        },
        booking: {
          date: selectedDate,
          time: selectedTime,
          serviceIds,
          symptom: symptom || undefined,
          estimatedTotalGel: estimatedTotalGel || undefined,
          comment: comment.trim(),
        },
      };

      const res = await fetch(resolveApiBase() + '/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error || 'Booking failed');
      }

      setConfirmedRef(data.crmBookingId || data.externalId || 'GLA-OK');
      trackEvent('booking_submitted', {
        serviceCount: serviceIds.length,
        brand: brand.trim() || 'unspecified',
      });
    } catch (_) {
      setErrorMsg(copy.errNetwork);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const effectiveQuickChips = quickChips && quickChips.length > 0 ? quickChips : copy.quickChips;
  const activeDaySlots = days.find((d) => d.date === selectedDate)?.slots || [];
  const selectedServiceNames = priceOptions
    .filter((p) => serviceIds.includes(p.id))
    .map((p) => p.name);

  return (
    <div
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div class="modal-dialog">
        <div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 14px;">
          <h3 style="margin: 0; font-size: 1.22rem;">{copy.title}</h3>
          <button
            type="button"
            onClick={closeModal}
            aria-label={copy.closeBtn}
            style="background: #f4f5f7; border: none; width: 34px; height: 34px; border-radius: 50%; cursor: pointer; font-size: 1.1rem;"
          >
            ✕
          </button>
        </div>

        {confirmedRef ? (
          <div style="padding: 12px 0;">
            <div style="display: inline-flex; padding: 6px 12px; border-radius: 999px; background: #dcfce7; color: #166534; font-weight: 700; font-size: 0.85rem; margin-bottom: 12px;">
              ✓ {copy.successTitle}
            </div>
            <p style="font-size: 1.05rem; margin: 0 0 8px;">
              {copy.successText} <strong>{confirmedRef}</strong>
            </p>
            <p style="font-size: 0.92rem; color: var(--text-muted); margin: 0 0 18px;">
              {selectedDate ? formatConfirmationDateTime(selectedDate, selectedTime, lang) : copy.confirmationPendingTime}
              <br />
              {copy.successSub}
            </p>

            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
              {selectedDate && selectedTime && (
                <button
                  type="button"
                  class="btn btn-outline-dark btn-sm"
                  onClick={() => downloadIcs(selectedDate, selectedTime, address, 'Georgia Like Auto')}
                >
                  📅 {copy.addCalendarBtn}
                </button>
              )}
              <a
                href={mapsUrl || 'https://maps.app.goo.gl/8kb6Kq7EQt6SVVVCA'}
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-outline-dark btn-sm"
              >
                📍 {copy.routeBtn}
              </a>
              <button type="button" class="btn btn-primary btn-sm" onClick={closeModal}>
                {copy.closeBtn}
              </button>
            </div>

            {portalHref && (
              <div style="margin-top: 16px; padding: 14px; border-radius: 14px; background: #0b0d12; color: #f4f5f7; border: 1px solid rgba(255,255,255,0.12);">
                <div style="font-weight: 800; font-size: 0.92rem; margin-bottom: 4px;">
                  {copy.portalInviteTitle || 'Отслеживайте ремонт в Личном кабинете'}
                </div>
                <p style="font-size: 0.82rem; color: #a8b0bf; margin: 0 0 10px; line-height: 1.45;">
                  {copy.portalInviteText || 'Смотрите статус работ, доставку запчастей и фотоотчёт онлайн.'}
                </p>
                <a
                  href={portalHref}
                  class="btn btn-primary btn-sm"
                  style="display: inline-flex; text-decoration: none;"
                >
                  {copy.portalOpenBtn || 'Открыть Личный кабинет →'}
                </a>
              </div>
            )}
          </div>
        ) : (
          <div>
            {/* 2-step progress indicator */}
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 18px;">
              {copy.steps.map((label, idx) => (
                <div key={label} style="font-size: 0.8rem; font-weight: 700;">
                  <div
                    style={
                      'height: 4px; border-radius: 4px; margin-bottom: 5px; background: ' +
                      (idx <= step ? 'var(--accent)' : '#e4e7ec')
                    }
                  />
                  <span style={'color: ' + (idx === step ? 'var(--text-dark)' : 'var(--text-muted)')}>
                    {idx + 1}. {label}
                  </span>
                </div>
              ))}
            </div>

            {step === 0 && (
              <div>
                <div class="field-label">{copy.serviceSectionLabel}</div>
                <div style="display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 10px;">
                  {effectiveQuickChips.map((chip) => {
                    const active = serviceIds.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => toggleQuickService(chip.id)}
                        style={
                          'text-align: left; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 0.84rem; border: 1px solid ' +
                          (active ? 'var(--accent)' : '#e4e7ec') +
                          '; background: ' +
                          (active ? '#fff5f5' : '#fff')
                        }
                      >
                        {active ? '✓ ' : '+ '}
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {(selectedServiceNames.length > 0 || brand) && (
                  <div style="font-size: 0.82rem; color: var(--text-dark); background: var(--bg-muted); padding: 8px 11px; border-radius: 8px; margin-bottom: 8px;">
                    {brand ? (
                      <strong>
                        {brand}
                        {selectedServiceNames.length > 0 ? ': ' : ''}
                      </strong>
                    ) : null}
                    {selectedServiceNames.join(' · ')}
                    {estimatedTotalGel ? ' (~' + estimatedTotalGel + ' ₾)' : ''}
                  </div>
                )}

                <p style="font-size: 0.78rem; color: var(--text-muted); margin: 0 0 16px;">{copy.chassisNote}</p>

                <div class="field-label">{copy.dateSectionLabel}</div>
                {slotsLoading ? (
                  <p style="color: var(--text-muted); font-size: 0.9rem;">{copy.slotsLoading}</p>
                ) : slotsUnavailable ? (
                  <div style="padding: 12px 14px; border-radius: 10px; background: var(--bg-muted); border: 1px solid var(--border-light);">
                    <p style="font-size: 0.86rem; color: var(--text-muted); margin: 0 0 10px; line-height: 1.45;">
                      {copy.slotsUnavailableNote}
                    </p>
                    <button
                      type="button"
                      class="btn btn-outline-dark btn-sm"
                      data-slots-ask-manager
                      onClick={() => {
                        closeModal();
                        window.dispatchEvent(new CustomEvent('gla:open-chat', { detail: { prefillText: '' } }));
                      }}
                    >
                      {copy.askManagerBtn}
                    </button>
                  </div>
                ) : (
                  <div>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px;">
                      {days.slice(0, 6).map((d) => (
                        <button
                          key={d.date}
                          type="button"
                          data-booking-date={d.date}
                          onClick={() => {
                            setSelectedDate(d.date);
                            setSelectedTime(d.slots[0] || '');
                          }}
                          style={
                            'padding: 7px 11px; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.82rem; border: 1px solid ' +
                            (d.date === selectedDate ? 'var(--accent)' : '#e4e7ec') +
                            '; background: ' +
                            (d.date === selectedDate ? 'var(--accent)' : '#fff') +
                            '; color: ' +
                            (d.date === selectedDate ? '#fff' : 'var(--text-dark)')
                          }
                        >
                          {formatBookingDatePill(d.date, lang)}
                        </button>
                      ))}
                    </div>

                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                      {activeDaySlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTime(slot)}
                          style={
                            'padding: 7px 12px; border-radius: 8px; cursor: pointer; font-weight: 700; font-size: 0.84rem; border: 1px solid ' +
                            (slot === selectedTime ? 'var(--accent)' : '#e4e7ec') +
                            '; background: ' +
                            (slot === selectedTime ? '#fff5f5' : '#fff') +
                            '; color: ' +
                            (slot === selectedTime ? 'var(--accent)' : 'var(--text-dark)')
                          }
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 1 && (
              <div>
                <div class="grid-2" style="gap: 12px;">
                  <div class="field-group" style="margin-bottom: 0;">
                    <label class="field-label">{copy.brandLabel}</label>
                    <input
                      type="text"
                      class="field-input"
                      list="gla-brands-datalist"
                      value={brand}
                      onInput={(e) => setBrand((e.target as HTMLInputElement).value)}
                      placeholder={copy.brandPlaceholder}
                    />
                    <datalist id="gla-brands-datalist">
                      {brands.map((b) => (
                        <option key={b} value={b} />
                      ))}
                    </datalist>
                  </div>
                  <div class="field-group" style="margin-bottom: 0;">
                    <label class="field-label">{copy.modelLabel}</label>
                    <input
                      type="text"
                      class="field-input"
                      value={modelYear}
                      onInput={(e) => setModelYear((e.target as HTMLInputElement).value)}
                      placeholder={copy.modelPlaceholder}
                    />
                  </div>
                </div>

                <div class="grid-2" style="gap: 12px; margin-top: 12px;">
                  <div class="field-group" style="margin-bottom: 0;">
                    <label class="field-label">{copy.nameLabel}</label>
                    <input
                      type="text"
                      class="field-input"
                      value={name}
                      onInput={(e) => setName((e.target as HTMLInputElement).value)}
                      placeholder={copy.namePlaceholder}
                    />
                  </div>
                  <div class="field-group" style="margin-bottom: 0;">
                    <label class="field-label">{copy.phoneLabel}</label>
                    <input
                      type="tel"
                      class="field-input"
                      value={phone}
                      onInput={(e) => setPhone((e.target as HTMLInputElement).value)}
                      placeholder="+995 591 000 000"
                    />
                  </div>
                </div>

                <label style="display: flex; align-items: center; gap: 8px; font-size: 0.88rem; cursor: pointer; margin-top: 14px;">
                  <input
                    type="checkbox"
                    checked={preferWa}
                    onChange={(e) => setPreferWa((e.target as HTMLInputElement).checked)}
                  />
                  <span>{copy.preferWaLabel}</span>
                </label>

                <div style="margin-top: 12px;">
                  <button
                    type="button"
                    onClick={() => setShowOptionalDetails((v) => !v)}
                    style="background: none; border: none; padding: 0; color: var(--accent); font-weight: 700; font-size: 0.86rem; cursor: pointer;"
                  >
                    {copy.addDetailsToggle}
                  </button>

                  {showOptionalDetails && (
                    <div style="margin-top: 10px;">
                      <div class="field-group">
                        <label class="field-label">{copy.vinLabel}</label>
                        <input
                          type="text"
                          class="field-input"
                          value={vin}
                          onInput={(e) => setVin((e.target as HTMLInputElement).value)}
                          placeholder={copy.vinPlaceholder}
                        />
                      </div>
                      <div class="field-group" style="margin-bottom: 0;">
                        <label class="field-label">{copy.commentLabel}</label>
                        <textarea
                          rows={2}
                          class="field-input"
                          value={comment}
                          onInput={(e) => setComment((e.target as HTMLTextAreaElement).value)}
                          placeholder={copy.commentPlaceholder}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {errorMsg && (
                  <p style="color: var(--accent); font-size: 0.88rem; font-weight: 600; margin: 12px 0 0;">
                    {errorMsg}
                  </p>
                )}
              </div>
            )}

            <div style="display: flex; justify-content: space-between; gap: 12px; margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--border-light);">
              {step > 0 ? (
                <button type="button" class="btn btn-outline-dark btn-sm" onClick={() => setStep(0)}>
                  {copy.backBtn}
                </button>
              ) : (
                <span />
              )}

              {step === 0 ? (
                <button type="button" class="btn btn-primary btn-sm" onClick={() => setStep(1)}>
                  {copy.nextBtn}
                </button>
              ) : (
                <button type="button" class="btn btn-primary btn-sm" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? copy.submittingBtn : copy.submitBtn}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
