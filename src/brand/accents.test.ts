import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

import { ACCENTS_SVG, accentsCss, accentsSvg } from "../../scripts/accents"
import { dark, light } from "../tokens"

import { APP_ACCENT_NAMES, DEFAULT_APP_ACCENT, appAccentColors, appAccentOf, appAccentVariables, isAppAccent } from "./accents"

/** WCAG 2.2 relative luminance of an opaque #RRGGBB. */
function luminance(hex: string) {
  assert.match(hex, /^#[0-9A-F]{6}$/i, `${hex} is not an opaque #RRGGBB`)
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** The WCAG contrast ratio of two colours. */
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** The grounds an app's text and controls sit on, per mode (the theme's background, card and muted fills). */
const GROUNDS = {
  light: { background: light.background, card: light.card, muted: light.muted, sidebar: light.sidebar },
  dark: { background: dark.background, card: dark.card, muted: dark.muted, sidebar: dark.sidebar },
}

test("every accent meets WCAG AA in light and dark", () => {
  const rows: string[] = []
  for (const name of APP_ACCENT_NAMES) {
    for (const mode of ["light", "dark"] as const) {
      const tone = appAccentColors[name][mode]
      const page = mode === "light" ? light : dark
      const at = `${name} ${mode}`
      const onFill = contrast(tone.foreground, tone.accent)
      assert.ok(onFill >= 4.5, `${at}: foreground on the accent is ${onFill.toFixed(2)}:1`)
      for (const [ground, colour] of Object.entries(GROUNDS[mode])) {
        const ratio = contrast(tone.text, colour)
        assert.ok(ratio >= 4.5, `${at}: the accent as text on ${ground} is ${ratio.toFixed(2)}:1`)
      }
      const control = contrast(tone.accent, page.background)
      assert.ok(control >= 3, `${at}: the accent's fill against the background is ${control.toFixed(2)}:1 (a control needs 3:1)`)
      rows.push(`${at.padEnd(13)} fill ${tone.accent} fg ${onFill.toFixed(2)} | text ${tone.text} ${contrast(tone.text, page.background).toFixed(2)} | control ${control.toFixed(2)}`)
    }
  }
  if (process.env.ACCENTS_TABLE) console.log(rows.join("\n"))
})

test("text on the neutral states meets WCAG AA: a selected control, a message's bubble", () => {
  for (const [mode, c] of Object.entries({ light, dark })) {
    for (const [what, text, ground] of [["selected", c.onSelected, c.selected], ["bubble", c.foreground, c.bubble], ["bubble's secondary", c.mutedForeground, c.bubble], ["«sì»", c.onYes, c.yes]] as const)
      assert.ok(contrast(text, ground) >= 4.5, `${mode} ${what}: ${contrast(text, ground).toFixed(2)}:1`)
  }
})

test("an empty checkbox, radio or switch has an edge of 3:1 on every ground", () => {
  for (const [mode, c] of Object.entries({ light, dark }))
    for (const ground of ["background", "card", "panel", "muted", "field"] as const)
      assert.ok(contrast(c.controlEdge, c[ground]) >= 3, `${mode} on ${ground}: ${contrast(c.controlEdge, c[ground]).toFixed(2)}:1`)
})

test("every accent but yellow carries white on one fill, in light and dark: the app's icon and its button match", () => {
  for (const name of APP_ACCENT_NAMES) {
    const { light: day, dark: night } = appAccentColors[name]
    const one = day.accent === night.accent && day.foreground === "#FFFFFF" && night.foreground === "#FFFFFF"
    assert.equal(one, name !== "yellow", name)
  }
})

test("the glass fill is one opaque colour, with nothing over it (theme.css)", () => {
  const css = readFileSync(new URL("./theme.css", import.meta.url), "utf8")
  const recipe = /\n\.glass-fill,\n[^{]+\{([^}]+)\}/.exec(css)?.[1]
  assert.ok(recipe, "theme.css has the recipe")
  assert.match(recipe, /background-color: var\(--glass-fill, var\(--primary\)\);/)
  assert.match(recipe, /box-shadow: none;/)
  assert.doesNotMatch(recipe, /color-mix|transparent\)|backdrop-filter|background-image|gradient|opacity/)
})

test("blue is Clegra's blue, and the default", () => {
  assert.equal(DEFAULT_APP_ACCENT, "blue")
  assert.equal(appAccentColors.blue.light.accent, light.primary)
  assert.equal(appAccentColors.blue.light.foreground, light.primaryForeground)
  assert.equal(appAccentColors.blue.light.text, light.link)
  assert.equal(appAccentColors.blue.dark.accent, dark.primary)
  assert.equal(appAccentColors.blue.dark.text, dark.link)
})

test("the palette is closed: names only, absent is blue, anything else an error", () => {
  assert.deepEqual(Object.keys(appAccentColors), [...APP_ACCENT_NAMES])
  assert.equal(new Set(APP_ACCENT_NAMES.map((n) => appAccentColors[n].light.accent)).size, APP_ACCENT_NAMES.length, "two accents share a fill")
  assert.ok(isAppAccent("red"))
  for (const bad of ["#FF0000", "Red", "rose", "", 3, null]) assert.equal(isAppAccent(bad), false, String(bad))
  assert.equal(appAccentOf(undefined), "blue")
  assert.equal(appAccentOf("teal"), "teal")
  assert.throws(() => appAccentOf("#00FF00"), /is not one of blue, indigo/)
  assert.deepEqual(appAccentVariables("red", "dark"), { "--app-accent": "#CD4945", "--app-accent-foreground": "#FFFFFF", "--app-accent-text": "#FFA099" })
})

/** @clegra/sdk's sources beside this package: where both are developed together, not in this package's own repository. */
const SDK = new URL("../../../sdk/", import.meta.url)
const withSdk = existsSync(SDK) ? {} : { skip: "needs @clegra/sdk's sources beside this package (checked where both are developed)" }

test("accents.css is what scripts/accents.ts writes from the palette (npm run accents)", () => {
  assert.equal(readFileSync(new URL("./accents.css", import.meta.url), "utf8"), accentsCss())
})

test("the SDK docs' swatches are what scripts/accents.ts writes from the palette (npm run accents)", withSdk, () => {
  assert.equal(readFileSync(ACCENTS_SVG, "utf8"), accentsSvg())
})

test("the stylesheet scopes every accent in light and dark and maps the app's controls to it", () => {
  const css = readFileSync(new URL("./accents.css", import.meta.url), "utf8")
  for (const name of APP_ACCENT_NAMES) {
    assert.ok(css.includes(`[data-app-accent="${name}"] {\n  --app-accent: ${appAccentColors[name].light.accent};`), name)
    assert.ok(css.includes(`[data-app-accent="${name}"]:is(.dark, .dark *) {\n  --app-accent: ${appAccentColors[name].dark.accent};`), `${name} dark`)
  }
  for (const role of ["--primary: var(--app-accent)", "--primary-foreground: var(--app-accent-foreground)", "--ring: var(--app-accent-text)", "--link: var(--app-accent-text)", "--sidebar-active: var(--app-accent-text)"])
    assert.ok(css.includes(role), role)
  // The status colours are never the accent's.
  assert.doesNotMatch(css, /--(destructive|success|warning):/)
  assert.match(readFileSync(new URL("./theme.css", import.meta.url), "utf8"), /@import "\.\/accents\.css";/)
})
