"use client"

import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { MenuIcon } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { cn } from "cn"

import type { AppAccentName } from "../brand/accents"
import { AppAccentContext, appAccentProps } from "../clegra/app-accent"
import { Avatar, AvatarFallback, AvatarImage } from "../components/avatar"
import { Button } from "../components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../components/dropdown-menu"
import { Sheet, SheetContent } from "../components/sheet"
import { useIsMobile } from "../hooks/use-mobile"
import { AppIconImage, type AppIconImageSource } from "./app-icon"
import { ShellLinkProvider, useShellLink, type ShellLinkComponent } from "./link"
import { initials } from "./model"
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

/** One entry of the person's menu: a link (`href`) or an action (`onSelect`). */
export type SiteAccountItem = {
  id: string
  label: string
  icon: ShellIcon
  href?: string
  onSelect?: () => void
  /** Drawn in the destructive colour (a sign-out is not: it loses nothing). */
  destructive?: boolean
  /** A separator above it (sign-out, after the person's pages). */
  separated?: boolean
  testId?: string
}

const MENU_ITEM =
  "relative flex cursor-default items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

/**
 * THE PERSON'S MENU, at the right of `SiteShell`'s content header (`account`): their face (the image, else the initials) and,
 * from 768 up, their name; it opens a menu with who they are (`name`, `detail`: the email) and `items` (their own
 * pages, then sign out). `label` names the trigger («Account»). The app's words, the app's links (`SiteShell`'s
 * `link`), the app's actions (`onSelect`: a sign-out is the app's to do).
 */
export function SiteAccountMenu({ name, detail, image, label, items }: { name: string; detail?: string; image?: string; label: string; items: SiteAccountItem[] }) {
  const Link = useShellLink()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" aria-label={label} title={label} data-site-account="" className="h-9 gap-2 rounded-full px-1 md:pr-3">
            <Avatar size="sm" className="size-7">
              {image ? <AvatarImage src={image} alt="" /> : null}
              <AvatarFallback className="text-[0.6875rem] font-semibold">{initials(name, detail)}</AvatarFallback>
            </Avatar>
            <span className="hidden max-w-48 truncate text-[0.8125rem] font-medium md:inline">{name}</span>
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-foreground">{name}</span>
            {detail && <span className="truncate">{detail}</span>}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        {items.map((item) => {
          const Icon = item.icon
          const content = (
            <>
              <Icon />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </>
          )
          return (
            <DropdownMenuGroup key={item.id}>
              {item.separated && <DropdownMenuSeparator />}
              {item.href ? (
                <MenuPrimitive.LinkItem closeOnClick render={<Link href={item.href} />} className={MENU_ITEM} data-testid={item.testId} data-site-account-item={item.id}>
                  {content}
                </MenuPrimitive.LinkItem>
              ) : (
                <DropdownMenuItem variant={item.destructive ? "destructive" : "default"} onClick={() => item.onSelect?.()} data-testid={item.testId} data-site-account-item={item.id}>
                  {content}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * AN APP'S OWN WEBSITE'S FRAME (owner, 2026-11-22; the content's own header, owner 2026-11-30): no bar across the
 * whole width. On the left the **sidebar** (the inner bar of Clegra's apps, `NavBar` + `NavSections`, flush to the
 * top, the left and the bottom, a hairline on its right, `--shell-sidebar` (320) on `bg-sidebar`): at its top the
 * app's tile and name (`brand`, in the 56 band), then the `sections` (the open one marked by its `active`), the
 * `footer` items and `footerExtra` pinned at the bottom. On the right the **content**: its own **header** (56, 48 on
 * a phone, on `bg-background`) with the page's name (`title`, the app's, per page) on the left and on the right the
 * site's global `actions` and the person's menu (`account`, usually a `SiteAccountMenu`); under it the **page**
 * (`children`), the only part that scrolls: the sidebar and the header stay put.
 *
 * Under 768 (the shell's phone width) the sidebar folds into a drawer from the left (240: the brand and a ✕ atop the
 * same entries; a pick, Esc or a click outside closes it, focus is kept inside while open) and the header shows a ☰
 * before the page's name, the person's face at its end. The layout is CSS only (`md:`), so the first HTML has no flash.
 *
 * The frame of the site on its own in a browser tab. Inside Clegra, Clegra draws the app's name, its rail and the
 * inner bar: there the app renders only the page, without this frame. Presentational: the app's link component is
 * `link`, every word is a prop. Needs only `@clegra/ui/styles.css` (no glass).
 */
export function SiteShell({
  link,
  accent,
  brand,
  title,
  label,
  sections,
  footer = [],
  footerExtra,
  actions,
  account,
  menuLabel,
  closeLabel,
  id = "site",
  className,
  children,
}: {
  /** The app's link component (`next/link`): every internal link of the frame. */
  link?: ShellLinkComponent
  /** The app's accent (src/brand/accents.ts): the whole site takes it (`data-app-accent`). None: Clegra's blue. */
  accent?: AppAccentName
  /** Whose site it is: atop the sidebar and atop the phone's drawer. */
  brand: SiteBrand
  /** The open page's name («Invoices»), at the left of the content's header: the app gives it for every page. */
  title: string
  /** The sidebar's landmark name («Invoices sections»), for the `aside` and its `nav`. */
  label: string
  sections: NavSection[]
  /** Pinned at the bottom of the sidebar: the app's settings. */
  footer?: NavItem[]
  /** Under the footer's items: a version line, a note. */
  footerExtra?: React.ReactNode
  /** The header's right, before the person's menu: the site's global actions (a search, a help button). */
  actions?: React.ReactNode
  /** The header's right end: the signed-in person's menu (`SiteAccountMenu`), or a «Sign in» link. */
  account?: React.ReactNode
  /** The phone's ☰ («Open menu»). */
  menuLabel: string
  /** The drawer's ✕ («Close»). */
  closeLabel: string
  /** `data-app-bar` on the sidebar (default «site»). */
  id?: string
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

  const bar = (place: "docked" | "sheet") => {
    const onNavigate = place === "sheet" ? close : undefined
    return (
      <NavBar
        id={id}
        name={brand.name}
        label={label}
        place={place}
        band={<SiteBrandMark brand={brand} onNavigate={onNavigate} />}
        onClose={place === "sheet" ? close : undefined}
        closeLabel={closeLabel}
        footer={
          footer.length > 0 || footerExtra ? (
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
              {footerExtra}
            </>
          ) : undefined
        }
      >
        <NavSections label={label} sections={sections} onNavigate={onNavigate} />
      </NavBar>
    )
  }

  // The page is not inside the drawer's dialog root: a page's own dialog is then a top-level one, with its backdrop.
  const frame = (
    <>
      <div data-site-shell="" {...tint} className={cn("flex h-svh w-full overflow-hidden bg-background text-foreground", className)}>
        {/* The docked sidebar: flush to the top, the left and the bottom, a hairline on its right; the brand atop it. */}
        <div data-site-sidebar="" className="hidden w-(--shell-sidebar) shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
          {bar("docked")}
        </div>
        <div data-site-content="" className="flex min-h-0 min-w-0 flex-1 flex-col">
          {/* The content's header: the page's name, the actions and the person; it never scrolls away. */}
          <header data-site-header="" className="flex h-12 shrink-0 items-center gap-1.5 px-2 md:h-(--shell-sidebar-band) md:gap-2 md:px-(--shell-gutter)">
            <Button
              ref={menuRef}
              size="icon-sm"
              variant="ghost"
              aria-label={menuLabel}
              title={menuLabel}
              aria-haspopup="dialog"
              aria-controls={drawerId}
              aria-expanded={open}
              data-site-menu=""
              className="md:hidden"
              onClick={() => setOpen(true)}
            >
              <MenuIcon />
            </Button>
            <p data-site-title="" className="min-w-0 flex-1 truncate text-[0.9375rem] font-semibold md:text-[1.0625rem]">
              {title}
            </p>
            {(actions || account) && (
              <div data-site-header-end="" className="flex shrink-0 items-center gap-1.5 md:gap-2">
                {actions}
                {account}
              </div>
            )}
          </header>
          <div data-site-main="" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overscroll-contain">
            {children}
          </div>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          id={drawerId}
          finalFocus={menuRef}
          aria-label={label}
          data-site-drawer=""
          {...tint}
          className="flex flex-col gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground data-[side=left]:w-60 data-[side=left]:max-w-[85vw]"
        >
          {bar("sheet")}
        </SheetContent>
      </Sheet>
    </>
  )

  return <ShellLinkProvider link={link}>{accent ? <AppAccentContext accent={accent}>{frame}</AppAccentContext> : frame}</ShellLinkProvider>
}
