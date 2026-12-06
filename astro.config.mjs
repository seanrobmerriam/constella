// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import starlight from '@astrojs/starlight';
import { SITE_NAME } from './src/consts.ts';
import { siteSitemap } from './src/integrations/site-sitemap.ts';

export default defineConfig({
  site: process.env.SITE_URL || undefined,
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    siteSitemap(),
    starlight({
      title: SITE_NAME,
      routeMiddleware: './src/integrations/starlight-robots.ts',
    }),
  ],
});
