/**
 * The shell's pure rules (no React): what the rail, the nav and the face show,
 * the same for every app that uses `@clegra/ui/shell`. `model.test.ts` checks them.
 */

/** A count as the badges write it: «3», or «99+» past that. */
export const countLabel = (n: number) => (n > 99 ? "99+" : String(n))

/** «Anna Rossi» → «AR»; «anna@prova.test» → «A»; nothing → «?». */
export const initials = (name: string, email = "") =>
  (name.trim() || email.trim())
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => [...part][0]?.toUpperCase() ?? "")
    .join("") || "?"

/**
 * Is `href` the place at `pathname`? Its sub-pages too, except a root (`/`)
 * that is only itself. Query and hash are ignored.
 */
export function isCurrentPath(pathname: string, href: string) {
  const path = href.split(/[?#]/)[0] || "/"
  if (path === "/") return pathname === "/"
  return pathname === path || pathname.startsWith(`${path}/`)
}

/** A page of the navigation stack: its name and its address. */
export type SiteStackEntry = { title: string; href: string }

/**
 * The navigation stack under a page, root first (`SiteShell`'s `stack`), from the app's own parent resolver: `parentOf`
 * gives a page's parent (a record's list, a form's record) or null for a section's root. A section's root has an empty
 * stack; each pushed page one more level. A cycle in the resolver stops at the first repeat.
 */
export function stackOf(href: string, parentOf: (href: string) => SiteStackEntry | null): SiteStackEntry[] {
  const stack: SiteStackEntry[] = []
  const seen = new Set([href])
  for (let parent = parentOf(href); parent && !seen.has(parent.href); parent = parentOf(parent.href)) {
    seen.add(parent.href)
    stack.unshift(parent)
  }
  return stack
}
