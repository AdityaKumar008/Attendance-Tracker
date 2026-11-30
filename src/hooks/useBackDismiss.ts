import { useEffect, useRef } from 'react'

/**
 * Lets the phone's Back button/gesture close the top-most sheet or dialog
 * instead of leaving the page (important for an installed Android PWA).
 *
 * Each open overlay owns one history entry (a copy of the router's state plus
 * an `__overlay` token), so React Router keeps its own index intact.
 *
 * Switching sheets (e.g. menu → "Edit course") must never go through the
 * browser's asynchronous history.go(): if that lands late it pops the *new*
 * sheet's entry and closes it while you're typing. Instead, an overlay that
 * opens right after another closed simply takes over the closed one's entry.
 * Only when nothing takes over do we step back to remove leftover entries.
 */

interface Entry {
  token: string
  alive: boolean
  dismiss: () => void
}

const entries: Entry[] = []
const queue: (() => void)[] = []
let listening = false
let unwindTimer: number | undefined
let awaitingPop = false
let safetyTimer: number | undefined

/** How long a closed overlay's entry waits to be taken over before it is removed. */
const HANDOVER_MS = 120

const newToken = () => Math.random().toString(36).slice(2)
const currentToken = () => (window.history.state as { __overlay?: string } | null)?.__overlay

function flushQueue() {
  while (queue.length && !awaitingPop) queue.shift()!()
}

function onPopState() {
  awaitingPop = false
  window.clearTimeout(safetyTimer)
  const idx = entries.findIndex((e) => e.token === currentToken())
  // Everything above the entry we landed on has been popped off the history.
  const popped = entries.splice(idx + 1)
  for (let i = popped.length - 1; i >= 0; i--) {
    if (popped[i].alive) popped[i].dismiss()
  }
  flushQueue()
}

function scheduleUnwind() {
  window.clearTimeout(unwindTimer)
  unwindTimer = window.setTimeout(() => {
    unwindTimer = undefined
    const last = entries[entries.length - 1]
    // Only unwind when our overlay entries are still on top (no route was pushed after them).
    if (!last || currentToken() !== last.token) return
    let dead = 0
    for (let i = entries.length - 1; i >= 0 && !entries[i].alive; i--) dead++
    if (dead === 0) return
    awaitingPop = true
    // If the browser never reports back, unblock new overlays (they then push normally).
    safetyTimer = window.setTimeout(() => {
      awaitingPop = false
      flushQueue()
    }, 2500)
    window.history.go(-dead)
  }, HANDOVER_MS)
}

export function useBackDismiss(onDismiss: () => void) {
  const cb = useRef(onDismiss)
  useEffect(() => {
    cb.current = onDismiss
  })

  useEffect(() => {
    if (!listening) {
      window.addEventListener('popstate', onPopState)
      listening = true
    }
    let entry: Entry | null = null
    let cancelled = false

    const open = () => {
      if (cancelled) return
      const created: Entry = { token: newToken(), alive: true, dismiss: () => cb.current() }
      const top = entries[entries.length - 1]
      if (top && !top.alive && currentToken() === top.token) {
        // Hand-over: reuse the entry of the overlay that just closed.
        entries[entries.length - 1] = created
        window.history.replaceState({ ...(window.history.state ?? {}), __overlay: created.token }, '')
      } else {
        entries.push(created)
        window.history.pushState({ ...(window.history.state ?? {}), __overlay: created.token }, '')
      }
      entry = created
    }

    // Deferred so React StrictMode's mount → unmount → mount in dev doesn't push twice.
    const timer = window.setTimeout(() => {
      if (awaitingPop) queue.push(open)
      else open()
    }, 0)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      if (!entry || !entries.includes(entry)) return // never opened, or already popped by Back
      entry.alive = false
      scheduleUnwind()
    }
  }, [])
}
