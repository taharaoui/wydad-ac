import { isExternal, type MenuNode } from './navigation-config';

/**
 * Features taken off the public site while each is finished on its own branch (docs/features/).
 * Their addresses send visitors to the home page with a temporary redirect (middleware.ts), and
 * every menu drops the links to them, the CMS ones included (getNavigation), so no navigation row
 * has to be deleted from the database. Bringing a feature back empties its list.
 *
 * A path covers everything below it (/live covers /live/watch/…). An entry with a # is an anchor on
 * a page that stays: it is hidden from menus, never redirected.
 *
 * One list per feature, kept apart by a comment line, so restoring one feature never touches the
 * lines of another.
 */
export const RETIRED: Record<string, readonly string[]> = {
  // Wydad Live: feature/wydad-live
  wydad_live: ['/live'],

  // Member login: feature/member-login
  member_login: ['/profile'],

  // Ultras: feature/fans-ultras
  ultras: ['/fans#ultras'],

  // Historic subscribers: feature/historic-subscribers
  historic_subscribers: ['/fans#historic-members'],

  // Other sports: feature/other-sports
  other_sports: [
    '/sections/swimming',
    '/sections/handball',
    '/sections/boxing',
    '/sections/fencing',
    '/coming-soon/swimming',
    '/coming-soon/water-polo',
    '/coming-soon/table-tennis',
    '/coming-soon/boxing',
    '/coming-soon/fencing',
  ],
};

export function retiredMatcher(entries: readonly string[]) {
  const paths = entries.filter((e) => !e.includes('#'));
  const anchors = new Set(entries.filter((e) => e.includes('#')));
  const underPath = (path: string) => paths.some((p) => path === p || path.startsWith(`${p}/`));
  return {
    /** A menu link to a retired page or anchor */
    link: (href: string) => !isExternal(href) && (anchors.has(href) || underPath(href.split(/[?#]/)[0] || '/')),
    /** A request path, without its locale prefix, that redirects home */
    path: underPath,
  };
}

export const retired = retiredMatcher(Object.values(RETIRED).flat());

/** The menu without links to retired features; a level whose links have all gone leaves too */
export function pruneMenu(nodes: MenuNode[], isRetired: (href: string) => boolean = retired.link): MenuNode[] {
  return nodes.flatMap((node) => {
    if (node.href && isRetired(node.href)) return [];
    if (!node.children) return [node];
    const children = pruneMenu(node.children, isRetired);
    if (children.length === 0 && !node.href) return [];
    return [{ ...node, children }];
  });
}

/** `/fr/live/x` → { locale: 'fr', path: '/live/x' }; no locale prefix → { path } */
export function splitLocale(pathname: string, locales: readonly string[]): { locale?: string; path: string } {
  const [first, ...rest] = pathname.split('/').filter(Boolean);
  if (first && locales.includes(first)) return { locale: first, path: `/${rest.join('/')}` };
  return { path: pathname || '/' };
}
