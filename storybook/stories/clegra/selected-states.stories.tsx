import type { Meta, StoryObj } from "@storybook/react-native-web-vite"
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ClockIcon, InboxIcon, ListFilterIcon, MessageCircleDashedIcon, PlusIcon, SendIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import "@clegra/ui/glass.css"

import { AppAccent } from "@clegra/ui/clegra/app-accent"
import { HeaderGroup, HeaderPill, PillDivider, PillItem } from "@clegra/ui/clegra/pill"
import { SegmentedControl } from "@clegra/ui/clegra/segmented"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@clegra/ui/components/avatar"
import { Badge } from "@clegra/ui/components/badge"
import { Bubble, BubbleContent } from "@clegra/ui/components/bubble"
import { Button } from "@clegra/ui/components/button"
import { Tabs, TabsList, TabsTrigger } from "@clegra/ui/components/tabs"
import type { AppAccentName } from "@clegra/ui/accents"

/**
 * THE GLASS FILL AND THE SELECTED STATE (brand/theme.css): the primary button, the header's tinted pill and a solid
 * badge are one recipe, in the colour of the app they are in. Every selected control (a set filter, a segment, a tab, a
 * pressed toggle) is one neutral grey, a bubble is neutral whoever speaks, a list's open row is a lighter fill. The toolbar's theme switches light and dark. The data is invented.
 */
const meta = { title: "Clegra/Selected states" } satisfies Meta
export default meta

const VIEWS = ["Day", "Week", "Month"] as const

/** A calendar's header: the date pill and the view pill, the chosen view selected. */
function CalendarHeader({ accent }: { accent: AppAccentName }) {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Week")
  return (
    <AppAccent accent={accent} className="flex flex-wrap items-center gap-2" data-story-calendar="">
      <HeaderGroup label="Period">
        <HeaderPill>
          <PillItem icon={<ChevronLeftIcon />} aria-label="Previous week" />
          <PillItem label="23 – 29 Nov" />
          <PillItem icon={<ChevronRightIcon />} aria-label="Next week" />
        </HeaderPill>
        <HeaderPill role="radiogroup" aria-label="View">
          {VIEWS.map((v) => (
            <PillItem key={v} role="radio" aria-checked={view === v} label={v} set={view === v} onClick={() => setView(v)} />
          ))}
        </HeaderPill>
      </HeaderGroup>
      <HeaderPill tone="tinted">
        <PillItem icon={<PlusIcon />} label="New event" />
      </HeaderPill>
    </AppAccent>
  )
}

/** A knowledge toolbar: the status filters, one set, and the page's primary action. */
function MemoryToolbar({ accent }: { accent: AppAccentName }) {
  const [status, setStatus] = useState("To review")
  return (
    <AppAccent accent={accent} className="flex flex-wrap items-center gap-2" data-story-memory="">
      <HeaderPill>
        <PillItem icon={<ListFilterIcon />} label="Filters" chevron count={1} />
        <PillDivider />
        {["All", "To review", "Confirmed"].map((s) => (
          <PillItem key={s} label={s} set={status === s} onClick={() => setStatus(s)} />
        ))}
      </HeaderPill>
      <HeaderPill tone="tinted">
        <PillItem icon={<PlusIcon />} label="New entry" />
      </HeaderPill>
    </AppAccent>
  )
}

/** A list with its open row, a segmented control, tabs, a button and a badge. */
function Controls({ accent }: { accent: AppAccentName }) {
  const [filter, setFilter] = useState("all")
  return (
    <AppAccent accent={accent} className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <SegmentedControl surface="fill" label="Show" value={filter} onValueChange={setFilter} items={[{ value: "all", label: "All" }, { value: "unread", label: "Unread" }, { value: "files", label: "With attachments" }]} />
        <Tabs defaultValue="open">
          <TabsList>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="done">Closed</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button>Save</Button>
        <Badge>3 new</Badge>
      </div>
      <div className="grid w-72 gap-0.5 rounded-2xl bg-card p-1.5">
        {[
          { icon: InboxIcon, title: "Order 1042", line: "Delivery confirmed for Friday", open: false },
          { icon: CalendarIcon, title: "Team meeting", line: "Main room, 10 am", open: true },
          { icon: ClockIcon, title: "Reminder", line: "Send the updated price list", open: false },
        ].map((row) => (
          <div key={row.title} className={`flex items-start gap-2.5 rounded-(--radius-cell) px-3 py-2.5 hover:bg-(--fill) ${row.open ? "selected-row" : ""}`}>
            <row.icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <span className="grid min-w-0">
              <span className="truncate text-sm font-medium text-foreground">{row.title}</span>
              <span className="truncate text-xs text-muted-foreground">{row.line}</span>
            </span>
          </div>
        ))}
      </div>
    </AppAccent>
  )
}

/** Faces as a stack: each keeps its own initials, ground and ring, in a selected row and in a selected control. */
const Faces = ({ names, more, face = "size-6" }: { names: string[]; more?: number; face?: string }) => (
  <AvatarGroup className="shrink-0">
    {names.map((name) => (
      <Avatar key={name} size="sm" className={face}>
        <AvatarFallback className="text-[10px]">{name.split(" ").map((p) => p[0]).join("")}</AvatarFallback>
      </Avatar>
    ))}
    {more ? <AvatarGroupCount className={`${face} text-[10px]`}>+{more}</AvatarGroupCount> : null}
  </AvatarGroup>
)

/** Messages' list: the open conversation is the neutral selected row; the filter with faces is a selected control. */
function PeopleList({ accent }: { accent: AppAccentName }) {
  const [filter, setFilter] = useState("All")
  return (
    <AppAccent accent={accent} className="grid w-80 gap-2" data-story-people="">
      <div className="flex items-center gap-2">
        <div className="glass flex h-(--shell-pill) w-fit items-center rounded-pill px-1.5" aria-label="People in the chat">
          <Faces names={["Sam Lee", "Alex Morgan", "Robin Hale"]} more={2} face="size-7" />
        </div>
      </div>
      <HeaderPill className="w-fit">
        {["All", "Unread"].map((f) => (
          <PillItem key={f} label={f} set={filter === f} onClick={() => setFilter(f)} />
        ))}
        <PillItem set icon={<Faces names={["Sam Lee", "Alex Morgan"]} />} label="Team" />
        <PillItem icon={<Faces names={["Kim Park", "Jamie Fox"]} more={3} />} label="Sales" />
      </HeaderPill>
      <div className="grid gap-0.5 rounded-2xl bg-sidebar p-1.5">
        {[
          { names: ["Sam Lee"], title: "Sam Lee", line: "See you at ten", time: "10:42", unread: 2, open: false },
          { names: ["Alex Morgan"], title: "Alex Morgan", line: "The price list is updated", time: "09:15", unread: 0, open: true },
          { names: ["Kim Park"], title: "Kim Park", line: "Thanks!", time: "Mon", unread: 0, open: false },
        ].map((row) => (
          <div key={row.title} className={`flex items-center gap-2 rounded-(--radius-cell) px-3 py-2.5 hover:bg-(--fill) ${row.open ? "selected-row" : ""}`}>
            <Faces names={row.names.slice(0, 1)} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex min-w-0 items-baseline gap-2">
                <span className="min-w-0 flex-1 truncate text-sm">{row.title}</span>
                <span className={`shrink-0 text-xs ${row.unread ? "text-primary" : "text-muted-foreground"}`}>{row.time}</span>
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{row.line}</span>
                {row.unread ? <span className="glass-fill shrink-0 rounded-full px-2 text-xs">{row.unread}</span> : null}
              </span>
            </span>
          </div>
        ))}
      </div>
    </AppAccent>
  )
}

/** The assistant chat's header: two icon buttons in one pill, the gap between them the pill's side padding. */
function ChatHeaderPill({ accent }: { accent: AppAccentName }) {
  const [temporary, setTemporary] = useState(false)
  return (
    <AppAccent accent={accent} className="flex items-center gap-2" data-story-icon-pill="">
      <HeaderPill>
        <PillItem icon={<MessageCircleDashedIcon />} aria-label="Temporary chat" set={temporary} onClick={() => setTemporary(!temporary)} />
        <PillItem icon={<Trash2Icon />} aria-label="Delete" />
      </HeaderPill>
      <HeaderPill>
        <PillItem icon={<MessageCircleDashedIcon />} aria-label="Temporary chat" set />
        <PillItem icon={<Trash2Icon />} aria-label="Delete" />
        <PillDivider />
        <PillItem icon={<PlusIcon />} label="New" />
      </HeaderPill>
    </AppAccent>
  )
}

/** A chat with people: neutral bubbles, the person's own on the right. */
function Chat({ accent }: { accent: AppAccentName }) {
  return (
    <AppAccent accent={accent} className="flex w-96 flex-col gap-2 rounded-2xl bg-background p-3">
      <Bubble variant="muted">
        <BubbleContent>See you at 10?</BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>Yes, I'll bring the price list.</BubbleContent>
      </Bubble>
      <Bubble align="end">
        <BubbleContent>I also updated the spare parts prices and added the delivery time notes for the customers in the north.</BubbleContent>
      </Bubble>
      <Bubble variant="muted">
        <BubbleContent>Perfect, thanks. <SendIcon className="inline size-3.5" /></BubbleContent>
      </Bubble>
    </AppAccent>
  )
}

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <section className="grid gap-2">
    <h3 className="text-xs font-semibold text-muted-foreground">{label}</h3>
    {children}
  </section>
)

export const Overview: StoryObj = {
  render: () => (
    <div className="grid gap-6 bg-background p-4 text-foreground">
      <Row label="Calendar (red)">
        <CalendarHeader accent="red" />
      </Row>
      <Row label="Memory (teal)">
        <MemoryToolbar accent="teal" />
      </Row>
      <Row label="Clegra (blue)">
        <Controls accent="blue" />
      </Row>
      <Row label="Icon buttons in one pill (gap = the pill's padding)">
        <ChatHeaderPill accent="blue" />
      </Row>
      <Row label="Messages (green): a selected row and a selected control with faces">
        <PeopleList accent="green" />
      </Row>
      <Row label="Messages (green) and the assistant (blue)">
        <div className="flex flex-wrap gap-4">
          <Chat accent="green" />
          <Chat accent="blue" />
        </div>
      </Row>
    </div>
  ),
}
