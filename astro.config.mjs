import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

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
});
