import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import {lineFor, MAIN_PRODUCTS, type EcosystemProduct} from '@site/src/data/products';
import styles from './styles.module.css';

/** One row per product: its name, the design choice a developer would notice, and its address. `guides` also links its documentation. */
export function ProductRows({products, guides = false}: {readonly products: readonly EcosystemProduct[]; readonly guides?: boolean}): ReactNode {
  return (
    <ul className={styles.rows}>
      {products.map((product) => {
        const name = product.visitName ?? product.name;
        return (
          <li key={product.id} className={styles.row}>
            <Heading as="h3" className={styles.name}>{product.name}</Heading>
            <p className={styles.line}>{lineFor(product)}</p>
            <p className={styles.links}>
              <Link href={product.liveUrl}>Visit {name}</Link>
              {guides && product.docsUrl !== undefined ? <Link href={product.docsUrl}>{name} documentation</Link> : null}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** "More from Zaions", above the footer on every page. */
export default function EcosystemBand(): ReactNode {
  return (
    <aside className={`ecosystem-band ${styles.band}`} aria-labelledby="more-from-zaions">
      <div className="container">
        <Heading as="h2" id="more-from-zaions" className={styles.heading}>More from Zaions</Heading>
        <p className={styles.lead}>
          Other software by the author of this package. None of it is needed to use capacitor-auth-manager. Each line is the design choice we think another developer would ask about.
        </p>
        <ProductRows products={MAIN_PRODUCTS} />
        <p className={styles.all}><Link to="/ecosystem">See all products from Zaions</Link></p>
      </div>
    </aside>
  );
}
