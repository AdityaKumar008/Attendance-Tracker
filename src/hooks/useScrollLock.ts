import { useEffect } from 'react'

let locks = 0

/** Stops the page behind a sheet/dialog from scrolling while it is open. */
export function useScrollLock() {
  useEffect(() => {
    locks++
    if (locks === 1) document.body.style.overflow = 'hidden'
    return () => {
      locks--
      if (locks === 0) document.body.style.overflow = ''
    }
  }, [])
}
