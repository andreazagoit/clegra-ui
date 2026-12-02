"use client"

import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { EllipsisIcon } from "lucide-react"
import { cn } from "cn"

import { HeaderPill, Hint, PillItem } from "../clegra/pill"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../components/dropdown-menu"
import { useShellLink } from "./link"

/** Test hooks on an action (`data-…`), a bare attribute as `true`. */
type DataAttributes = { [key: `data-${string}`]: string | boolean | undefined }

/*
 * A PAGE'S ACTIONS in its bar (`SiteShell`'s `bar.actions`), by the pill rule: each action with words is its own pill
 * (`ActionPill`); the secondary ones a phone has no room for fold into one «⋯» (`MorePill`).
 */

const ITEM =
  "inline-flex h-(--shell-pill-item) shrink-0 items-center gap-1.5 rounded-item px-2.75 text-[0.84375rem] font-[550] whitespace-nowrap text-foreground outline-none transition-colors select-none hover:bg-(--fill) focus-visible:ring-2 focus-visible:ring-ring in-data-[header-pill=tinted]:text-primary-foreground in-data-[header-pill=tinted]:hover:bg-primary-foreground/15 [&_svg]:pointer-events-none [&_svg]:size-4.25 [&_svg]:shrink-0 max-md:w-(--shell-pill-item) max-md:justify-center max-md:px-0"

/**
 * One action as its own header pill: `tinted` for the page's one primary action, glass for the others. A link (`href`,
 * through the shell's `link`) or a button (`onClick`). Its icon and words; on a phone the icon alone, the words its
 * accessible name and tooltip.
 */
export function ActionPill({
  icon,
  label,
  href,
  onClick,
  tone = "glass",
  disabled,
  ...data
}: { icon: React.ReactNode; label: string; href?: string; onClick?: () => void; tone?: "glass" | "tinted"; disabled?: boolean } & DataAttributes) {
  const Link = useShellLink()
  const content = (
    <>
      {icon}
      <span className="min-w-0 truncate max-md:sr-only">{label}</span>
    </>
  )
  return (
    <HeaderPill tone={tone} data-action-pill="">
      {href && !disabled ? (
        <Link href={href} className={ITEM} {...data}>
          {content}
        </Link>
      ) : (
        <button type="button" disabled={disabled} onClick={onClick} className={cn(ITEM, "disabled:pointer-events-none disabled:opacity-50")} {...data}>
          {content}
        </button>
      )}
    </HeaderPill>
  )
}

/** One entry of «⋯»: a link (`href`) or an action (`onSelect`). */
export type MoreItem = { id: string; label: string; icon?: React.ReactNode; href?: string; onSelect?: () => void } & DataAttributes

const MENU_ITEM =
  "relative flex cursor-default items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-highlighted:bg-accent data-highlighted:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0"

/** «⋯» as a round header pill: a menu of actions (a page's secondary ones folded on a phone). No items: nothing. `label` names it («More»). */
export function MorePill({ label, items, ...data }: { label: string; items: MoreItem[] } & DataAttributes) {
  const Link = useShellLink()
  if (items.length === 0) return null
  return (
    <HeaderPill round>
      <DropdownMenu>
        <Hint label={label}>
          <DropdownMenuTrigger render={<PillItem icon={<EllipsisIcon aria-hidden />} aria-label={label} {...data} />} />
        </Hint>
        <DropdownMenuContent align="end" className="min-w-52">
          {items.map(({ id, label: words, icon, href, onSelect, ...itemData }) =>
            href ? (
              <MenuPrimitive.LinkItem key={id} closeOnClick render={<Link href={href} />} className={MENU_ITEM} {...itemData}>
                {icon}
                {words}
              </MenuPrimitive.LinkItem>
            ) : (
              <DropdownMenuItem key={id} onClick={() => onSelect?.()} {...itemData}>
                {icon}
                {words}
              </DropdownMenuItem>
            ),
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </HeaderPill>
  )
}
