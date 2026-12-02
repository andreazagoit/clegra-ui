import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { BellIcon, FileTextIcon, PlusIcon, ReceiptIcon, SearchIcon, SettingsIcon, UsersIcon, WalletIcon } from "lucide-react"

import { Button } from "@clegra/ui/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@clegra/ui/components/card"
import { HeaderPill, type NavSection, PillItem, ShellPage, SiteAccountPill, SiteShell } from "@clegra/ui/shell"

/**
 * AN APP'S OWN WEBSITE (`SiteShell`, @clegra/ui/shell): the inner bar of
 * Clegra's apps as the site's left sidebar, the app's tile and name at its top
 * (its sections, its settings at the bottom; no panel, no glass); beside it the
 * page, the only part that scrolls, topped by its bar: the search on a list or
 * the page's name on a record, the actions on the right (the person,
 * `SiteAccountPill`, then «New invoice»). Under 768 the ☰ and the person lead,
 * the title is centred, the action trails and the search sits at the bottom. An invoicing app is the example; the data is test data.
 */
const meta = {
  title: "Clegra/Shell/Site shell",
  parameters: { layout: "fullscreen" },
} satisfies Meta
export default meta

const sections: NavSection[] = [
  {
    id: "main",
    items: [
      { id: "invoices", label: "Invoices", href: "#invoices", icon: ReceiptIcon, active: true, badge: 3 },
      { id: "payments", label: "Payments", href: "#payments", icon: WalletIcon },
      { id: "reminders", label: "Reminders", href: "#reminders", icon: BellIcon, shortcut: "⌥3" },
    ],
  },
  {
    id: "records",
    label: "Records",
    items: [
      { id: "customers", label: "Customers", href: "#customers", icon: UsersIcon },
      { id: "templates", label: "Templates", href: "#templates", icon: FileTextIcon },
    ],
  },
]

function Site({ record = false }: { record?: boolean }) {
  return (
    // Out of the preview's padding: the site is the whole window.
    <div className="fixed inset-0">
      <SiteShell
        accent="green"
        sidebar={{
          brand: { name: "Invoices", icon: ReceiptIcon, href: "#home" },
          label: "Invoices sections",
          sections,
          footer: [{ id: "settings", label: "Settings", href: "#settings", icon: SettingsIcon }],
          menuLabel: "Open menu",
          closeLabel: "Close",
        }}
        title={record ? "Invoice 2026-041" : "Invoices"}
        width={record ? "full" : "contained"}
        aside={record ? { label: "Summary", content: <Card><CardHeader><CardTitle>Total</CardTitle><CardDescription>120,00 € · sent, not yet paid</CardDescription></CardHeader></Card> } : undefined}
        bar={{
          search: record ? undefined : (
            <HeaderPill className="w-full px-3 md:w-[min(26rem,40vw)] md:min-w-48">
              <SearchIcon aria-hidden className="size-4 text-muted-foreground" />
              <input type="search" placeholder="Search…" aria-label="Search" className="h-8 min-w-0 flex-1 bg-transparent text-[0.875rem] outline-none" />
            </HeaderPill>
          ),
          actions: [
            { id: "account", place: "leading", content: <SiteAccountPill name="Ada Example" detail="ada@example.test" href="#account" label="Account" /> },
            {
              id: "new",
              place: "trailing",
              content: (
                <HeaderPill tone="tinted">
                  <PillItem icon={<PlusIcon aria-hidden />} label="New invoice" />
                </HeaderPill>
              ),
            },
          ],
          actionsLabel: "Page actions",
        }}
      >
        <ShellPage title={record ? "Invoice 2026-041" : "Invoices"} description="Every invoice issued this year, newest first." actions={<Button>New invoice</Button>}>
            <div className="grid gap-4 @[680px]:grid-cols-2">
              {["2026-041", "2026-040", "2026-039", "2026-038"].map((n) => (
                <Card key={n}>
                  <CardHeader>
                    <CardTitle>Invoice {n}</CardTitle>
                    <CardDescription>Example Shop Ltd · 120,00 €</CardDescription>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">Sent, not yet paid.</CardContent>
                </Card>
              ))}
            </div>
        </ShellPage>
      </SiteShell>
    </div>
  )
}

/** Light: the sidebar on `bg-sidebar`, a hairline on its right, the open section in the app's accent. */
export const Light: StoryObj = {
  globals: { theme: "light" },
  render: () => <Site />,
}

/** Dark (the `.dark` class). */
export const Dark: StoryObj = {
  globals: { theme: "dark" },
  render: () => <Site />,
}

/** A phone's width: ☰ and the person on the left, the action on the right, the search at the bottom; ☰ opens the sidebar as a drawer (a pick, Esc or a click outside closes it). */
export const Phone: StoryObj = {
  globals: { theme: "light", viewport: { value: "mobile2", isRotated: false } },
  render: () => <Site />,
}

/** A phone's width, dark. */
export const PhoneDark: StoryObj = {
  globals: { theme: "dark", viewport: { value: "mobile2", isRotated: false } },
  render: () => <Site />,
}

/** A record: no search, so the bar shows its name («Invoice 2026-041»); the whole width, a summary in the aside. */
export const Record: StoryObj = {
  globals: { theme: "light" },
  render: () => <Site record />,
}
