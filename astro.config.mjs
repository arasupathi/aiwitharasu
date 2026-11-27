import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site is served from the custom domain, so there is no `base` value.
export default defineConfig({
  site: 'https://aiwitharasu.com',
  integrations: [sitemap()],
});
