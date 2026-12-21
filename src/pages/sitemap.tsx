import {useState, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import type {SiteEntry} from '@site/plugins/site-pages';
import styles from './lists.module.css';

/** The folders of `docs/`, in the order a newcomer needs them. */
const GROUPS: readonly (readonly [folder: string, title: string])[] = [
  ['getting-started', 'Getting started'],
  ['integration', 'Integration'],
  ['frameworks', 'Frameworks'],
  ['platforms', 'Platforms'],
  ['providers', 'Providers'],
  ['api', 'API reference'],
  ['', 'About the package'],
  ['licensing', 'White-label documentation'],
];
const PAGES = [
  {to: '/', title: 'Home', description: 'What the package does and where to start.'},
  {to: '/apps/', title: 'Get the package', description: 'npm and these docs.'},
  {to: '/ecosystem/', title: 'More from Zaions', description: 'Other products by the same author.'},
  {to: '/feed/', title: 'Releases and guide updates', description: 'What changed, newest first.'},
  {to: '/white-label/', title: 'White-label builds', description: 'The package under your own npm scope.'},
  {to: '/white-label/pricing/', title: 'White-label pricing', description: 'The licence price and the request form.'},
  {to: '/white-label/updates/', title: 'White-label updates', description: 'What is included and how renewal works.'},
  {to: '/white-label/custom-work/', title: 'Custom work', description: 'Changes only one buyer needs.'},
  {to: '/white-label/license-terms/', title: 'Licence terms', description: 'The agreement in plain words.'},
  {to: '/verify-license/', title: 'Verify a licence', description: 'Check a key or a docs domain.'},
  {to: '/terms/', title: 'Terms of Service', description: 'The terms for this site and the package.'},
  {to: '/privacy/', title: 'Privacy Policy', description: 'What this site collects.'},
];

/** `/sitemap`: every page, by subject, with a filter over titles and descriptions. */
export default function Sitemap(): ReactNode {
  const {entries} = usePluginData('site-pages') as {entries: SiteEntry[]};
  const [query, setQuery] = useState('');
  const guides = entries.filter((entry) => entry.kind === 'guide');
  const groups = [...GROUPS.map(([folder, title]) => ({title, pages: guides.filter((guide) => guide.group === folder).sort((a, b) => a.title.localeCompare(b.title))})), {title: 'Other pages', pages: PAGES}];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = groups
    .map(({title, pages}) => ({title, pages: pages.filter((page) => words.every((word) => `${page.title} ${page.description}`.toLowerCase().includes(word)))}))
    .filter(({pages}) => pages.length > 0);
  return (
    <Layout title="All pages" description="Every page of the Capacitor Auth Manager documentation in one list: setup, frameworks, platforms, providers, API reference, licensing and white-label pages.">
      <main className={`container ${styles.page}`}>
        <Heading as="h1">All pages</Heading>
        <p>
          Every page of this site, by subject. Search engines read <a href="/sitemap.xml">sitemap.xml</a> instead.
        </p>
        <label className={styles.filter}>
          Find a page
          <input type="search" value={query} placeholder="For example: idToken, Android, popup" onChange={(event) => setQuery(event.target.value)} />
        </label>
        <p role="status" className={styles.status}>{shown.length === 0 ? `No page mentions "${query}" in its title or summary. Try one shorter word.` : ''}</p>
        {shown.map(({title, pages}) => (
          <section key={title}>
            <Heading as="h2">{title}</Heading>
            <ul className={styles.plain}>
              {pages.map((page) => <li key={page.to}><Link to={page.to}>{page.title}</Link><p>{page.description}</p></li>)}
            </ul>
          </section>
        ))}
      </main>
    </Layout>
  );
}
