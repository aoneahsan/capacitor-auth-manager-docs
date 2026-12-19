import {platformHref} from './platforms';

/**
 * Who makes the package and what it is, as one JSON-LD graph on every page. The ids are the ones the author's own sites
 * use, so a search or answer engine can join the pages into one picture.
 */
const PERSON_ID = 'https://aoneahsan.com/#person';
const ORGANIZATION_ID = 'https://zaions.com/#organization';
const REPOSITORY = 'https://github.com/aoneahsan/capacitor-auth-manager';

/** The package's page on its author's site. The footer links it on every page. */
export const PROJECT_PAGE = 'https://aoneahsan.com/ecosystem/capacitor-auth-manager';

/**
 * The site-wide graph.
 *
 * @param siteUrl - this site's origin
 * @param version - the package version these pages describe
 * @returns the JSON-LD object for the page head
 */
export function publisherGraph(siteUrl: string, version: string): Record<string, unknown> {
  const npm = platformHref('npm');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: 'Ahsan Mahmood',
        url: 'https://aoneahsan.com/',
        sameAs: [
          'https://github.com/aoneahsan',
          'https://www.linkedin.com/in/aoneahsan/',
          'https://www.npmjs.com/~aoneahsan',
          'https://www.upwork.com/freelancers/aoneahsan',
          'https://orcid.org/0009-0006-2311-8687',
        ],
        worksFor: {'@id': ORGANIZATION_ID},
      },
      {'@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Zaions', url: 'https://zaions.com/', founder: {'@id': PERSON_ID}},
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: 'Capacitor Auth Manager Docs',
        url: `${siteUrl}/`,
        inLanguage: 'en',
        about: {'@id': `${siteUrl}/#package`},
        publisher: {'@id': ORGANIZATION_ID},
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${siteUrl}/#package`,
        name: 'capacitor-auth-manager',
        url: npm,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Web, Android, iOS',
        softwareVersion: version,
        image: `${siteUrl}/img/social-card.png`,
        description: 'One Google sign-in call for Capacitor apps and the web, with adapters for React, Vue and Angular. Google is the only provider switched on in version 4.',
        license: 'https://opensource.org/licenses/MIT',
        softwareHelp: {'@id': `${siteUrl}/#website`},
        author: {'@id': PERSON_ID},
        publisher: {'@id': ORGANIZATION_ID},
        sameAs: [npm, REPOSITORY, PROJECT_PAGE],
        offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD', url: npm},
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': `${siteUrl}/#source`,
        name: 'capacitor-auth-manager',
        codeRepository: REPOSITORY,
        programmingLanguage: 'TypeScript',
        runtimePlatform: 'Web, Android, iOS',
        license: 'https://opensource.org/licenses/MIT',
        author: {'@id': PERSON_ID},
        targetProduct: {'@id': `${siteUrl}/#package`},
      },
    ],
  };
}
