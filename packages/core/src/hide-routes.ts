/**
 * Hard-hide pathnames for the companion (compose / sign / upload / ink…).
 * Unmount — do not opacity-hide. Hosts supply product patterns.
 */

export type HideRoutePatterns = {
  exact?: readonly string[];
  prefixes?: readonly string[];
};

export type HideRouteMatcher = (pathname: string | null | undefined) => boolean;

/** Build a pathname denylist matcher. */
export function createHideRouteMatcher(patterns: HideRoutePatterns): HideRouteMatcher {
  const exact = new Set(patterns.exact ?? []);
  const prefixes = [...(patterns.prefixes ?? [])];
  return (pathname) => {
    if (!pathname) return false;
    if (exact.has(pathname)) return true;
    return prefixes.some((p) => pathname.startsWith(p));
  };
}

/**
 * Convenience: true when the companion must not mount on this pathname.
 * Pass host patterns (never bake product routes into the bird package).
 */
export function isCompanionHiddenRoute(
  pathname: string | null | undefined,
  patterns: HideRoutePatterns,
): boolean {
  return createHideRouteMatcher(patterns)(pathname);
}

/**
 * Example patterns used by ParrotMail (for host glue / tests).
 * Other products should define their own denylist.
 */
export const EXAMPLE_HIDE_ROUTE_PATTERNS: HideRoutePatterns = {
  exact: ['/send', '/sign', '/get-signature', '/voice/send'],
  prefixes: ['/send/', '/sign/', '/get-signature/', '/voice/send/', '/manage/'],
};

/** Exported for docs / tests — denylist as glob-ish path patterns. */
export const EXAMPLE_HIDE_ROUTE_PATTERN_LIST = [
  '/send',
  '/send/*',
  '/sign',
  '/sign/*',
  '/get-signature',
  '/get-signature/*',
  '/voice/send',
  '/voice/send/*',
  '/manage/*',
] as const;
