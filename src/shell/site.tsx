"use client"

import { ChevronLeftIcon, MenuIcon } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { cn } from "cn"

import type { AppAccentName } from "../brand/accents"
import { AppAccentContext, appAccentProps } from "../clegra/app-accent"
import { HeaderPill, Hint, PillItem } from "../clegra/pill"
import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Sheet, SheetContent } from "../components/sheet"
import { useIsMobile } from "../hooks/use-mobile"
import { AppIconImage, type AppIconImageSource } from "./app-icon"
import { ShellLinkProvider, useShellLink, type ShellLinkComponent } from "./link"
import { initials, type SiteStackEntry } from "./model"
import { NavBar, NavLink, NavSections } from "./nav"
import type { NavItem, NavSection, ShellIcon } from "./types"

/** Whose site it is, atop the sidebar (and atop the phone's drawer): the app's tile and name. */
export type SiteBrand = {
  name: string
  /** Where the name goes (the site's home). None: the name is not a link. */
  href?: string
  /** Drawn in a 28 tile on the app's accent. */
  icon?: ShellIcon
  /** The app's own icon image (Apple's format, masked by `AppIconImage`), in place of `icon`. */
  image?: AppIconImageSource
}

/**
 * One action of the page's bar: its `content` (a pill, or a group of pills) and where it goes on a phone: `leading`
 * (on the left, before the title) or `trailing` (on the right). From 768 up every action is on the right, in the
 * order declared. An action whose content shows nothing (an app's empty slot) folds away.
 */
export type SiteBarAction = { id: string; place: "leading" | "trailing"; content: React.ReactNode }

/**
 * THE PAGE'S BAR, atop the page (sticky): EITHER the page's name (`SiteShell`'s `title`) OR, on a page that has one, its
 * `search`, plus its `actions`. From 768 up: the title or the search on the left, every action on the right. On a
 * phone: the ☰ (with a sidebar) and the `leading` actions on the left, the title centred, the `trailing` actions on
 * the right; the search moves to a bar at the bottom of the screen. `searchRef` is the search's element, for an app
 * whose pages draw their search into it through a portal (`search` empty then; `searchRef` alone says the page has a
 * search). `actionsLabel` names the actions' group («Page actions»).
 */
export type SiteBar = {
  search?: React.ReactNode
  searchRef?: React.Ref<HTMLDivElement>
  actions?: SiteBarAction[]
  actionsLabel?: string
}

/** The sidebar: whose site it is (`brand`, atop it and atop the phone's drawer), its `sections`, the `footer` items and `footerExtra` pinned at the bottom. */
export type SiteSidebar = {
  brand: SiteBrand
  /** The sidebar's landmark name («Invoices sections»), for the `aside` and its `nav`. */
  label: string
  sections: NavSection[]
  /** Pinned at the bottom of the sidebar: the app's settings. */
  footer?: NavItem[]
  /** Under the footer's items: a version line, a note. */
  footerExtra?: React.ReactNode
  /** The phone's ☰ that opens it as a drawer («Open menu»). */
  menuLabel: string
  /** The drawer's ✕ («Close»). */
  closeLabel: string
  /** `data-app-bar` on the sidebar (default «site»). */
  id?: string
}

/** The aside: a secondary column of the page beside its main content (a record's summary, a settings page's own menu). */
export type SiteAside = {
  content: React.ReactNode
  /** Where it sits: `end` (the right, the default) or `start` (the left). On a phone it stacks: `start` above the main content, `end` under it. */
  side?: "start" | "end"
  /** The aside's landmark name («Summary»). */
  label: string
}

/** The brand's tile and name; a link to `href` when there is one. */
function SiteBrandMark({ brand, onNavigate }: { brand: SiteBrand; onNavigate?: () => void }) {
  const Link = useShellLink()
  const Icon = brand.icon
  const content = (
    <>
      {brand.image ? (
        <AppIconImage image={brand.image} className="size-7" />
      ) : Icon ? (
        <span aria-hidden className="inline-flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-app-accent text-app-accent-foreground [&_svg]:size-4">
          <Icon />
        </span>
      ) : null}
      <span className="min-w-0 truncate">{brand.name}</span>
    </>
  )
  const look = "flex min-w-0 items-center gap-2.5 rounded-nav text-[0.9375rem] font-semibold text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
  if (!brand.href) return <span data-site-brand="" className={look}>{content}</span>
  return (
    <Link href={brand.href} data-site-brand="" onClick={() => onNavigate?.()} className={look}>
      {content}
    </Link>
  )
}

/**
 * THE PERSON, first in `SiteShell`'s bar (`bar.lead`): their face (the image, else the initials) as a round header pill,
 * a link to their own page (`href`: who they are, their settings, signing out). `label` names it («Account»), with its
 * tooltip; `detail` (the email) helps the initials when the name is empty.
 */
export function SiteAccountPill({ name, detail, image, href, label, current = false }: { name: string; detail?: string; image?: string; href: string; label: string; current?: boolean }) {
  const Link = useShellLink()
  return (
    <HeaderPill round data-site-account-pill="">
      <Hint label={label}>
        <Link
          href={href}
          aria-label={label}
          aria-current={current ? "page" : undefined}
          data-site-account=""
          data-set={current ? "" : undefined}
          className="inline-flex size-(--shell-pill-item) shrink-0 items-center justify-center rounded-item outline-none transition-colors hover:bg-(--fill) focus-visible:ring-2 focus-visible:ring-ring data-set:bg-(--fill-strong)"
        >
          <Avatar size="sm" className="size-7">
            {image ? <AvatarImage src={image} alt="" /> : null}
            <AvatarFallback className="text-[0.6875rem] font-semibold">{initials(name, detail)}</AvatarFallback>
          </Avatar>
        </Link>
      </Hint>
    </HeaderPill>
  )
}

/** «‹ Quotes»: back one level of the navigation stack, a link to the previous page with its title. */
function SiteBackPill({ entry, label }: { entry: SiteStackEntry; label?: string }) {
  const Link = useShellLink()
  return (
    <HeaderPill data-site-back-pill="" className="min-w-0 md:order-0">
      <Link
        href={entry.href}
        aria-label={label ? `${label} ${entry.title}` : undefined}
        data-site-back=""
        className="inline-flex h-(--shell-pill-item) min-w-0 items-center gap-1 rounded-item pr-2.75 pl-1.5 text-[0.84375rem] font-[550] whitespace-nowrap text-foreground outline-none transition-colors hover:bg-(--fill) focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ChevronLeftIcon aria-hidden className="size-4.25 shrink-0" />
        <span className="max-w-28 truncate md:max-w-48">{entry.title}</span>
      </Link>
    </HeaderPill>
  )
}

/** A part of the bar that folds away while nothing in it shows (a page the router keeps hidden still has its portal there, with `display: none`). */
const FOLDS = "[&:not(:has(>:not([style*='display:_none'])))]:hidden"

/**
 * THE PAGE'S CONTAINER, the frame of an app's own website (owner, 2026-11-22; the bar, owner 2026-12-02): it wraps the
 * page. An optional **sidebar** on the left (`sidebar`: the inner bar of Clegra's apps, `NavBar` + `NavSections`, flush
 * to the top, the left and the bottom, a hairline on its right, `--shell-sidebar` (320) on `bg-sidebar`: the app's tile
 * and name in the 56 band, the sections, the footer); on a phone it folds into a drawer from the left (240; a pick,
 * Esc or a click outside closes it, focus kept inside while open), opened by the ☰ that starts the bar. On the right
 * the page, the only part that scrolls, with no header over it: at its top the page's **bar** (`bar`, `SiteBar`:
 * the title or the search, and the actions, leading or trailing), then the page's content (`children`) with the gutter
 * on both sides, `full` width (the default: lists, records with tables) or `contained` (a centred readable column,
 * `--shell-column`: forms, settings, text). An optional `aside` beside the main content (`start` or `end`, sticky while
 * the page scrolls; on a phone stacked). `fill` makes the page exactly the content's height, for a page whose own part
 * scrolls inside (a list's table); otherwise the page grows and scrolls. No back button and no trail: the sidebar is
 * the way back. The layout is CSS only (`md:`, 768), so the first HTML has no flash.
 *
 * The frame of the site on its own in a browser tab. Inside Clegra, Clegra draws the app's name, its rail and the
 * inner bar: there the app renders only the page, without this frame. Presentational: the app's link component is
 * `link`, every word is a prop. Needs `@clegra/ui/styles.css` and `glass.css` (the bar's pills).
 */
export function SiteShell({
  link,
  accent,
  sidebar,
  title,
  bar,
  stack = [],
  backLabel,
  width = "full",
  aside,
  fill = false,
  className,
  children,
}: {
  /** The app's link component (`next/link`): every internal link of the frame. */
  link?: ShellLinkComponent
  /** The app's accent (src/brand/accents.ts): the whole site takes it (`data-app-accent`). None: Clegra's blue. */
  accent?: AppAccentName
  /** The sidebar (`SiteSidebar`). None: the page alone, no ☰. */
  sidebar?: SiteSidebar
  /** The open page's name («Invoices», «Invoice 2026-041»), in the bar when the page has no search: the app gives it for every page. */
  title: string
  /** The page's bar (`SiteBar`): the search, if the page has one, and the actions. */
  bar?: SiteBar
  /**
   * The navigation stack under this page, root first (`stackOf` builds it from the app's parent resolver). Empty or
   * none: a section's root (☰ on a phone). Otherwise the bar starts with «‹ the last entry's title», a link back one level.
   */
  stack?: SiteStackEntry[]
  /** The back link's accessible name before the page's title («Back to»: «Back to Quotes»). */
  backLabel?: string
  /** The page's width: `full` (the whole width with the gutter, the default) or `contained` (a centred readable column). */
  width?: "full" | "contained"
  /** A secondary column beside the main content, in either width. */
  aside?: SiteAside
  /** The page is exactly the content's height (its own part scrolls inside, a list's table); otherwise it grows and scrolls. */
  fill?: boolean
  className?: string
  /** The page. */
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const phone = useIsMobile()
  const drawerId = useId()
  const menuRef = useRef<HTMLButtonElement>(null)
  // Widened past the phone's width with the drawer open: the docked sidebar is back, the drawer goes.
  useEffect(() => {
    if (!phone) setOpen(false)
  }, [phone])
  const tint = accent ? appAccentProps(accent) : {}
  const close = () => setOpen(false)
  const searching = bar?.search !== undefined || bar?.searchRef !== undefined
  const actions = bar?.actions ?? []
  const back = stack.at(-1)

  // The bar's height, for the aside to stick under it.
  const barRef = useRef<HTMLDivElement>(null)
  const [barHeight, setBarHeight] = useState(0)
  useEffect(() => {
    const target = barRef.current
    if (!target || !aside) return
    const observer = new ResizeObserver(() => setBarHeight(target.offsetHeight))
    observer.observe(target)
    return () => observer.disconnect()
  }, [aside])

  // The aside: on a phone stacked (`start` above the main content, `end` under it), from 768 up a sticky column.
  const asideColumn = aside && (
    <aside
      aria-label={aside.label}
      data-site-aside={aside.side ?? "end"}
      className="flex w-full min-w-0 flex-col gap-5 md:sticky md:top-[calc(var(--site-bar-height)+0.5rem)] md:w-(--shell-aside) md:shrink-0"
    >
      {aside.content}
    </aside>
  )

  const nav = (side: SiteSidebar, place: "docked" | "sheet") => {
    const onNavigate = place === "sheet" ? close : undefined
    const footer = side.footer ?? []
    return (
      <NavBar
        id={side.id ?? "site"}
        name={side.brand.name}
        label={side.label}
        place={place}
        band={<SiteBrandMark brand={side.brand} onNavigate={onNavigate} />}
        onClose={place === "sheet" ? close : undefined}
        closeLabel={side.closeLabel}
        footer={
          footer.length > 0 || side.footerExtra ? (
            <>
              {footer.length > 0 && (
                <ul className="flex flex-col gap-0.5">
                  {footer.map((item) => (
                    <li key={item.id}>
                      <NavLink item={item} onNavigate={onNavigate} />
                    </li>
                  ))}
                </ul>
              )}
              {side.footerExtra}
            </>
          ) : undefined
        }
      >
        <NavSections label={side.label} sections={side.sections} onNavigate={onNavigate} />
      </NavBar>
    )
  }

  // One action, drawn once: on a phone inside its side's group, from 768 up a direct item of the bar (the groups are
  // `display: contents`) ordered as declared, after the title or the search.
  const action = (item: SiteBarAction) => (
    <div key={item.id} data-site-action={item.id} data-site-action-place={item.place} style={{ order: actions.indexOf(item) + 1 }} className={cn("flex shrink-0 items-center gap-2", FOLDS)}>
      {item.content}
    </div>
  )

  // The page is not inside the drawer's dialog root: a page's own dialog is then a top-level one, with its backdrop.
  const frame = (
    <>
      <div data-site-shell="" {...tint} className={cn("flex h-svh w-full overflow-hidden bg-background text-foreground", className)}>
        {sidebar && (
          // The docked sidebar: flush to the top, the left and the bottom, a hairline on its right; the brand atop it.
          <div data-site-sidebar="" className="hidden w-(--shell-sidebar) shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
            {nav(sidebar, "docked")}
          </div>
        )}
        <div data-site-content="" className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div data-site-main="" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            {/* The page's bar. A phone: three columns (leading, the title centred in the room between, trailing). From 768 up: one row, the title or the search, then every action. */}
            <div
              ref={barRef}
              data-site-bar=""
              className="sticky top-0 z-20 grid min-h-14 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 bg-background/90 px-(--shell-gutter) py-2 md:flex md:backdrop-blur-sm"
            >
              <div data-site-bar-leading="" className="col-start-1 flex min-w-0 items-center justify-start gap-2 md:contents">
                {back ? (
                  // A pushed page: back one level, in the ☰'s place on a phone, before the title from 768 up.
                  <SiteBackPill entry={back} label={backLabel} />
                ) : sidebar && (
                  <HeaderPill round data-site-menu-pill="" className="md:hidden">
                    <Hint label={sidebar.menuLabel}>
                      <PillItem
                        ref={menuRef}
                        icon={<MenuIcon aria-hidden />}
                        aria-label={sidebar.menuLabel}
                        aria-haspopup="dialog"
                        aria-controls={drawerId}
                        aria-expanded={open}
                        data-site-menu=""
                        onClick={() => setOpen(true)}
                      />
                    </Hint>
                  </HeaderPill>
                )}
                {actions.filter((item) => item.place === "leading").map(action)}
              </div>
              {searching ? (
                // The search: from 768 up in the title's place; on a phone a bar at the bottom of the screen.
                <div
                  ref={bar?.searchRef}
                  data-site-bar-search=""
                  className="z-20 flex min-w-0 items-center gap-2 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:bg-background/90 max-md:px-(--shell-gutter) max-md:pt-2 max-md:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-md:backdrop-blur-sm md:order-0 md:mr-auto"
                >
                  {bar?.search}
                </div>
              ) : (
                <h1 data-site-title="" className="col-start-2 min-w-0 truncate text-center text-[0.9375rem] font-semibold md:order-0 md:mr-auto md:px-1 md:text-left md:text-[1.0625rem]">
                  {title}
                </h1>
              )}
              <div role="group" aria-label={bar?.actionsLabel} data-site-bar-trailing="" className="col-start-3 flex min-w-0 items-center justify-end gap-2 md:contents">
                {actions.filter((item) => item.place === "trailing").map(action)}
              </div>
            </div>
            <div
              data-site-page=""
              style={{ "--site-bar-height": `${barHeight}px` } as React.CSSProperties}
              data-site-width={width}
              className={cn(
                "flex w-full min-w-0 flex-1 flex-col gap-5 px-(--shell-gutter) pt-2",
                fill ? "min-h-0 pb-(--shell-gutter)" : "pb-10",
                // The phone's search bar at the bottom covers the page's end: room for it.
                searching && "max-md:pb-20",
                width === "contained" &&
                  (aside ? "mx-auto max-w-[calc(var(--shell-column)+var(--shell-aside)+1.25rem+2*var(--shell-gutter))]" : "mx-auto max-w-[calc(var(--shell-column)+2*var(--shell-gutter))]"),
                aside && "md:flex-row md:items-start",
              )}
            >
              {aside?.side === "start" && asideColumn}
              <div data-site-page-main="" className={cn("@container flex w-full min-w-0 flex-1 flex-col gap-5", fill && "min-h-0 self-stretch")}>
                {children}
              </div>
              {aside && aside.side !== "start" && asideColumn}
            </div>
          </div>
        </div>
      </div>
      {sidebar && (
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent
            side="left"
            showCloseButton={false}
            id={drawerId}
            finalFocus={menuRef}
            aria-label={sidebar.label}
            data-site-drawer=""
            {...tint}
            className="flex flex-col gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground data-[side=left]:w-60 data-[side=left]:max-w-[85vw]"
          >
            {nav(sidebar, "sheet")}
          </SheetContent>
        </Sheet>
      )}
    </>
  )

  return <ShellLinkProvider link={link}>{accent ? <AppAccentContext accent={accent}>{frame}</AppAccentContext> : frame}</ShellLinkProvider>
}
