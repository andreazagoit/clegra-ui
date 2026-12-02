/**
 * @clegra/ui/shell — the parts of an app's frame that every app shares: an app's own website (`SiteShell`), the inner
 * bar (`NavBar`, `NavSections`, `NavLink`, `SectionsPill`), the page's column and heading (`ShellPage`,
 * `PageHeading`), the apps' icon (`AppIconImage`), the counters, the shortcuts (`Keys`, `ShortcutsDialog`), the
 * header's pills and the surfaces, the link provider. docs/guide.md has the API.
 * Web only. Presentational only: no router (the app's link component comes in as `link`), no data, no i18n (every
 * word is a prop).
 *
 * ```tsx
 * <SiteShell
 *   link={Link}
 *   sidebar={{ brand, label, sections, footer?, footerExtra?, menuLabel, closeLabel }}  // optional
 *   title="Ordini"                                // the page's name, in the bar when it has no search
 *   bar={{ search?, actions: [{ id, place: "leading" | "trailing", content }] }}
 *   stack={stackOf(pathname, parentOf)}           // the pages under this one: «‹ Ordini» on a record
 * >
 *   <ShellPage title="Ordini" description=…>{cards}</ShellPage>
 * </SiteShell>
 * ```
 *
 * - `SiteShell`: the page's container on an app's own website: an optional sidebar (a drawer on a phone, opened by
 *   the bar's ☰), the page's bar (the title or the search, the actions: from 768 up all on the right in order; on a
 *   phone leading left, the title centred, trailing right, the search at the bottom), the page, which alone scrolls.
 *   Test hooks `data-site-shell`, `data-site-sidebar`, `data-site-bar`, `data-site-bar-leading`, `data-site-title`,
 *   `data-site-bar-search`, `data-site-bar-trailing`, `data-site-action`, `data-site-menu`, `data-site-account`,
 *   `data-site-drawer`. Needs `styles.css` and `glass.css`.
 * - `ShellPage` / `PageHeading`: the page's column (`contained` 960, or `full`) and its heading (26/700, a status, a
 *   line of context, the page's own controls), content that scrolls away: never a title band.
 * - `NavItem` = `{ id, label, href, icon, active?, badge?, description?, shortcut?, tooltip?, external?, testId?,
 *   data? }`, `NavSection` = `{ id, label?, items }`: an inner bar's entries (34 high, radius 10); with keys (or a
 *   tooltip) an entry has a tooltip showing them.
 * - Shortcuts are what the platform writes («⌥1», «⌘J») or a sequence (`["G", "H"]`): `ShortcutKeysValue`. The app
 *   listens for them; the shell shows them (tooltips, `ShortcutsDialog`).
 * - The header's parts (`HeaderGroup`, `HeaderPill`, `PillItem`, `PillDivider`, `Hint`, `ShortcutKeys`) and the
 *   surfaces (`FloatingPanel`, `ScrollEdge`) and `SegmentedControl` are re-exported here from
 *   `@clegra/ui/clegra/pill`, `@clegra/ui/clegra/surface` and `@clegra/ui/clegra/segmented` (they need `@clegra/ui/glass.css` after `styles.css`).
 */
export { NavBar, NavLink, NavSections, SectionsPill } from "./nav"
export { PageHeading, ShellPage } from "./page"
export { ActionPill, MorePill, type MoreItem } from "./actions"
export { SiteAccountPill, SiteShell, type SiteAside, type SiteBar, type SiteBarAction, type SiteBrand, type SiteSidebar } from "./site"
export { APP_ICON_MASK, AppIconImage, type AppIconImageSource } from "./app-icon"
export { CountBadge } from "./badge"
export { Keys } from "./keys"
export { ShortcutsDialog, type ShortcutGroup } from "./shortcuts"
export { HeaderGroup, HeaderPill, Hint, PillDivider, PillItem, ShortcutKeys, type PillItemProps } from "../clegra/pill"
export { FloatingPanel, ScrollEdge } from "../clegra/surface"
export { SegmentedControl, type SegmentedItem } from "../clegra/segmented"
export { ShellLinkProvider, useShellLink, type ShellLinkComponent } from "./link"
export { countLabel, initials, isCurrentPath, stackOf, type SiteStackEntry } from "./model"
export type { DataAttributes, NavItem, NavSection, ShellIcon, ShortcutKeysValue } from "./types"
