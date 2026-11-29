/** Action / menu injection — product IA stays in the host. */

export type CompanionMode = 'guest' | 'signed-in';

export type CompanionMenuItem = {
  /** Stable id for React keys (defaults to href or label). */
  id?: string;
  href?: string;
  label: string;
  /** Optional group label for screen readers. */
  group?: string;
  /** Optional badge (e.g. waiting count). */
  badge?: number | string;
  /** Custom select handler; if omitted and href is set, `onNavigate` is used. */
  onSelect?: () => void;
};

export type CompanionMenuContext = {
  mode: CompanionMode;
  /** Current pathname when the host provides one (for soft reordering). */
  pathname?: string | null;
};

export type GetMenuItems = (ctx: CompanionMenuContext) => CompanionMenuItem[];

export type ActionProvider = {
  getMenuItems: GetMenuItems;
};

export function resolveMenuItems(
  props: { getMenuItems?: GetMenuItems; actionProvider?: ActionProvider },
  ctx: CompanionMenuContext,
): CompanionMenuItem[] {
  const fn = props.getMenuItems ?? props.actionProvider?.getMenuItems;
  return fn ? fn(ctx) : [];
}
