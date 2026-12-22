/**
 * THE APPS' ACCENTS (owner, 2026-11-20): every app has its own tint colour, like Apple's apps, picked from this
 * limited palette by name (never a free hex). The app's accent colours what is the app's own: its primary buttons,
 * selected and active states (an active pill, a selected row, a set filter), links, switches, progress and the focus
 * ring. Clegra's chrome (the rail, the shell's base, the account menu, the Faccina and the assistant) stays Clegra
 * blue, and the status colours (success, warning, danger) never change.
 *
 * The values are written once, here. src/brand/accents.css is generated from them (`npm run accents`, checked by
 * accents.test.ts), and React Native and MCP Apps hosts read them from here (`appAccentColors`).
 *
 * Each colour has, for light and for dark:
 *   accent      the fill: a primary button, a switch that is on, a progress bar, a checked box
 *   foreground  the text and icons on the fill
 *   text        the accent as text or a line on the page: links, the focus ring
 * THE FILL IS ONE COLOUR ON SCREEN (owner, 2026-12-22): opaque, the same for the app's icon (a white glyph on it) and
 * for everything filled with it (theme.css «THE GLASS FILL»), on every ground, in light and dark. So every accent but
 * yellow has one fill in light and dark, with white on it.
 * A selected or active state (an active pill, a selected row, the open entry, a set filter, a tab, a segment) is the
 * fill with its foreground, solid like the primary button (owner, 2026-11-23: never a faded tint; theme.css
 * «THE SELECTED STATE»).
 * Every pair meets WCAG 2.2 AA (accents.test.ts computes them): foreground on accent, and text on the page's grounds
 * (background, card, muted), at least 4.5:1; the fill against the page's background at least 3:1 (non-text contrast
 * of a control).
 *
 * `blue` is Clegra's blue (src/brand/colors.css --palette-blue, Azzurro as text in dark): an app that declares no
 * accent, and Clegra itself, look as they always did.
 */

/** The palette's names, in the order a picker shows them. */
export const APP_ACCENT_NAMES = ["blue", "indigo", "purple", "pink", "red", "orange", "yellow", "green", "teal", "gray"] as const

export type AppAccentName = (typeof APP_ACCENT_NAMES)[number]

/** What an app gets when it names no accent: Clegra's blue. */
export const DEFAULT_APP_ACCENT: AppAccentName = "blue"

/** One accent in one mode. */
export type AppAccentTone = { accent: string; foreground: string; text: string }

export type AppAccentColors = { light: AppAccentTone; dark: AppAccentTone }

const WHITE = "#FFFFFF"
const BLACK = "#17181B"

/**
 * An accent that carries white (owner, 2026-12-22: calm colours, the app's icon and its primary button the same): one
 * fill for light and dark, as light as white text on it allows (4.5:1). `textLight` is a shade deeper, for text on a
 * light page and its gray grounds; `textDark` a light tint, for text on a dark page.
 */
const solid = (fill: string, textLight: string, textDark: string): AppAccentColors => ({
  light: { accent: fill, foreground: WHITE, text: textLight },
  dark: { accent: fill, foreground: WHITE, text: textDark },
})

/** The palette, light and dark, hand-tuned (accents.test.ts holds every pair to WCAG AA). */
export const appAccentColors: Readonly<Record<AppAccentName, AppAccentColors>> = {
  blue: solid("#2D4BEE", "#2D4BEE", "#8FA2FF"),
  indigo: solid("#636DD1", "#555DC0", "#ACB8FE"),
  purple: solid("#8450C8", "#814CC4", "#CBACFE"),
  pink: solid("#C34A84", "#B43C77", "#FC9BC3"),
  red: solid("#CD4945", "#C03A3A", "#FFA099"),
  orange: solid("#C3551C", "#B44702", "#FEA47D"),
  // Yellow can't: dark enough for white it is an olive brown. It keeps black, and is no app icon's ground.
  yellow: {
    light: { accent: "#B88300", foreground: BLACK, text: "#875A00" },
    dark: { accent: "#FACC15", foreground: BLACK, text: "#FACC15" },
  },
  green: solid("#348551", "#227644", "#94CEA4"),
  teal: solid("#218384", "#027476", "#89CCCD"),
  gray: solid("#75757F", "#66666E", "#BDBDC5"),
}

/** Is this one of the palette's names? */
export const isAppAccent = (value: unknown): value is AppAccentName => typeof value === "string" && (APP_ACCENT_NAMES as readonly string[]).includes(value)

/** An app's accent from what it declared: absent is the default (blue); anything else not in the palette is an error. */
export function appAccentOf(value: unknown): AppAccentName {
  if (value === undefined || value === null) return DEFAULT_APP_ACCENT
  if (!isAppAccent(value)) throw new Error(`accent: ${JSON.stringify(value)} is not one of ${APP_ACCENT_NAMES.join(", ")}`)
  return value
}

/** The custom properties an accent scope sets (src/brand/accents.css), for a mode. */
export const APP_ACCENT_VARIABLES = {
  accent: "--app-accent",
  foreground: "--app-accent-foreground",
  text: "--app-accent-text",
} as const satisfies Record<keyof AppAccentTone, string>

/** An accent's colours as its custom properties, for a mode (an MCP Apps host, a style attribute). */
export function appAccentVariables(name: AppAccentName, mode: "light" | "dark"): Record<string, string> {
  const tone = appAccentColors[name][mode]
  return Object.fromEntries(Object.entries(APP_ACCENT_VARIABLES).map(([key, variable]) => [variable, tone[key as keyof AppAccentTone]]))
}
