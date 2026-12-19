/**
 * Marks links to other people's sites in the guides `nofollow`. Ours stay followed: the author's and Zaions' domains, the
 * author's GitHub, and his npm packages.
 */
const OWN_PACKAGES = /^\/(~aoneahsan|package\/capacitor-(auth-manager|biometric-authentication))$/;

interface Node {
  readonly type?: string;
  readonly tagName?: string;
  properties?: Record<string, unknown>;
  readonly children?: readonly Node[];
}

/** Whether an absolute address is somebody else's. */
export function isThirdParty(href: string): boolean {
  if (!/^https?:\/\//.test(href)) return false;
  const {hostname, pathname} = new URL(href);
  if (/(^|\.)(aoneahsan|zaions)\.com$/.test(hostname)) return false;
  if (hostname === 'github.com') return !/^\/aoneahsan(\/|$)/.test(pathname);
  return hostname !== 'www.npmjs.com' || !OWN_PACKAGES.test(pathname);
}

export default function rehypeLinkRel(): (tree: Node) => void {
  const visit = (node: Node): void => {
    const href = node.properties?.['href'];
    if (node.tagName === 'a' && typeof href === 'string' && isThirdParty(href)) {
      node.properties = {...node.properties, target: '_blank', rel: ['nofollow', 'noopener', 'noreferrer']};
    }
    node.children?.forEach(visit);
  };
  return visit;
}
