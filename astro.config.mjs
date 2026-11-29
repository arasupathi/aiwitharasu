import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// The site is served from the custom domain, so there is no `base` value.
export default defineConfig({
  site: 'https://aiwitharasu.com',
  integrations: [sitemap({ filter: (page) => !page.includes('/progress/') })],
  // Lets lessons show maths written between $ signs.
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
  },
});
