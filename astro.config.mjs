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

export default defineConfig({
  site: 'https://sto-batumi.ge',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    preact(),
    sitemap({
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
    server: {
      proxy: {
        '/portal': { target: crmOrigin, changeOrigin: true },
        '/quote': { target: crmOrigin, changeOrigin: true },
        '/assets': { target: crmOrigin, changeOrigin: true },
        '/gla-logo.svg': { target: crmOrigin, changeOrigin: true },
        '/manifest.webmanifest': { target: crmOrigin, changeOrigin: true },
        '/pwa-icon.svg': { target: crmOrigin, changeOrigin: true },
        '/api/v1/portal': { target: crmOrigin, changeOrigin: true },
        '/api/v1/abcp/public': { target: crmOrigin, changeOrigin: true },
        '/storage': { target: crmOrigin, changeOrigin: true },
      },
    },
  },
});
