const http = require('http');
const https = require('https');
const settings = require('../services/settings');

const API_ONLY_PREFIXES = ['/api/v1/portal', '/api/v1/abcp/public', '/api/v1/site/public', '/storage'];
const PORTAL_EXACT_OR_PREFIX = [
  '/portal',
  '/quote',
  '/gla-logo.svg',
  '/assets/',
  '/manifest.webmanifest',
  '/pwa-icon.svg',
];
const DEV_VITE_PREFIXES = [
  '/@vite/',
  '/@react-refresh',
  '/@fs/',
  '/@id/',
  '/src/',
  '/node_modules/',
];

function matchPathPrefix(pathname, prefix) {
  if (prefix.endsWith('/')) {
    return pathname.startsWith(prefix);
  }
  return pathname === prefix || pathname.startsWith(prefix + '/');
}

function resolveOrigins(overrides = {}) {
  const rawApiUrl = overrides.apiUrl || settings.getString('CRM_API_URL') || '';
  let apiOrigin = overrides.apiOrigin || 'http://127.0.0.1:3002';
  if (rawApiUrl) {
    try {
      apiOrigin = new URL(rawApiUrl).origin;
    } catch (_) {}
  }

  const isDev = overrides.isDev !== undefined ? Boolean(overrides.isDev) : process.env.NODE_ENV !== 'production';
  const rawPortalOrigin = overrides.portalOrigin || settings.getString('CRM_PORTAL_ORIGIN') || '';
  let portalOrigin = isDev ? 'http://127.0.0.1:5173' : apiOrigin;
  if (rawPortalOrigin) {
    try {
      portalOrigin = new URL(rawPortalOrigin).origin;
    } catch (_) {}
  }

  return { apiOrigin, portalOrigin, isDev };
}

function pickTargetOrigin(pathname, origins) {
  for (const prefix of API_ONLY_PREFIXES) {
    if (matchPathPrefix(pathname, prefix)) {
      return origins.apiOrigin;
    }
  }
  for (const prefix of PORTAL_EXACT_OR_PREFIX) {
    if (matchPathPrefix(pathname, prefix)) {
      return origins.portalOrigin;
    }
  }
  if (origins.isDev) {
    for (const prefix of DEV_VITE_PREFIXES) {
      if (pathname.startsWith(prefix)) {
        return origins.portalOrigin;
      }
    }
  }
  return null;
}

function sendProxyError(req, res, pathname, targetOrigin, err) {
  if (res.headersSent) return;
  if (pathname.startsWith('/api/')) {
    return res.status(502).json({
      error: 'Личный кабинет временно недоступен (CRM API не отвечает)',
      upstream: targetOrigin,
      details: err && err.message ? err.message : 'Upstream connection failed',
    });
  }

  res.status(502).setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(
    '<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>Личный кабинет временно недоступен | Georgia Like Auto</title>' +
      '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0d12;color:#f4f5f7;font-family:system-ui,-apple-system,sans-serif;padding:20px}' +
      '.card{max-width:440px;background:#12151d;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:28px;text-align:center}' +
      'h1{font-size:1.15rem;margin:0 0 10px}p{font-size:.9rem;color:#a8b0bf;line-height:1.5;margin:0 0 18px}' +
      '.btn{display:inline-block;padding:10px 18px;border-radius:10px;background:#c11f1f;color:#fff;text-decoration:none;font-weight:700;font-size:.88rem}' +
      '</style></head><body><div class="card">' +
      '<h1>Личный кабинет подключается</h1>' +
      '<p>Не удалось связаться с сервером CRM (' +
      String(targetOrigin).replace(/[<>&"]/g, '') +
      '). Попробуйте обновить страницу через пару секунд или вернитесь на основной сайт.</p>' +
      '<a class="btn" href="/ru/">Вернуться на сайт</a>' +
      '</div></body></html>'
  );
}

function createPortalProxyMiddleware(overrides = {}) {
  return function portalProxyMiddleware(req, res, next) {
    const pathname = req.path || (req.url || '').split('?')[0] || '/';
    const origins = resolveOrigins(overrides);
    const targetOrigin = pickTargetOrigin(pathname, origins);

    if (!targetOrigin) {
      return next();
    }

    let parsedTarget;
    try {
      parsedTarget = new URL(req.originalUrl || req.url, targetOrigin);
    } catch (err) {
      return sendProxyError(req, res, pathname, targetOrigin, err);
    }

    const transport = parsedTarget.protocol === 'https:' ? https : http;
    const headers = { ...req.headers };
    headers['x-forwarded-host'] = req.headers.host || '';
    headers['x-forwarded-proto'] = req.protocol || 'http';
    headers.host = parsedTarget.host;
    delete headers.connection;

    const proxyReq = transport.request(
      {
        protocol: parsedTarget.protocol,
        hostname: parsedTarget.hostname,
        port: parsedTarget.port || (parsedTarget.protocol === 'https:' ? 443 : 80),
        path: parsedTarget.pathname + parsedTarget.search,
        method: req.method,
        headers,
      },
      (proxyRes) => {
        const resHeaders = { ...proxyRes.headers };
        delete resHeaders['transfer-encoding'];
        res.writeHead(proxyRes.statusCode || 502, resHeaders);
        proxyRes.pipe(res);
      }
    );

    proxyReq.setTimeout(15000, () => {
      proxyReq.destroy(new Error('Upstream timeout (15s)'));
    });

    proxyReq.on('error', (err) => {
      sendProxyError(req, res, pathname, targetOrigin, err);
    });

    req.on('aborted', () => {
      proxyReq.destroy();
    });

    req.pipe(proxyReq);
  };
}

module.exports = {
  createPortalProxyMiddleware,
  resolveOrigins,
  pickTargetOrigin,
};
