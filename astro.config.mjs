// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import satteriExternalLinks from './src/utils/satteriExternalLinks';

export default defineConfig({
  site: 'https://london.js.org',
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react(), sitemap({ filter: (page) => !/\/(404|og)\//.test(page) })],
  markdown: {
    processor: satteri({ hastPlugins: [satteriExternalLinks()] }),
  },
});
