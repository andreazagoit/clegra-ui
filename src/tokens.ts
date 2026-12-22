/**
 * Clegra's theme (src/styles.css, which brings in src/brand's colors.css
 * and theme.css) as plain values for platforms with no CSS: the colours worked
 * out for each role, light and dark (the neutral base with Blu,
 * the same for every account, a company's or a personal one), the radii and the type sizes. tokens.test.ts checks them against the stylesheets. The
 * list of what differs from the web is in docs/ui.md.
 */
export const light = {
  background: "#FFFFFF",
  foreground: "#17181B",
  card: "#FFFFFF",
  popover: "#FFFFFF",
  primary: "#2D4BEE",
  primaryForeground: "#FFFFFF",
  cardForeground: "#17181B",
  popoverForeground: "#17181B",
  secondary: "#F2F2F4",
  secondaryForeground: "#17181B",
  muted: "#F2F2F4",
  mutedForeground: "#62646B",
  accent: "#F2F2F4",
  destructive: "#B02A37",
  destructiveSoft: "rgba(176,42,55,0.1)",
  border: "#E4E4E8",
  input: "#D3D4D9",
  ring: "rgba(45,75,238,0.5)",
  /* The panels' one surface (theme.css --panel): every sidebar and panel of the shell. */
  panel: "#F7F7F8",
  sidebar: "#F7F7F8",
  sidebarForeground: "#17181B",
  sidebarAccent: "#F2F2F4",
  sidebarAccentForeground: "#17181B",
  sidebarBorder: "#E4E4E8",
  accentForeground: "#17181B",
  primarySoft: "rgba(45,75,238,0.1)",
  primaryHover: "rgba(45,75,238,0.8)",
  amber: "#85560C",
  emerald: "#1F6B4A",
  overlay: "rgba(0,0,0,0.1)",
  yes: "#2D4BEE",
  onYes: "#FFFFFF",
  link: "#2D4BEE",
  /* The sidebar's open item: its words and icon (theme.css, --sidebar-active). */
  sidebarActive: "#2D4BEE",
  /* An empty checkbox, radio or switch: its ground and its edge (theme.css, AN EMPTY CHOICE). */
  field: "#FFFFFF",
  controlEdge: "#7F8188",
  /* A message's bubble, and a selected control: neutral in every app. */
  bubble: "#ECECEF",
  selected: "#E4E4E8",
  onSelected: "#17181B",
}

export type Colors = typeof light

export const dark: Colors = {
  background: "#0A0A0A",
  foreground: "#ECECEE",
  card: "#18191C",
  popover: "#18191C",
  primary: "#2D4BEE",
  primaryForeground: "#FFFFFF",
  cardForeground: "#ECECEE",
  popoverForeground: "#ECECEE",
  secondary: "#25262A",
  secondaryForeground: "#ECECEE",
  muted: "#25262A",
  mutedForeground: "#A2A4AB",
  accent: "#25262A",
  destructive: "#F0898F",
  destructiveSoft: "rgba(240,137,143,0.2)",
  border: "rgba(255,255,255,0.1)",
  input: "rgba(255,255,255,0.16)",
  ring: "rgba(143,162,255,0.5)",
  panel: "#161719",
  sidebar: "#161719",
  sidebarForeground: "#ECECEE",
  sidebarAccent: "#25262A",
  sidebarAccentForeground: "#ECECEE",
  sidebarBorder: "rgba(255,255,255,0.1)",
  accentForeground: "#ECECEE",
  primarySoft: "rgba(45,75,238,0.2)",
  primaryHover: "rgba(45,75,238,0.8)",
  amber: "#DCAE5C",
  emerald: "#72C29B",
  overlay: "rgba(0,0,0,0.5)",
  yes: "#2D4BEE",
  onYes: "#FFFFFF",
  link: "#8FA2FF",
  sidebarActive: "#8FA2FF",
  field: "#1C1D20",
  controlEdge: "#7F8188",
  bubble: "#2A2B30",
  selected: "#3A3B41",
  onSelected: "#FFFFFF",
}

/** The colours of a mode, light or dark. */
export const colorsFor = (mode: "light" | "dark"): Colors => (mode === "dark" ? dark : light)

/** --radius is 0.875rem. */
export const radius = { sm: 8.4, md: 11.2, lg: 14, xl: 19.6, "2xl": 25.2, pill: 36 }

/** Tailwind's text-xs, text-sm, text-lg, text-2xl with their line heights. */
export const type = {
  xs: { fontSize: 12, lineHeight: 16 },
  sm: { fontSize: 14, lineHeight: 20 },
  base: { fontSize: 16, lineHeight: 24 },
  lg: { fontSize: 18, lineHeight: 28 },
  xl: { fontSize: 20, lineHeight: 28 },
  "2xl": { fontSize: 24, lineHeight: 32 },
  "3xl": { fontSize: 30, lineHeight: 36 },
}

/**
 * The brand's own tones that Clegra's face is drawn in (src/brand/colors.css --palette-*), for an SVG with no
 * stylesheet: the face uses the custom properties first and these only as their fallbacks.
 */
export const palette = { blue: "#2D4BEE", cream: "#F7F3EA", white: "#FFFFFF" }
