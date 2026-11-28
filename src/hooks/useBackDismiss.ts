import { useEffect, useRef } from 'react'

/**
 * Lets the phone's Back button/gesture close the top-most sheet or dialog
 * instead of leaving the page (important for an installed Android PWA).
 *
 * Each open overlay pushes a history entry that copies the router's state,
 * so React Router keeps its own index intact. Overlays closed from the UI
 * remove their entries again. history.go() is asynchronous, so new pushes
 * wait until a pending unwind has landed – otherwise opening one sheet
 * straight after closing another would immediately close the new one.
 */

interface Entry {
  token: string
  alive: boolean
  dismiss: () => void
}

const entries: Entry[] = []
const queue: (() => void)[] = []
let listening = false
let unwindScheduled = false
let awaitingPop = false
let awaitTimer: number | undefined

const currentToken = () => (window.history.state as { __overlay?: string } | null)?.__overlay

function flushQueue() {
  while (queue.length && !awaitingPop && !unwindScheduled) queue.shift()!()
}

function onPopState() {
  awaitingPop = false
  window.clearTimeout(awaitTimer)
  const idx = entries.findIndex((e) => e.token === currentToken())
  // Everything above the entry we landed on has been popped off the history.
  const popped = entries.splice(idx + 1)
  for (let i = popped.length - 1; i >= 0; i--) {
    if (popped[i].alive) popped[i].dismiss()
  }
  flushQueue()
}

function scheduleUnwind() {
  if (unwindScheduled) return
  unwindScheduled = true
  window.setTimeout(() => {
    unwindScheduled = false
    const last = entries[entries.length - 1]
    // Only unwind when our overlay entries are still on top (no route was pushed after them).
    if (last && currentToken() === last.token) {
      let dead = 0
      for (let i = entries.length - 1; i >= 0 && !entries[i].alive; i--) dead++
      if (dead > 0) {
        awaitingPop = true
        // Safety net in case the browser never fires popstate.
        awaitTimer = window.setTimeout(() => {
          awaitingPop = false
          flushQueue()
        }, 600)
        window.history.go(-dead)
      }
    }
    flushQueue()
  }, 0)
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

    const push = () => {
      if (cancelled) return
      const token = Math.random().toString(36).slice(2)
      entry = { token, alive: true, dismiss: () => cb.current() }
      entries.push(entry)
      window.history.pushState({ ...(window.history.state ?? {}), __overlay: token }, '')
    }

    // Deferred so React StrictMode's mount → unmount → mount in dev doesn't push twice.
    const timer = window.setTimeout(() => {
      if (awaitingPop || unwindScheduled) queue.push(push)
      else push()
    }, 0)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      if (!entry || !entries.includes(entry)) return // never pushed, or already popped by Back
      entry.alive = false
      scheduleUnwind()
    }
  }, [])
}
