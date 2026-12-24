import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type { Plugin } from '@docusaurus/types';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve4 } from 'node:dns';
import { get } from 'node:https';
import { join } from 'node:path';
import { LICENSING_API, PRODUCT_SLUG, type Catalog } from './src/services/licensing/client';
import { OTHER_PLATFORMS, platformHref } from './src/data/platforms';
import { PROJECT_PAGE, publisherGraph } from './src/data/publisher';
import rehypeLinkRel from './plugins/rehype-link-rel';
import sitePages from './plugins/site-pages';
import packageJson from './package.json';
import noGlobalHighlighter from './plugins/no-global-highlighter';
import reactApart from './plugins/react-apart';
import {lightCode} from './plugins/light-code';

// ---------------------------------------------------------------------------
// Capacitor Auth Manager — Documentation site config
// Author: Ahsan Mahmood (https://aoneahsan.com)
// Source package: https://www.npmjs.com/package/capacitor-auth-manager
// ---------------------------------------------------------------------------

const SITE_URL = 'https://capacitor-auth-manager-docs.aoneahsan.com';
const NPM_URL = platformHref('npm');
const REPO_URL = 'https://github.com/aoneahsan/capacitor-auth-manager';
const DOCS_REPO_URL = 'https://github.com/aoneahsan/capacitor-auth-manager-docs';

/** Reads the catalogue during the Node build without leaving an aborted fetch DNS handle open. */
function fetchBuildCatalog(): Promise<Catalog> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => request.destroy(new Error('Catalogue request timed out')), 10_000);
    const request = get(`${LICENSING_API}/products/${PRODUCT_SLUG}/catalog`, {
      lookup(hostname, options, callback) {
        resolve4(hostname, (error, addresses) => {
          if (error) return callback(error, []);
          if (addresses.length === 0) return callback(new Error(`No address for ${hostname}`), []);
          const records = addresses.map((address) => ({ address, family: 4 as const }));
          return options.all ? callback(null, records) : callback(null, records[0].address, 4);
        });
      },
    }, (response) => {
      const chunks: Buffer[] = [];
      let size = 0;
      response.on('data', (chunk: Buffer) => {
        size += chunk.length;
        if (size > 1_000_000) {
          request.destroy(new Error('Catalogue response exceeded 1 MB'));
        } else {
          chunks.push(chunk);
        }
      });
      response.on('end', () => {
        if (response.statusCode !== 200) {
          reject(new Error(`Catalogue returned HTTP ${response.statusCode}`));
          return;
        }
        try {
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as { data?: Catalog };
          if (!body.data) throw new Error('Catalogue response has no data');
          resolve(body.data);
        } catch (error) {
          reject(error);
        }
      });
      response.on('error', reject);
    });
    request.on('error', reject);
    request.once('close', () => clearTimeout(timeout));
  });
}

/**
 * Reads the white-label catalogue once per build so the prerendered pages carry the licensing
 * service's prices. A failed read leaves `catalog: null`, and the pages render the request form.
 */
function whiteLabelCatalog(): Plugin {
  return {
    name: 'white-label-catalog',
    async loadContent() {
      try {
        return await fetchBuildCatalog();
      } catch {
        return null;
      }
    },
    async contentLoaded({ content, actions }) {
      actions.setGlobalData({ catalog: content });
    },
    postBuild({ outDir, siteDir }) {
      const jsDir = join(outDir, 'assets', 'js');
      const localPaths = [siteDir, siteDir.replaceAll('/', '\\\\')];
      for (const name of readdirSync(jsDir).filter((file) => file.endsWith('.js'))) {
        const bundle = readFileSync(join(jsDir, name), 'utf8');
        if (localPaths.some((localPath) => bundle.includes(localPath))) {
          throw new Error(`${name} exposes the local build path`);
        }
      }
    },
  };
}

// Page counting. The ID comes from a git-ignored `.env` (see `.env.example`); without one nothing is counted.
try {
  process.loadEnvFile('.env');
} catch {
  // no .env: the site builds without page counting
}
const gaMeasurementId = process.env.GA_MEASUREMENT_ID?.trim() ?? '';

const config: Config = {
  title: 'Capacitor Auth Manager Docs',
  tagline:
    'Firebase-agnostic Google sign-in for web and Capacitor — one API on web, iOS, and Android.',
  favicon: 'img/favicon.svg',

  // Production URL — served from GitHub Pages at the custom domain.
  url: SITE_URL,
  baseUrl: '/',

  // GitHub metadata (drives OG tags + edit-this-page links)
  organizationName: 'aoneahsan',
  projectName: 'capacitor-auth-manager-docs',

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  // The last tag names the author, Zaions and the package on every page: src/data/publisher.ts.
  headTags: [
    { tagName: 'meta', attributes: { name: 'yandex-verification', content: 'bfb02722189028cf' } },
    {
      tagName: 'meta',
      attributes: { name: 'application-name', content: 'Capacitor Auth Manager Docs' },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'apple-mobile-web-app-title',
        content: 'Capacitor Auth Manager Docs',
      },
    },
    {
      tagName: 'meta',
      attributes: { name: 'theme-color', content: '#6366f1' },
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify(publisherGraph(SITE_URL, packageJson.documentedPackageVersion)),
    },
  ],

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  trailingSlash: true,

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],
  clientModules: ['./src/clientModules/pageCount.ts', './src/clientModules/quietPrefetch.ts', './src/clientModules/layOutInTurns.ts'],
  plugins: [
    reactApart,
    noGlobalHighlighter,
    whiteLabelCatalog,
    sitePages,
    // The author page moved to the one URL every Zaions product uses; the old address keeps working.
    ['@docusaurus/plugin-client-redirects', { redirects: [{ from: '/about-the-author', to: '/about-developer/' }] }],
  ],

  customFields: { pageCount: { id: gaMeasurementId, sendsFirstView: true } },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          // `docs/` is BOTH the published content dir and the home of the
          // fixed-path internal file docs/MANUAL-TASKS.md. Keep the path (the
          // global rule fixes it) but never publish it — this repo is public.
          // NOTE: `exclude` REPLACES the plugin defaults, so they are restated.
          exclude: [
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
            'MANUAL-TASKS.md',
            'PACKAGES.md',
            'story/**',
            'click-dummy/**',
            'search-consoles/**',
          ],
          routeBasePath: '/',
          rehypePlugins: [rehypeLinkRel],
          editUrl: `${DOCS_REPO_URL}/edit/main/`,
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
          breadcrumbs: true,
        },
        blog: false,
        pages: { rehypePlugins: [rehypeLinkRel] },
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.7,
          lastmod: 'date',
          ignorePatterns: ['/white-label/thank-you'],
          // `/licensing/` is a generated list with no file of its own: it is as new as the newest page it lists.
          async createSitemapItems({ defaultCreateSitemapItems, ...params }) {
            const items = await defaultCreateSitemapItems(params);
            const newest = items.filter((item) => item.url.includes('/licensing/') && item.lastmod).map((item) => String(item.lastmod)).sort().at(-1);
            return items.map((item) => (item.url.endsWith('/licensing/') && newest ? { ...item, lastmod: newest } : item));
          },
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/social-card.png',
    metadata: [
      {
        name: 'description',
        content:
          'Documentation for capacitor-auth-manager — Firebase-agnostic Google sign-in for the web and Capacitor (iOS/Android), a drop-in alternative to @codetrix-studio/capacitor-google-auth. Google is enabled in 4.x; more providers coming one at a time. Works with React, Vue, Angular, and vanilla JS. Maintained by Ahsan Mahmood.',
      },
      {
        name: 'keywords',
        content:
          'capacitor google auth, google sign in, capacitor-google-auth alternative, codetrix capacitor google auth, firebase-agnostic google auth, google identity services, credential manager, googlesignin ios, capacitor authentication plugin, signInWithCredential, react google auth, vue google auth, angular google auth, capacitor oauth',
      },
      { name: 'author', content: 'Ahsan Mahmood' },
      {
        name: 'robots',
        content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:creator', content: '@aoneahsan' },
      { name: 'twitter:site', content: '@aoneahsan' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Capacitor Auth Manager Docs' },
      { property: 'og:locale', content: 'en_US' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'article:author', content: 'Ahsan Mahmood' },
    ],
    colorMode: {
      defaultMode: 'light',
      disableSwitch: false,
      respectPrefersColorScheme: true,
    },
    docs: {
      sidebar: {
        hideable: true,
        autoCollapseCategories: true,
      },
    },
    navbar: {
      title: 'Capacitor Auth Manager',
      logo: {
        alt: 'Capacitor Auth Manager logo',
        src: 'img/logo.svg',
        srcDark: 'img/logo.svg',
        width: 32,
        height: 32,
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'mainSidebar',
          position: 'left',
          label: 'Docs',
        },
        { to: '/getting-started/quick-start', label: 'Quick Start', position: 'left' },
        { to: '/api/auth-singleton', label: 'API', position: 'left' },
        { to: '/white-label', label: 'White-label', position: 'right' },
        { to: '/about-developer/', label: 'About the developer', position: 'right' },
        {
          type: 'dropdown',
          label: 'Get Capacitor Auth Manager',
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })),
            { label: 'All apps', to: '/apps' },
          ],
        },
        { href: DOCS_REPO_URL, label: 'GitHub', position: 'right' },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Get Capacitor Auth Manager',
          items: [
            ...OTHER_PLATFORMS.map((platform) => ({ label: platform.name, href: platform.href })),
            { label: 'All apps', to: '/apps' },
          ],
        },
        {
          title: 'Documentation',
          items: [
            { label: 'Introduction', to: '/intro' },
            { label: 'Installation', to: '/getting-started/installation' },
            { label: 'Quick Start', to: '/getting-started/quick-start' },
            { label: 'API Reference', to: '/api/auth-singleton' },
            { label: 'Releases and updates', to: '/feed' },
            { label: 'All pages', to: '/sitemap' },
          ],
        },
        {
          title: 'Project',
          items: [
            { label: 'Source repository', href: REPO_URL },
            { label: 'Docs source', href: DOCS_REPO_URL },
            { label: 'White-label', to: '/white-label' },
            { label: 'Verify a license', to: '/verify-license' },
            { label: 'Terms of Service', to: '/terms' },
            { label: 'Privacy Policy', to: '/privacy' },
          ],
        },
        {
          title: 'Built by Ahsan Mahmood',
          items: [
            { label: 'The Capacitor Auth Manager project page', href: PROJECT_PAGE },
            { label: 'About the developer', to: '/about-developer/' },
            { label: 'aoneahsan.com', href: 'https://aoneahsan.com' },
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aoneahsan/' },
            { label: 'GitHub', href: 'https://github.com/aoneahsan' },
            { label: 'npm packages', href: 'https://www.npmjs.com/~aoneahsan' },
            { label: 'More from Zaions', to: '/ecosystem' },
          ],
        },
      ],
      copyright: `© ${new Date().getFullYear()} capacitor-auth-manager · capacitor-auth-manager — developed with love by the Zaions team. MIT-licensed.`,
    },
    prism: {
      theme: lightCode,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'typescript', 'jsx', 'tsx', 'java', 'swift', 'yaml', 'diff'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
