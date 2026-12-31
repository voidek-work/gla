import http from 'node:http';
import https from 'node:https';
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

const resolveCrmOrigin = () => {
  const raw = process.env.CRM_API_URL || '';
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      // ignore invalid URL
    }
  }
  return 'http://127.0.0.1:3002';
};

const crmOrigin = resolveCrmOrigin();

const PORTAL_PROXY_PREFIXES = [
  '/portal',
  '/quote',
  '/assets/',
  '/gla-logo.svg',
  '/manifest.webmanifest',
  '/pwa-icon.svg',
  '/api/v1/portal',
  '/api/v1/site/public',
  '/api/v1/abcp/public',
  '/storage',
];

function shouldProxyToCrm(pathname) {
  return PORTAL_PROXY_PREFIXES.some((prefix) => {
    if (prefix.endsWith('/')) return pathname.startsWith(prefix);
    return pathname === prefix || pathname.startsWith(prefix + '/');
  });
}

function createCrmPortalProxyMiddleware(targetOrigin) {
  return (req, res, next) => {
    const rawUrl = req.url || '/';
    const pathname = rawUrl.split('?')[0];
    if (!shouldProxyToCrm(pathname)) {
      return next();
    }

    const targetUrl = new URL(rawUrl, targetOrigin);
    const transport = targetUrl.protocol === 'https:' ? https : http;
    const headers = {
      ...req.headers,
      host: targetUrl.host,
      'x-forwarded-host': req.headers.host || '',
      'x-forwarded-proto': 'http',
    };
    delete headers['content-length'];
    if (req.headers['content-length']) {
      headers['content-length'] = req.headers['content-length'];
    }

    const proxyReq = transport.request(
      targetUrl,
      {
        method: req.method,
        headers,
      },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );

    proxyReq.on('error', (err) => {
      if (res.headersSent) return;
      if (pathname.startsWith('/api/')) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'CRM API недоступен', details: err.message }));
        return;
      }
      res.statusCode = 502;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end('<h1>CRM временно перезапускается</h1><p>Обновите страницу через 2 секунды.</p>');
    });

    req.pipe(proxyReq);
  };
}

function createCrmPortalProxyPlugin(targetOrigin) {
  const handle = createCrmPortalProxyMiddleware(targetOrigin);
  return {
    name: 'gla-dev-portal-proxy',
    enforce: 'post',
    configureServer(server) {
      return () => {
        if (Array.isArray(server.middlewares.stack)) {
          server.middlewares.stack.unshift({ route: '', handle });
        } else {
          server.middlewares.use(handle);
        }
      };
    },
  };
}

export default defineConfig({
  site: 'https://sto-batumi.ge',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    preact(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return pathname !== '/' && pathname !== '/404/' && pathname !== '/404.html';
      },
      i18n: {
        defaultLocale: 'ru',
        locales: {
          ru: 'ru-RU',
          ka: 'ka-GE',
          en: 'en-US',
        },
      },
    }),
  ],
  build: {
    format: 'directory',
  },
  vite: {
    optimizeDeps: {
      include: ['preact', 'preact/hooks'],
    },
    plugins: [createCrmPortalProxyPlugin(crmOrigin)],
  },
});
