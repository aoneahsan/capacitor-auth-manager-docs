import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {ProductRows} from '@site/src/components/Ecosystem';
import {lineFor, MAIN_PRODUCTS, OTHER_PRODUCTS, PRODUCTS} from '@site/src/data/products';
import styles from './lists.module.css';

const list = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'More from Zaions',
  itemListElement: PRODUCTS.map((product, i) => {
    const base = {name: product.visitName ?? product.name, url: product.liveUrl, description: lineFor(product)};
    return {
      '@type': 'ListItem',
      position: i + 1,
      item: product.kind === 'person'
        ? {'@type': 'WebSite', ...base, about: {'@id': 'https://aoneahsan.com/#person'}}
        : {'@type': 'SoftwareApplication', ...base, publisher: {'@id': 'https://zaions.com/#organization'}},
    };
  }),
};

/** `/ecosystem`: every other product by the package's author, with its site and its documentation. */
export default function Ecosystem(): ReactNode {
  return (
    <Layout title="Other products by the same author" description="Apps, packages and tools from the author of capacitor-auth-manager, each with its most telling design choice and a link to its site and docs.">
      <Head><script type="application/ld+json">{JSON.stringify(list)}</script></Head>
      <main className={`container ${styles.page}`}>
        <Heading as="h1">More from Zaions</Heading>
        <p>
          capacitor-auth-manager came out of building real apps, and several of them are below. You need none of them to use
          the package. If you are building with Capacitor, <a href="#packages">Strata Storage</a> and Native Update are the two
          closest to it. To go back to sign-in, open the <Link to="/getting-started/quick-start">quick start</Link>.
        </p>
        <Heading as="h2">Main products</Heading>
        <ProductRows products={MAIN_PRODUCTS} guides />
        <Heading as="h2" id="packages" className="margin-top--lg">Packages and smaller apps</Heading>
        <ProductRows products={OTHER_PRODUCTS} guides />
      </main>
    </Layout>
  );
}
