import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

const SITE = 'https://clash-verge.world';

const src = fileURLToPath(new URL('./src', import.meta.url));
const aliases = {
  '@data': `${src}/data`,
  '@lib': `${src}/lib`,
  '@components': `${src}/components`,
  '@layouts': `${src}/layouts`,
  '@styles': `${src}/styles`,
};

/** Routes that must never enter the XML sitemap. */
const SITEMAP_EXCLUDE = ['/404', '/sitemap/', '/search/', '/thanks/'];

export default defineConfig({
  site: SITE,
  trailingSlash: 'ignore',
  output: 'static',
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  integrations: [
    mdx(),
    sitemap({
      // The integration writes sitemap-index.xml + sitemap-0.xml.
      // public/robots.txt points at the generated index.
      entryLimit: 45000,
      filter: (page) => {
        const path = new URL(page).pathname;
        return !SITEMAP_EXCLUDE.some((p) => path === p || path === p.replace(/\/$/, ''));
      },
      serialize(item) {
        const path = new URL(item.url).pathname;
        if (path === '/') return { ...item, changefreq: 'daily', priority: 1.0 };
        if (path === '/brands/' || path === '/pricing/') return { ...item, changefreq: 'weekly', priority: 0.9 };
        if (/^\/brands\/[^/]+\/$/.test(path)) return { ...item, changefreq: 'weekly', priority: 0.8 };
        if (path.startsWith('/guides/') || path.startsWith('/lab/')) return { ...item, changefreq: 'monthly', priority: 0.7 };
        return { ...item, changefreq: 'weekly', priority: 0.6 };
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
  vite: {
    resolve: {
      alias: aliases,
    },
    build: {
      cssMinify: true,
    },
  },
});
