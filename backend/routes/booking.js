const express = require('express');
const crmAdapter = require('../services/crmAdapter');

function createBookingRouter(storage) {
  const router = express.Router();
  let slotsCache = { key: '', data: null, expiresAt: 0 };

  router.get('/slots', async (req, res) => {
    const days = Number(req.query.days || 14);
    const serviceId = req.query.serviceId ? String(req.query.serviceId) : '';
    const cacheKey = days + ':' + serviceId;
    const now = Date.now();

    if (slotsCache.key === cacheKey && slotsCache.data && slotsCache.expiresAt > now) {
      return res.json(slotsCache.data);
    }

    try {
      const data = await crmAdapter.getSlots({
        from: new Date().toISOString().slice(0, 10),
        days,
        serviceId: serviceId || undefined,
      });
      slotsCache = { key: cacheKey, data, expiresAt: now + 60000 };
      return res.json(data);
    } catch (err) {
      console.warn('[booking/slots] CRM error, returning fallback:', err.message);
      return res.json({ nearestSlot: null, days: [], fallback: true });
    }
  });

  router.post('/', async (req, res) => {
    const body = req.body || {};
    const customer = body.customer || {};
    const phoneDigits = String(customer.phone || '').replace(/\D/g, '');

    if (!customer.name || phoneDigits.length < 8) {
      return res.status(400).json({ ok: false, error: 'Name and valid phone are required' });
    }

    const externalId = 'web-bk-' + Date.now() + '-' + Math.floor(100 + Math.random() * 900);
    const crmPayload = {
      externalId,
      lang: body.lang || 'ru',
      sourceUrl: body.sourceUrl || '',
      utm: body.utm || {},
      customer: {
        name: String(customer.name).trim(),
        phone: String(customer.phone).trim(),
        preferWhatsapp: customer.preferWhatsapp !== false,
      },
      vehicle: body.vehicle || {},
      booking: body.booking || {},
    };

    try {
      await storage.saveBooking({
        externalId,
        lang: crmPayload.lang,
        payload: crmPayload,
        syncStatus: 'pending',
      });

      let crmResult = null;
      try {
        crmResult = await crmAdapter.createBooking(crmPayload);
        await storage.updateBookingSync(externalId, {
          syncStatus: 'synced',
          crmBookingId: crmResult.crmBookingId || null,
        });
      } catch (crmErr) {
        console.error('[booking] CRM forward failed (saved locally for retry):', crmErr.message);
        await storage.updateBookingSync(externalId, {
          syncStatus: 'retry_needed',
          crmBookingId: null,
        });
      }

      return res.json({
        ok: true,
        externalId,
        crmBookingId: crmResult?.crmBookingId || externalId,
        status: crmResult?.status || 'accepted',
      });
    } catch (err) {
      console.error('[booking] Failed to persist booking:', err);
      return res.status(500).json({ ok: false, error: 'Internal Server Error' });
    }
  });

  return router;
}

module.exports = { createBookingRouter };
