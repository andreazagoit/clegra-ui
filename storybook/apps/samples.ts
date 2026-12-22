import type { Column, Data, ArtifactType, Labels } from "@clegra/ui/records/derive"

/** The catalogue's example application: «Shipments», a courier's shipments. Invented copy, as people see it. */
export const labels: Labels = {
  shipmentStatus: { in_transit: "In transit", delivered: "Delivered", delayed: "Delayed", preparing: "Preparing" },
}

export const shipment: ArtifactType = {
  id: "shipment",
  name: "Shipment",
  plural: "Shipments",
  app: "Shipments",
  roles: {
    title: "{tracking} · {customer}",
    subtitle: "{destination}",
    status: { field: "status", labels: "shipmentStatus", tones: { in_transit: "info", delivered: "success", delayed: "danger", preparing: "neutral" } },
    amount: { field: "cost" },
    date: { field: "eta" },
    person: { field: "owner" },
    quantity: { field: "parcels", unit: "parcels" },
    place: { field: "destination" },
    progress: { field: "progress" },
  },
  fields: [
    { field: "carrier", label: "Carrier" },
    { field: "weight", label: "Weight (kg)", format: "number" },
    { field: "service", label: "Service" },
    { field: "shipped", label: "Shipped on", format: "date" },
    { field: "insured", label: "Insured for", format: "money" },
    { field: "reference", label: "Reference" },
  ],
  groups: [
    { title: "Delivery", fields: [{ field: "destination", label: "Destination" }, { field: "eta", label: "Expected delivery", format: "date" }, { field: "service", label: "Service" }] },
    { title: "Parcels", fields: [{ field: "parcels", label: "Parcels", format: "number" }, { field: "weight", label: "Weight (kg)", format: "number" }, { field: "insured", label: "Insured for", format: "money" }] },
  ],
  summary: "Shipment {tracking} for {customer}: {statusWord}, expected delivery on {etaWord}.",
  actions: [
    { id: "open", label: "Open in Shipments", page: "shipment" },
    { id: "notify", label: "Notify the customer", action: "shipments_notify_customer" },
    { id: "reschedule", label: "Reschedule", action: "shipments_reschedule" },
  ],
}

const row = (tracking: string, customer: string, destination: string, status: string, cost: number, eta: string, parcels: number, progress: number, owner: string): Data => ({
  tracking,
  customer,
  destination,
  status,
  statusWord: labels.shipmentStatus![status]!.toLowerCase(),
  cost,
  eta,
  etaWord: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(eta)),
  parcels,
  progress,
  owner,
  carrier: "North Express",
  weight: parcels * 6.5,
  service: "Express 24h",
  shipped: "2026-11-09",
  insured: 500,
  reference: `ORD-${tracking.slice(-3)}`,
})

export const shipments: Data[] = [
  row("SP-2026-0481", "Northwind Ltd", "Riverton", "in_transit", 48.5, "2026-11-12", 3, 0.6, "Emma Carter"),
  row("SP-2026-0480", "Bluebell Inc", "Oakfield", "delivered", 22, "2026-11-10", 1, 1, "Liam Brooks"),
  row("SP-2026-0479", "Greenleaf & Co", "Millbrook", "delayed", 131.2, "2026-11-11", 8, 0.4, "Emma Carter"),
  row("SP-2026-0478", "Stonebridge Ltd", "Lakeside", "preparing", 17.9, "2026-11-14", 2, 0.1, "Liam Brooks"),
]

/** The columns of the page views' examples. */
export const columns: Column[] = [
  { field: "tracking", label: "Number" },
  { field: "customer", label: "Customer" },
  { field: "status", label: "Status", format: "badge", labels: "shipmentStatus" },
  { field: "eta", label: "Delivery", format: "date" },
  { field: "cost", label: "Cost", format: "money" },
]

/** Shipments per week, for the chart examples. */
export const weekly = [
  { week: "Week 42", shipments: 34, delayed: 3 },
  { week: "Week 43", shipments: 41, delayed: 5 },
  { week: "Week 44", shipments: 38, delayed: 2 },
  { week: "Week 45", shipments: 52, delayed: 4 },
  { week: "Week 46", shipments: 47, delayed: 1 },
]
