// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import starlight from '@astrojs/starlight';
import { SITE_NAME, SITE_URL } from './src/consts.ts';
import { favicon, siteIconLinks } from './src/utils/site-icons.ts';
import { siteSitemap } from './src/integrations/site-sitemap.ts';

export default defineConfig({
  site: process.env.SITE_URL || SITE_URL,
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    siteSitemap(),
    starlight({
      title: SITE_NAME,
      favicon: favicon(),
      head: siteIconLinks().map((attrs) => ({ tag: 'link', attrs })),
      customCss: ['./src/styles/docs-tokens.css', './src/styles/typography.css'],
      routeMiddleware: './src/integrations/starlight-robots.ts',
    }),
  ],
});
