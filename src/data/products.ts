import roster from './products.roster.json';
import lines from './products.lines.json';

/**
 * The other products Zaions makes, for the band above the footer and for `/ecosystem`. Each line is this site's own
 * wording: the design choice another developer would notice, since these pages are read by developers.
 */
export interface EcosystemProduct {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly liveUrl: string;
  /** The name on the button, when the product's own name would read oddly there. */
  readonly visitName?: string;
  readonly docsUrl?: string;
  /** One of the main products: in the band, and first on the page. */
  readonly main?: boolean;
}

const LINES: Readonly<Record<string, string>> = lines;

export const PRODUCTS: readonly EcosystemProduct[] = roster.products;
export const MAIN_PRODUCTS = PRODUCTS.filter((product) => product.main === true);
export const OTHER_PRODUCTS = PRODUCTS.filter((product) => product.main !== true);

/** This site's line about a product. A product without one stops the build. */
export function lineFor(product: EcosystemProduct): string {
  const line = LINES[product.id];
  if (line === undefined) throw new Error(`src/data/products.lines.json has no line for ${product.id}`);
  return line;
}

