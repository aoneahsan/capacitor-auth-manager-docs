/**
 * The search contract over the built site. `yarn build` runs it last, on the files GitHub Pages will serve, so a page that
 * breaks it is never published. It is its own step because Docusaurus runs every plugin's `postBuild` at once.
 *
 * Run it alone with `yarn seo:contract`.
 */
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import path from 'node:path';

const SITE = 'https://capacitor-auth-manager-docs.aoneahsan.com';
const NPM = 'https://www.npmjs.com/package/capacitor-auth-manager';
const PROJECT_PAGE = 'https://aoneahsan.com/ecosystem/capacitor-auth-manager';
const ROOT = path.resolve(import.meta.dirname, '..');
const BUILD = path.join(ROOT, 'build');
const PROFILE_HOSTS = ['github.com', 'www.linkedin.com', 'www.npmjs.com', 'www.upwork.com', 'orcid.org'];
const HOME_MIN_WORDS = 500;
/** Own words every provider, framework, platform and API page must have: five-word runs found on no other page. */
const GUIDE_MIN_OWN = 120;
/** Other pages that must link to a guide, beside the menus. */
const MIN_INBOUND = 2;
/** The page a buyer sees after a request: it has no content of its own, and is the one page kept out of the sitemap. */
const UNLISTED = new Set(['/white-label/thank-you/']);

type Json = Record<string, unknown>;
interface Page {
  readonly route: string;
  readonly html: string;
  /** The page's own part: no menus, no band, no footer. */
  readonly main: string;
  readonly graph: readonly Json[];
}

const problems: string[] = [];
const fail = (where: string, what: string): void => void problems.push(`${where}: ${what}`);
const roster = JSON.parse(readFileSync(path.join(ROOT, 'src/data/products.roster.json'), 'utf8')) as {
  products: {liveUrl: string; docsUrl?: string; main?: boolean}[];
};

const decode = (text: string): string =>
  text.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const textOf = (html: string): string =>
  decode(html.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/** The minifier drops quotes it does not need, so an attribute is read with or without them. */
const attr = (tag: string, name: string): string | undefined => {
  const match = new RegExp(`\\s${name}=(?:"([^"]*)"|([^\\s">]+))`, 'i').exec(tag);
  const value = match?.[1] ?? match?.[2];
  return value === undefined ? undefined : decode(value);
};
const anchors = (html: string): string[] => html.match(/<a\b[^>]*>/gi) ?? [];
const isRedirect = (html: string): boolean => /http-equiv=["']?refresh/i.test(html);

const OWN_ADDRESSES = new Set(roster.products.flatMap((product) => [product.liveUrl, product.docsUrl ?? product.liveUrl]));
/** Whether an address is one of ours: a followed link. Everybody else's carries `nofollow`. */
function isOurs(href: string): boolean {
  const url = new URL(href);
  if (/(^|\.)(aoneahsan|zaions)\.com$/.test(url.hostname) || OWN_ADDRESSES.has(href) || href === NPM) return true;
  if (url.hostname === 'github.com') return /^\/aoneahsan(\/|$)/.test(url.pathname);
  return /^https:\/\/www\.(npmjs\.com\/(~aoneahsan|package\/capacitor-(auth-manager|biometric-authentication)(\?.*)?)|linkedin\.com\/in\/aoneahsan\/)$/.test(href);
}

function graphOf(html: string, where: string): Json[] {
  return [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap(([, json = '']) => {
    try {
      const data = JSON.parse(json) as Json;
      return Array.isArray(data['@graph']) ? (data['@graph'] as Json[]) : [data];
    } catch {
      fail(where, 'a JSON-LD block does not parse');
      return [];
    }
  });
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name === 'index.html' ? [full] : [];
  });
}

/** The checks every page passes. */
function checkPage({route, html, main, graph}: Page): void {
  const titles = [...html.matchAll(/<title[^>]*>([^<]*)<\/title>/g)].map(([, title = '']) => decode(title));
  if (titles.length !== 1) fail(route, `${String(titles.length)} titles`);
  if ((titles[0]?.length ?? 0) > 70) fail(route, `title of ${String(titles[0]?.length)} characters`);
  if ((html.match(/<meta[^>]+name=["']?description["'\s]/g) ?? []).length !== 1) fail(route, 'not exactly one description');
  if ((main.match(/<h1\b/g) ?? []).length + (route === '/' ? (html.match(/<h1\b/g) ?? []).length : 0) !== 1) fail(route, 'not exactly one main heading');
  const canonicals = html.match(/<link[^>]+rel=["']?canonical["'\s][^>]*>/g) ?? [];
  if (canonicals.length !== 1 || attr(canonicals[0] ?? '', 'href') !== `${SITE}${route}`) fail(route, 'the canonical is not its own slashed address');
  if (/<meta[^>]+name=["']?robots["']?[^>]+noindex/i.test(html) && !UNLISTED.has(route)) fail(route, 'noindex on a public page');
  if (!html.includes(`${SITE}/feed.xml`)) fail(route, 'does not announce the feed');
  if (/og:image"?[^>]*\.svg/.test(html)) fail(route, 'its preview image is an SVG, which previews do not draw');

  const node = (id: string): Json | undefined => graph.find((entry) => entry['@id'] === id);
  const profiles = (node('https://aoneahsan.com/#person')?.['sameAs'] ?? []) as string[];
  if (!PROFILE_HOSTS.every((host) => profiles.some((url) => url.startsWith(`https://${host}/`)))) fail(route, 'the author lacks one of the five profiles');
  if (node('https://zaions.com/#organization') === undefined) fail(route, 'no Zaions Organization');
  if ((node(`${SITE}/#package`)?.['offers'] as Json | undefined)?.['price'] !== '0') fail(route, 'the package does not carry its price');

  const links = anchors(html.replace(/<script\b[\s\S]*?<\/script>/gi, ''));
  const band = /<aside class="ecosystem-band[\s\S]*?<\/aside>/.exec(html)?.[0];
  if (route !== '/ecosystem/') {
    const listed = anchors(band ?? '').map((tag) => attr(tag, 'href')).filter((href) => href?.startsWith('https:'));
    const wanted = roster.products.filter((product) => product.main === true).map((product) => product.liveUrl);
    if (listed.join() !== wanted.join()) fail(route, 'the band does not list the main products in order');
    else if (html.lastIndexOf('<footer') < html.indexOf(band ?? '')) fail(route, 'the band is not before the footer');
  }
  for (const href of [PROJECT_PAGE, NPM, '/ecosystem/', '/feed/', '/sitemap/']) if (!links.some((tag) => attr(tag, 'href') === href)) fail(route, `no link to ${href}`);
  for (const tag of links) {
    const href = attr(tag, 'href') ?? '';
    if (!/^https?:/.test(href)) continue;
    const nofollow = /nofollow/.test(attr(tag, 'rel') ?? '');
    if (isOurs(href) === nofollow) fail(route, `${href} is ${nofollow ? 'ours and not followed' : "somebody else's and followed"}`);
  }
}

/** The front page: enough words, the parts a newcomer needs, and questions that are on the page as written. */
function checkHome(home: Page): void {
  const text = textOf(home.main);
  if (text.split(' ').length < HOME_MIN_WORDS) fail('/', `${String(text.split(' ').length)} words`);
  for (const heading of ['Start here', 'Popular guides']) if (!text.includes(heading)) fail('/', `no "${heading}"`);
  if (!/<time datetime=["']?\d{4}-\d{2}-\d{2}/i.test(home.main)) fail('/', 'no visible last-updated date');
  const questions = (home.graph.find((node) => node['@type'] === 'FAQPage')?.['mainEntity'] ?? []) as {name: string; acceptedAnswer: {text: string}}[];
  if (questions.length < 4) fail('/', 'fewer than four questions');
  for (const {name, acceptedAnswer} of questions) if (!text.includes(name) || !text.includes(acceptedAnswer.text)) fail('/', `"${name}" is in the data and not on the page`);
}

/** Each guide says something no other page says, and is linked from the text of at least two others. */
function checkGuides(pages: readonly Page[]): void {
  const runs = new Map(pages.map(({route, main}) => {
    const words = textOf(main).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
    return [route, new Set(words.slice(0, -4).map((_, i) => words.slice(i, i + 5).join(' ')))];
  }));
  const seen = new Map<string, number>();
  for (const own of runs.values()) for (const run of own) seen.set(run, (seen.get(run) ?? 0) + 1);
  for (const {route} of pages.filter((page) => /^\/(api|frameworks|getting-started|platforms|providers)\//.test(page.route))) {
    const own = [...runs.get(route) ?? []].filter((run) => seen.get(run) === 1).length;
    if (own < GUIDE_MIN_OWN) fail(route, `only ${String(own)} runs of its own (want ${String(GUIDE_MIN_OWN)})`);
    const from = pages.filter((page) => !['/sitemap/', '/feed/', route].includes(page.route) && anchors(page.main).some((tag) => (attr(tag, 'href') ?? '').split('#')[0] === route));
    if (from.length < MIN_INBOUND) fail(route, `linked from ${String(from.length)} other pages`);
  }
}

/** The feed is well formed, dated, newest first, and every link and anchor in it exists. */
function checkFeed(pages: readonly Page[]): void {
  const file = path.join(BUILD, 'feed.xml');
  if (!existsSync(file)) return fail('/feed.xml', 'missing');
  const feed = readFileSync(file, 'utf8');
  const items = feed.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  if (items.length < 20 || items.length > 50) fail('/feed.xml', `${String(items.length)} items`);
  if (/&(?!amp;|lt;|gt;|quot;)/.test(feed)) fail('/feed.xml', 'a bare ampersand');
  const value = (item: string, name: string): string => decode(new RegExp(`<${name}[^>]*>([^<]*)</${name}>`).exec(item)?.[1] ?? '');
  const dates = items.map((item) => Date.parse(value(item, 'pubDate')));
  if (dates.some((date, i) => Number.isNaN(date) || date > (dates[i - 1] ?? Infinity) || date > Date.now())) fail('/feed.xml', 'the dates are missing, out of order or in the future');
  if (new Set(items.map((item) => value(item, 'guid'))).size !== items.length) fail('/feed.xml', 'two items share an id');
  for (const item of items) {
    const [address = '', anchor] = value(item, 'link').split('#');
    const page = pages.find(({route}) => `${SITE}${route}` === address);
    if (page === undefined) fail('/feed.xml', `${address} is not a page`);
    else if (anchor !== undefined && attr(page.html.match(new RegExp(`<h2[^>]+id=["']?${anchor}["'\\s>]`))?.[0] ?? '', 'id') === undefined) fail('/feed.xml', `no heading #${anchor}`);
    if (value(item, 'title') === '' || value(item, 'description') === '') fail('/feed.xml', `${address} has no title or summary`);
  }
}

const pages = htmlFiles(BUILD).flatMap((file): Page[] => {
  const html = readFileSync(file, 'utf8');
  if (isRedirect(html)) return [];
  const route = `/${path.relative(BUILD, path.dirname(file)).split(path.sep).join('/')}/`.replace('//', '/');
  const main = /<article\b[\s\S]*<\/article>/.exec(html.includes('theme-doc-markdown') ? html : '')?.[0] ?? /<main\b[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
  return [{route, html, main, graph: graphOf(html, route)}];
});
pages.forEach(checkPage);
const titles = pages.map(({html}) => /<title[^>]*>([^<]*)/.exec(html)?.[1] ?? '');
titles.forEach((title, i) => titles.indexOf(title) !== i && fail(pages[i]?.route ?? '', `shares its title: ${title}`));
const home = pages.find(({route}) => route === '/');
if (home === undefined) fail('/', 'no page');
else checkHome(home);
checkGuides(pages);
checkFeed(pages);

const sitemap = readFileSync(path.join(BUILD, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc = '']) => loc.slice(SITE.length));
const actual = pages.map(({route}) => route).filter((route) => !UNLISTED.has(route));
for (const route of listed) if (!actual.includes(route)) fail(route, 'in the sitemap, and not a page');
for (const route of actual) if (!listed.includes(route)) fail(route, 'a page that is not in the sitemap');
if ((sitemap.match(/<lastmod>/g) ?? []).length !== listed.length) fail('/sitemap.xml', 'an address has no date');
const overview = pages.find(({route}) => route === '/sitemap/')?.main ?? '';
for (const route of actual) if (!['/sitemap/', '/licensing/'].includes(route) && !anchors(overview).some((tag) => attr(tag, 'href') === route)) fail('/sitemap/', `does not list ${route}`);
for (const name of readdirSync(path.join(BUILD, 'assets', 'js')).filter((file) => file.endsWith('.js'))) {
  if (/\/home\/|production-projects|finalization-record/.test(readFileSync(path.join(BUILD, 'assets', 'js', name), 'utf8'))) fail(name, 'carries a private path');
}

if (problems.length > 0) {
  process.stderr.write(`SEO contract: ${String(problems.length)} problem(s)\n${problems.slice(0, 80).join('\n')}\n`);
  process.exit(1);
}
process.stdout.write(`SEO contract: ${String(pages.length)} pages and the feed pass\n`);
