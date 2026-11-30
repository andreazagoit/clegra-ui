import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { KeyRoundIcon, LogOutIcon, ReceiptIcon, SettingsIcon, UsersIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { createElement as h } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SiteAccountMenu, SiteShell } from "./index"

// An app's own website on its frame, as the first HTML: the docked sidebar with the brand (CSS hides it on a phone), the content's header with the page's name and the person, the drawer not drawn.
const page = (accent?: "green") =>
  renderToStaticMarkup(
    h(SiteShell, {
      accent,
      brand: { name: "Invoices", icon: ReceiptIcon, href: "/" },
      title: "Open invoices",
      label: "Invoices sections",
      sections: [
        { id: "main", items: [{ id: "invoices", label: "Invoices", href: "/invoices", icon: ReceiptIcon, active: true }] },
        { id: "people", label: "People", items: [{ id: "customers", label: "Customers", href: "/customers", icon: UsersIcon }] },
      ],
      footer: [{ id: "settings", label: "Settings", href: "/settings", icon: SettingsIcon }],
      footerExtra: h("p", { "data-probe-version": "" }, "Version 1.0"),
      actions: h("button", { "data-probe-action": "" }, "Help"),
      account: h(SiteAccountMenu, {
        name: "Ada Example",
        detail: "ada@example.test",
        label: "Account",
        items: [
          { id: "password", label: "Change password", href: "/password", icon: KeyRoundIcon },
          { id: "sign-out", label: "Sign out", icon: LogOutIcon, separated: true, onSelect: () => {} },
        ],
      }),
      menuLabel: "Open menu",
      closeLabel: "Close",
      children: h("main", { "data-probe-page": "" }, "Page"),
    }),
  )

describe("SiteShell: an app's website with its sidebar", () => {
  test("the sidebar: the brand, the sections, the open one, the settings and the extra at the bottom", () => {
    const html = page()
    assert.match(html, /data-site-shell=""/)
    assert.match(html, /data-site-sidebar=""/)
    assert.match(html, /<aside aria-label="Invoices sections" data-app-bar="site" data-app-bar-place="docked"/)
    assert.match(html, /<nav aria-label="Invoices sections"/)
    assert.match(html, /href="\/invoices" aria-current="page"/)
    assert.doesNotMatch(html, /href="\/customers" aria-current/)
    assert.match(html, />People</)
    assert.match(html, /href="\/settings"/)
    assert.match(html, /data-probe-version=""/)
    assert.match(html, /data-probe-page=""/)
  })

  test("the sidebar carries the brand; the content's header the page's name, the actions and the person's menu", () => {
    const html = page()
    const sidebar = html.match(/<div[^>]*data-site-sidebar=""[\s\S]*?<\/aside>/)?.[0]
    assert.ok(sidebar, "the sidebar is drawn")
    assert.match(sidebar, /data-site-brand=""/)
    assert.match(sidebar, />Invoices</)
    const header = html.match(/<header[^>]*data-site-header=""[\s\S]*?<\/header>/)?.[0]
    assert.ok(header, "the content's header is drawn")
    assert.doesNotMatch(header, /data-site-brand/)
    assert.match(header, /data-site-title=""[^>]*>Open invoices</)
    assert.match(header, /data-site-menu=""/)
    assert.match(header, /data-probe-action=""/)
    const account = header.match(/<button[^>]*data-site-account=""[^>]*>[\s\S]*?<\/button>/)?.[0]
    assert.ok(account, "the person's menu is in the header")
    assert.match(account, /aria-label="Account"/)
    assert.match(account, />AE</)
    assert.match(account, />Ada Example</)
    // The sidebar, then the content: its header above the page, which alone scrolls.
    assert.ok(html.indexOf("data-site-sidebar") < html.indexOf("data-site-content"), "the sidebar comes before the content")
    assert.ok(html.indexOf("data-site-header") < html.indexOf("data-site-main"), "the header comes before the page")
    assert.match(html, /data-site-main="" class="[^"]*overflow-y-auto/)
    assert.doesNotMatch(html, /data-site-navbar/)
    assert.equal(html.match(/data-site-brand=""/g)?.length, 1)
  })

  test("without actions or a person, the header has the page's name only", () => {
    const html = renderToStaticMarkup(h(SiteShell, { brand: { name: "Invoices" }, title: "Invoices", label: "Invoices sections", sections: [], menuLabel: "Open menu", closeLabel: "Close", children: null }))
    assert.match(html, /data-site-header=""/)
    assert.match(html, /data-site-title=""[^>]*>Invoices</)
    assert.doesNotMatch(html, /data-site-header-end/)
  })

  test("the phone's ☰: names the drawer it opens, closed at first; the drawer is not in the first HTML", () => {
    const html = page()
    const menu = html.match(/<button[^>]*data-site-menu=""[^>]*>/)?.[0]
    assert.ok(menu, "the ☰ is drawn")
    assert.match(menu, /aria-label="Open menu"/)
    assert.match(menu, /aria-expanded="false"/)
    assert.match(menu, /aria-controls="[^"]+"/)
    assert.match(menu, /aria-haspopup="dialog"/)
    assert.doesNotMatch(html, /data-site-drawer/)
  })

  test("the page is not inside the drawer's dialog root: a page's dialog is a top-level one, with its own backdrop", () => {
    // Base UI draws a dialog's backdrop only when the dialog is not nested in another one. A dialog part outside any
    // root throws; inside the drawer's root (the page wrapped in the `Sheet`) it would render.
    const shell = (children: React.ReactNode) =>
      renderToStaticMarkup(h(SiteShell, { brand: { name: "Invoices" }, title: "Invoices", label: "Invoices sections", sections: [], menuLabel: "Open menu", closeLabel: "Close", children }))
    assert.throws(() => shell(h(DialogPrimitive.Trigger, null, "New invoice")), /must be used within <Dialog\.Root>/)
    // A page's own dialog, with its trigger, draws as usual.
    assert.match(shell(h(DialogPrimitive.Root, null, h(DialogPrimitive.Trigger, { "data-probe-dialog": "" } as DialogPrimitive.Trigger.Props, "New invoice"))), /data-probe-dialog=""[^>]*aria-haspopup="dialog"|aria-haspopup="dialog"[^>]*data-probe-dialog=""/)
  })

  test("an accent marks the whole site; none, Clegra's blue", () => {
    assert.match(page("green"), /data-site-shell="" data-app-accent="green"/)
    assert.doesNotMatch(page(), /data-app-accent/)
  })
})
