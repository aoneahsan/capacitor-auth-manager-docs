/**
 * Data for `/feed` and `/sitemap`, and the `/feed.xml` file itself. Every entry comes from the pages: a guide is dated by
 * the last commit that changed it, and a release by its heading in the changelog. Nothing is dated by the build.
 */
import {execFileSync} from 'node:child_process';
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import type {LoadContext, Plugin} from '@docusaurus/types';

const SKIPPED = new Set(['MANUAL-TASKS.md', 'PACKAGES.md', 'story', 'click-dummy', 'search-consoles']);
const FEED_LIMIT = 50;
const FEED_TITLE = 'Capacitor Auth Manager: releases and guide updates';
const FEED_TEXT = 'New versions of capacitor-auth-manager and the guides that changed, newest first.';

export interface SiteEntry {
  readonly title: string;
  readonly description: string;
  /** Root-relative, with its trailing slash, and an anchor for a release. */
  readonly to: string;
  /** `YYYY-MM-DD`. */
  readonly date: string;
  readonly kind: 'release' | 'guide';
  /** The folder a guide sits in. */
  readonly group: string;
}

const field = (source: string, name: string): string => new RegExp(`^${name}: (.+)$`, 'm').exec(source)?.[1]?.trim().replace(/^(['"])(.*)\1$/, '$2') ?? '';
const plain = (markdown: string): string => markdown.replace(/`/g, '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s+/g, ' ').trim();

function markdownFiles(dir: string): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    if (SKIPPED.has(entry.name)) return [];
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(full);
    return /\.mdx?$/.test(entry.name) ? [full] : [];
  });
}

/** The day a page last changed. An uncommitted page stops the build: it would have no honest date. */
function changedOn(file: string, siteDir: string): string {
  const date = execFileSync('git', ['log', '-1', '--date=short-local', '--format=%cd', '--', file], {cwd: siteDir, encoding: 'utf8', env: {...process.env, TZ: 'UTC'}}).trim();
  if (date === '') throw new Error(`${path.relative(siteDir, file)} has no commit, so it has no date. Commit it, then build.`);
  return date;
}

/** One entry per version in the changelog. Its text is the first sentence under the heading. */
function releases(changelog: string): SiteEntry[] {
  return [...changelog.matchAll(/^## \[([\d.]+)\] — (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map(([, version = '', date = '', body = '']) => {
    const first = body.split(/\n\s*\n/).map((block) => block.trim()).find((block) => block !== '' && !block.startsWith('#')) ?? '';
    const line = plain(first.split(/\n(?=[-*] )/)[0]?.replace(/^[-*>] /, '') ?? '');
    return {
      title: `Version ${version}`,
      description: /^.+?[.!?](?=\s|$)/.exec(line)?.[0] ?? line,
      to: `/changelog/#${`${version} — ${date}`.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s/g, '-')}`,
      date,
      kind: 'release',
      group: 'Releases',
    };
  });
}

/** Every release and guide, newest first. */
export function readEntries(siteDir: string): SiteEntry[] {
  const docs = path.join(siteDir, 'docs');
  const guides = markdownFiles(docs).map((file): SiteEntry => {
    const source = readFileSync(file, 'utf8');
    const relative = path.relative(docs, file).split(path.sep).join('/').replace(/\.mdx?$/, '');
    return {
      title: field(source, 'title'),
      description: field(source, 'description'),
      to: `${field(source, 'slug') || `/${relative}`}/`,
      date: changedOn(file, siteDir),
      kind: 'guide',
      group: relative.includes('/') ? relative.split('/')[0] ?? '' : '',
    };
  });
  return [...releases(readFileSync(path.join(docs, 'changelog.md'), 'utf8')), ...guides]
    .sort((a, b) => b.date.localeCompare(a.date) || a.kind.localeCompare(b.kind) * -1 || a.to.localeCompare(b.to));
}

const xml = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function rss(entries: readonly SiteEntry[], siteUrl: string): string {
  const day = (date: string): string => new Date(`${date}T00:00:00Z`).toUTCString();
  const items = entries.map((entry) => {
    const link = xml(siteUrl + entry.to);
    return `    <item>
      <title>${xml(entry.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="${String(entry.kind === 'release')}">${entry.kind === 'release' ? link : `${link}?changed=${entry.date}`}</guid>
      <pubDate>${day(entry.date)}</pubDate>
      <description>${xml(entry.description)}</description>
    </item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${FEED_TITLE}</title>
    <link>${siteUrl}/feed/</link>
    <description>${FEED_TEXT}</description>
    <language>en</language>
    <lastBuildDate>${day(entries[0]?.date ?? '')}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`;
}

export default function sitePages({siteDir, siteConfig}: LoadContext): Plugin {
  return {
    name: 'site-pages',
    loadContent: async () => readEntries(siteDir),
    async contentLoaded({content, actions}) {
      actions.setGlobalData({entries: content as SiteEntry[]});
    },
    injectHtmlTags: () => ({
      headTags: [{tagName: 'link', attributes: {rel: 'alternate', type: 'application/rss+xml', title: FEED_TITLE, href: `${siteConfig.url}/feed.xml`}}],
    }),
    async postBuild({content, outDir}) {
      writeFileSync(path.join(outDir, 'feed.xml'), rss((content as SiteEntry[]).slice(0, FEED_LIMIT), siteConfig.url));
    },
  };
}
