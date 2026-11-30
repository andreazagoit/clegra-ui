import assert from "node:assert/strict"
import { describe, test } from "node:test"

import { KeyRoundIcon, LogOutIcon, ReceiptIcon, SettingsIcon, UsersIcon } from "lucide-react"
import { createElement as h } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { SiteAccountMenu, SiteShell } from "./index"

// An app's own website on its frame, as the first HTML: the navbar on top, the docked sidebar under it (CSS hides it on a phone), the drawer not drawn.
const page = (accent?: "green") =>
  renderToStaticMarkup(
    h(SiteShell, {
      accent,
      brand: { name: "Invoices", icon: ReceiptIcon, href: "/" },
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

  test("the navbar on top: the brand, the actions and the person's menu; the sidebar and the page under it", () => {
    const html = page()
    const navbar = html.match(/<header[^>]*data-site-navbar=""[\s\S]*?<\/header>/)?.[0]
    assert.ok(navbar, "the navbar is drawn")
    assert.ok(html.indexOf("data-site-navbar") < html.indexOf("data-site-sidebar"), "the navbar comes before the sidebar")
    assert.ok(html.indexOf("data-site-sidebar") < html.indexOf("data-site-main"), "the sidebar comes before the page")
    assert.match(navbar, /data-site-brand=""/)
    assert.match(navbar, /data-site-menu=""/)
    assert.match(navbar, /data-probe-action=""/)
    const account = navbar.match(/<button[^>]*data-site-account=""[^>]*>[\s\S]*?<\/button>/)?.[0]
    assert.ok(account, "the person's menu is in the navbar")
    assert.match(account, /aria-label="Account"/)
    assert.match(account, />AE</)
    assert.match(account, />Ada Example</)
    // Whose site it is is said once: the docked sidebar has no band of its own.
    assert.equal(html.match(/data-site-brand=""/g)?.length, 1)
  })

  test("without actions or a person, the navbar has no right end", () => {
    const html = renderToStaticMarkup(h(SiteShell, { brand: { name: "Invoices" }, label: "Invoices sections", sections: [], menuLabel: "Open menu", closeLabel: "Close", children: null }))
    assert.match(html, /data-site-navbar=""/)
    assert.doesNotMatch(html, /data-site-navbar-end/)
  })

  test("the phone's ☰: names the drawer it opens, closed at first; the drawer is not in the first HTML", () => {
    const html = page()
    const menu = html.match(/<button[^>]*data-site-menu=""[^>]*>/)?.[0]
    assert.ok(menu, "the ☰ is drawn")
    assert.match(menu, /aria-label="Open menu"/)
    assert.match(menu, /aria-expanded="false"/)
    assert.match(menu, /aria-controls="[^"]+"/)
    assert.doesNotMatch(html, /data-site-drawer/)
  })

  test("an accent marks the whole site; none, Clegra's blue", () => {
    assert.match(page("green"), /data-site-shell="" data-app-accent="green"/)
    assert.doesNotMatch(page(), /data-app-accent/)
  })
})
