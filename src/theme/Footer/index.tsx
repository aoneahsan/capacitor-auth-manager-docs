import type {ReactNode} from 'react';
import {useLocation} from '@docusaurus/router';
import OriginalFooter from '@theme-original/Footer';
import EcosystemBand from '@site/src/components/Ecosystem';

/** The site footer with "More from Zaions" above it on every page but `/ecosystem`, which is that list in full. */
export default function Footer(): ReactNode {
  const {pathname} = useLocation();
  return (
    <>
      {/\/ecosystem\/?$/.test(pathname) ? null : <EcosystemBand />}
      <OriginalFooter />
    </>
  );
}
