import assert from "node:assert/strict"
import { after, test } from "node:test"

import { JSDOM } from "jsdom"

/** The calendar's keyboard, in a DOM: the focus itself has to move, not only the day marked as focused. */
const dom = new JSDOM("<!doctype html><div id=root></div>", { pretendToBeVisual: true })
for (const name of ["window", "document", "HTMLElement", "Element", "Node", "MutationObserver", "getComputedStyle", "requestAnimationFrame", "cancelAnimationFrame"] as const)
  Object.defineProperty(globalThis, name, { value: name === "window" ? dom.window : (dom.window as unknown as Record<string, unknown>)[name], configurable: true })
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
after(() => dom.window.close())

test("the arrow keys move the focus to the next and the previous day, and a week down", async () => {
  const { act, createElement } = await import("react")
  const { createRoot } = await import("react-dom/client")
  const { Calendar } = await import("./calendar")

  const root = createRoot(document.getElementById("root")!)
  const day = new Date(2027, 0, 13)
  await act(() => root.render(createElement(Calendar, { mode: "single", selected: day, defaultMonth: day, onSelect: () => {} })))
  const selected = document.querySelector<HTMLElement>("[data-selected-single=true]")!
  await act(() => selected.focus())

  const press = async (key: string) => {
    await act(() => document.activeElement!.dispatchEvent(new dom.window.KeyboardEvent("keydown", { key, bubbles: true })))
    return document.activeElement!.textContent
  }
  assert.equal(document.activeElement!.textContent, "13")
  assert.equal(await press("ArrowRight"), "14")
  assert.equal(await press("ArrowLeft"), "13")
  assert.equal(await press("ArrowDown"), "20")
  await act(() => root.unmount())
})
