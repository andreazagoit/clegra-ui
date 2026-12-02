import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { ReceiptIcon, SettingsIcon, UsersIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { createElement as h } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { ActionPill, MorePill, SiteAccountPill, SiteShell, stackOf, type SiteSidebar, type SiteStackEntry } from "./index"

const sidebar: SiteSidebar = {
  brand: { name: "Invoices", icon: ReceiptIcon, href: "/" },
  label: "Invoices sections",
  sections: [
    { id: "main", items: [{ id: "invoices", label: "Invoices", href: "/invoices", icon: ReceiptIcon, active: true }] },
    { id: "people", label: "People", items: [{ id: "customers", label: "Customers", href: "/customers", icon: UsersIcon }] },
  ],
  footer: [{ id: "settings", label: "Settings", href: "/settings", icon: SettingsIcon }],
  footerExtra: h("p", { "data-probe-version": "" }, "Version 1.0"),
  menuLabel: "Open menu",
  closeLabel: "Close",
}

// An app's own website in its container, as the first HTML: the docked sidebar with the brand (CSS hides it on a
// phone), the page's bar with its title and actions (the person leading, a page action trailing), the drawer not drawn.
const page = (props: Record<string, unknown> = {}) =>
  renderToStaticMarkup(
    h(SiteShell, {
      sidebar,
      title: "Open invoices",
      bar: {
        actions: [
          { id: "account", place: "leading", content: h(SiteAccountPill, { name: "Ada Example", detail: "ada@example.test", href: "/account", label: "Account" }) },
          { id: "new", place: "trailing", content: h("button", { "data-probe-action": "" }, "New invoice") },
        ],
        actionsLabel: "Page actions",
      },
      children: h("main", { "data-probe-page": "" }, "Page"),
      ...props,
    }),
  )

const tag = (html: string, hook: string) => html.match(new RegExp(`<[a-z0-9]+[^>]*${hook}=""[^>]*>`))?.[0] ?? ""

describe("SiteShell: an app's page container", () => {
  test("the sidebar: the brand, the sections, the open one, the settings and the extra at the bottom", () => {
    const html = page()
    assert.match(html, /data-site-shell=""/)
    assert.match(html, /data-site-sidebar=""/)
    assert.match(html, /<aside aria-label="Invoices sections" data-app-bar="site" data-app-bar-place="docked"/)
    assert.match(html, /href="\/invoices" aria-current="page"/)
    assert.doesNotMatch(html, /href="\/customers" aria-current/)
    assert.match(html, />People</)
    assert.match(html, /href="\/settings"/)
    assert.match(html, /data-probe-version=""/)
    assert.equal(html.match(/data-site-brand=""/g)?.length, 1)
  })

  test("no header: the bar tops the scrolling page; the title, the person leading, the action trailing", () => {
    const html = page()
    assert.doesNotMatch(html, /data-site-header/)
    assert.match(tag(html, "data-site-bar"), /class="sticky top-0/)
    assert.ok(html.indexOf("data-site-main") < html.indexOf("data-site-bar=") && html.indexOf("data-site-bar=") < html.indexOf("data-site-page="), "the bar tops the scrolling page")
    assert.match(html, /<h1 data-site-title=""[^>]*>Open invoices<\/h1>/)
    const account = html.match(/<a[^>]*data-site-account=""[^>]*>[\s\S]*?<\/a>/)?.[0] ?? ""
    assert.match(account, /href="\/account"/)
    assert.match(account, /aria-label="Account"/)
    assert.match(account, />AE</)
    // A phone: ☰ and the leading actions, the title, the trailing actions; from 768 up the groups dissolve and the actions follow the title in their order.
    const order = ["data-site-bar-leading", "data-site-menu", 'data-site-action="account"', "data-site-title", "data-site-bar-trailing", 'data-site-action="new"']
    for (let i = 1; i < order.length; i++) assert.ok(html.indexOf(order[i - 1]) < html.indexOf(order[i]), `${order[i - 1]} before ${order[i]}`)
    assert.match(tag(html, "data-site-bar-leading"), /md:contents/)
    assert.match(tag(html, "data-site-bar-trailing"), /role="group" aria-label="Page actions"/)
    assert.match(tag(html, "data-site-bar-trailing"), /md:contents/)
    assert.match(html, /data-site-action="account"[^>]*style="order:1"/)
    assert.match(html, /data-site-action="new"[^>]*style="order:2"/)
    assert.match(tag(html, "data-site-title"), /text-center[^"]*md:text-left/)
  })

  test("a page with a search: no title; the search in the bar from 768 up, at the bottom on a phone, with room for it", () => {
    const html = page({ bar: { search: h("input", { "data-probe-search": "" }) } })
    assert.doesNotMatch(html, /data-site-title/)
    assert.match(html, /data-site-bar-search=""[^>]*><input data-probe-search=""/)
    assert.match(tag(html, "data-site-bar-search"), /max-md:fixed max-md:inset-x-0 max-md:bottom-0/)
    assert.match(tag(html, "data-site-page"), /max-md:pb-20/)
    assert.doesNotMatch(tag(page(), "data-site-page"), /max-md:pb-20/)
  })

  test("the phone's ☰: a round pill naming the drawer it opens, closed at first; the drawer is not in the first HTML", () => {
    const html = page()
    assert.match(tag(html, "data-site-menu-pill"), /md:hidden/)
    const menu = html.match(/<button[^>]*data-site-menu=""[^>]*>/)?.[0] ?? ""
    assert.match(menu, /aria-label="Open menu"/)
    assert.match(menu, /aria-expanded="false"/)
    assert.match(menu, /aria-controls="[^"]+"/)
    assert.match(menu, /aria-haspopup="dialog"/)
    assert.doesNotMatch(html, /data-site-drawer/)
  })

  test("a pushed page: «‹ the previous page» replaces the ☰ and leads; a root page has the ☰", () => {
    const html = page({ title: "Invoice 2026-041", stack: [{ title: "Invoices", href: "/invoices" }], backLabel: "Back to" })
    assert.doesNotMatch(html, /data-site-menu/)
    const back = html.match(/<a[^>]*data-site-back=""[^>]*>[\s\S]*?<\/a>/)?.[0] ?? ""
    assert.match(back, /href="\/invoices"/)
    assert.match(back, /aria-label="Back to Invoices"/)
    assert.match(back, />Invoices<\/span>/)
    assert.match(tag(html, "data-site-back-pill"), /md:order-0/)
    assert.ok(html.indexOf("data-site-back") < html.indexOf('data-site-action="account"'), "back comes before the leading actions")
    assert.ok(html.indexOf("data-site-back") < html.indexOf("data-site-title"), "back comes before the title")
    assert.doesNotMatch(page({ stack: [] }), /data-site-back/)
    assert.match(page({ stack: [] }), /data-site-menu=""/)
  })

  test("stackOf: the app's parent resolver, root first; a section's root has none; a cycle stops", () => {
    const pages: Record<string, SiteStackEntry | null> = { "/invoices": null, "/invoices/41": { title: "Invoices", href: "/invoices" }, "/invoices/41/edit": { title: "Invoice 41", href: "/invoices/41" } }
    const parentOf = (href: string) => pages[href] ?? null
    assert.deepEqual(stackOf("/invoices", parentOf), [])
    assert.deepEqual(stackOf("/invoices/41/edit", parentOf), [{ title: "Invoices", href: "/invoices" }, { title: "Invoice 41", href: "/invoices/41" }])
    assert.deepEqual(stackOf("/a", (href) => (href === "/a" ? { title: "B", href: "/b" } : { title: "A", href: "/a" })), [{ title: "B", href: "/b" }])
  })

  test("ActionPill: its own pill, a link or a button, the words hidden on a phone but named; MorePill: «⋯», nothing when empty", () => {
    const link = renderToStaticMarkup(h(ActionPill, { icon: h("svg"), label: "New invoice", href: "/invoices/new", tone: "tinted", "data-probe": "" }))
    assert.match(link, /data-header-pill="tinted"/)
    assert.match(link, /<a href="\/invoices\/new"[^>]*data-probe=""/)
    assert.match(link, /max-md:sr-only">New invoice</)
    assert.match(renderToStaticMarkup(h(ActionPill, { icon: h("svg"), label: "Export", onClick: () => {} })), /<button type="button"/)
    assert.equal(renderToStaticMarkup(h(MorePill, { label: "More", items: [] })), "")
    assert.match(renderToStaticMarkup(h(MorePill, { label: "More", items: [{ id: "a", label: "Export", href: "/x" }] })), /aria-label="More"/)
  })

  test("without a sidebar: the page alone, no ☰", () => {
    const html = page({ sidebar: undefined })
    assert.doesNotMatch(html, /data-site-sidebar|data-site-menu|data-site-brand/)
    assert.match(html, /data-site-title=""/)
  })

  test("the page is not inside the drawer's dialog root: a page's dialog is a top-level one, with its own backdrop", () => {
    // Base UI draws a dialog's backdrop only when the dialog is not nested in another one. A dialog part outside any
    // root throws; inside the drawer's root (the page wrapped in the `Sheet`) it would render.
    const shell = (children: React.ReactNode) => renderToStaticMarkup(h(SiteShell, { sidebar, title: "Invoices", children }))
    assert.throws(() => shell(h(DialogPrimitive.Trigger, null, "New invoice")), /must be used within <Dialog\.Root>/)
    // A page's own dialog, with its trigger, draws as usual.
    assert.match(shell(h(DialogPrimitive.Root, null, h(DialogPrimitive.Trigger, { "data-probe-dialog": "" } as DialogPrimitive.Trigger.Props, "New invoice"))), /data-probe-dialog=""[^>]*aria-haspopup="dialog"|aria-haspopup="dialog"[^>]*data-probe-dialog=""/)
  })

  test("an accent marks the whole site; none, Clegra's blue", () => {
    assert.match(page({ accent: "green" }), /data-site-shell="" data-app-accent="green"/)
    assert.doesNotMatch(page(), /data-app-accent/)
  })

  test("the page's width: full by default, contained on demand", () => {
    const full = page()
    assert.match(full, /data-site-page=""[^>]*data-site-width="full"/)
    assert.doesNotMatch(tag(full, "data-site-page"), /max-w-/)
    assert.match(tag(page({ width: "contained" }), "data-site-page"), /data-site-width="contained"[^>]*max-w-\[calc\(var\(--shell-column\)/)
  })

  test("an aside beside the main content, in either width: after it at the end, before it at the start", () => {
    const end = page({ aside: { label: "Summary", content: h("p", { "data-probe-aside": "" }, "Totals") } })
    assert.match(end, /<aside aria-label="Summary" data-site-aside="end"/)
    assert.ok(end.indexOf("data-site-page-main") < end.indexOf('data-site-aside="end"'), "the aside follows the main content")
    const start = page({ width: "contained", aside: { label: "Settings", side: "start", content: h("p", null, "Menu") } })
    assert.match(start, /<aside aria-label="Settings" data-site-aside="start"/)
    assert.ok(start.indexOf('data-site-aside="start"') < start.indexOf("data-site-page-main"), "a start aside comes first")
    assert.doesNotMatch(page(), /data-site-aside/)
  })

  test("fill: the page is the content's height, its own part scrolling inside", () => {
    assert.match(tag(page({ fill: true }), "data-site-page"), /min-h-0/)
    assert.doesNotMatch(tag(page(), "data-site-page"), /min-h-0/)
  })
})
