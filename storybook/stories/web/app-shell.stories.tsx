import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { type LucideIcon, ChevronsUpDownIcon, FileTextIcon, LayoutGridIcon, MailIcon, MessagesSquareIcon, PackageIcon, PlusIcon, SearchIcon, UsersIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@clegra/ui/components/avatar"
import { Badge } from "@clegra/ui/components/badge"
import { Button } from "@clegra/ui/components/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@clegra/ui/components/card"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@clegra/ui/components/input-group"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@clegra/ui/components/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@clegra/ui/components/table"

/**
 * The client's frame (client's shell, brand/theme.css): the
 * sidebar is the theme's near-white column (the Notte surface in dark), the
 * open item a neutral fill with its words and icon in Blu; the primary
 * buttons in Blu, the accent (Arancio) only for counts and the «yes». A company's
 * account and a personal one have the same colours; only what is in it differs.
 */
const meta = {
  title: "Web/Examples/App shell",
  parameters: { layout: "fullscreen" },
} satisfies Meta
export default meta

const chats = [
  { title: "Ben Foster", when: "5 Nov, 18:10", unread: 5 },
  { title: "Clean up draft quotes", when: "5 Nov, 18:02" },
  { title: "Orders to ship this week", when: "4 Nov, 18:02" },
  { title: "Chloe Morgan", when: "4 Nov, 12:02", unread: 1 },
]

function Shell({ personal }: { personal: boolean }) {
  const areas: { icon: LucideIcon; label: string; active?: boolean; count?: number }[] = personal
    ? [{ icon: MessagesSquareIcon, label: "Chat", active: true }, { icon: LayoutGridIcon, label: "Apps" }]
    : [
        { icon: LayoutGridIcon, label: "Overview" },
        { icon: MessagesSquareIcon, label: "Chat", active: true, count: 2 },
        { icon: MailIcon, label: "Mail", count: 2 },
      ]
  return (
    // Out of the preview's padding: the frame is the whole window.
    <div className="fixed inset-0 overflow-hidden">
      <SidebarProvider open style={{ "--sidebar-width": "20rem" } as React.CSSProperties}>
        <Sidebar collapsible="none" className="h-svh shrink-0 border-r" style={{ width: "14rem" }}>
          <SidebarHeader className="gap-3">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
                    {personal ? "P" : "A"}
                  </span>
                  <span className="grid min-w-0 flex-1 text-left leading-tight">
                    <span className="truncate text-sm font-semibold">{personal ? "Personal" : "Test Company"}</span>
                    <span className="truncate text-xs text-muted-foreground">Connected</span>
                  </span>
                  <ChevronsUpDownIcon className="ml-auto text-sidebar-foreground/70" />
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <InputGroup className="bg-background">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput readOnly placeholder="Search…" aria-label="Search everywhere" />
            </InputGroup>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              {!personal && <SidebarGroupLabel>Work</SidebarGroupLabel>}
              <SidebarGroupContent>
                <SidebarMenu>
                  {areas.map((area) => (
                    <SidebarMenuItem key={area.label}>
                      <SidebarMenuButton isActive={area.active}>
                        <area.icon />
                        <span>{area.label}</span>
                        {area.count ? (
                          <span className="ml-auto inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                            {area.count}
                          </span>
                        ) : null}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            {!personal && (
              <SidebarGroup>
                <SidebarGroupLabel>ERP</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {[
                      { icon: FileTextIcon, label: "Quotes" },
                      { icon: PackageIcon, label: "Orders" },
                      { icon: UsersIcon, label: "Customers" },
                    ].map((area) => (
                      <SidebarMenuItem key={area.label}>
                        <SidebarMenuButton>
                          <area.icon />
                          <span>{area.label}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>
          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg">
                  <Avatar className="size-8 rounded-lg">
                    <AvatarFallback className="rounded-lg">{personal ? "P" : "AR"}</AvatarFallback>
                  </Avatar>
                  <span className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{personal ? "Paige" : "Ada Reed"}</span>
                    <span className="truncate text-xs text-muted-foreground">{personal ? "paige@demo.test" : "admin@test-company.test"}</span>
                  </span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <p className="px-3 pb-1 text-xs text-muted-foreground">Clegra 0.1.10 · server 0.1.10</p>
          </SidebarFooter>
        </Sidebar>
        {/* The page's own list. */}
        <div className="flex h-svh w-(--sidebar-width) shrink-0 flex-col overflow-hidden border-r bg-sidebar">
          <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
            <span className="text-sm font-medium">Chat</span>
            <Button size="icon-sm" variant="ghost" className="ml-auto" aria-label="New chat">
              <PlusIcon />
            </Button>
          </div>
          {chats.map((chat) => (
            <div key={chat.title} className="flex items-center gap-2 border-b px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{chat.title}</p>
                <p className="text-xs text-muted-foreground">{chat.when}</p>
              </div>
              {chat.unread ? <Badge>{chat.unread}</Badge> : null}
            </div>
          ))}
        </div>
        {/* The page. */}
        <div className="flex h-svh min-w-0 flex-1 flex-col bg-background">
          <header className="flex h-12 shrink-0 items-center gap-2 border-b px-6">
            <Button size="sm" variant="outline">
              Back
            </Button>
            <Button size="sm" className="btn-yes ml-auto">
              Yes, send
            </Button>
          </header>
          <div className="flex flex-col gap-4 overflow-y-auto p-6">
            <Card>
              <CardHeader>
                <CardTitle>Quotes 2026</CardTitle>
                <CardDescription>Read live from the ERP.</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Number</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      ["2026-001", "Cloudberry Brewing Ltd", "€567.44"],
                      ["2026-002", "Sprout Garden Centre Ltd", "€65.50"],
                    ].map(([n, c, t]) => (
                      <TableRow key={n}>
                        <TableCell>{n}</TableCell>
                        <TableCell>{c}</TableCell>
                        <TableCell className="text-right">{t}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarProvider>
    </div>
  )
}

/** A company's account. */
export const Business: StoryObj = {
  globals: { theme: "light" },
  render: () => <Shell personal={false} />,
}

/** A personal account: the same colours, its own sidebar. */
export const Personal: StoryObj = {
  globals: { theme: "light" },
  render: () => <Shell personal />,
}
