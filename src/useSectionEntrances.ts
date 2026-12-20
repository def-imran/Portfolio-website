import { useEffect, useRef } from 'react'

// Each layer enters separately so the artwork can start later than its
// heading on narrow screens. Only scrolling back above a layer resets it.
export function useSectionEntrances() {
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    const root = main.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Wait for the focal point of a large illustration. Keep it
          // visible on the way back until it has fully left the screen.
          if (
            entry.target.getAttribute('data-enter') === 'center' &&
            entry.isIntersecting &&
            entry.intersectionRatio < 0.5
          )
            continue
          entry.target.classList.toggle('is-arriving', entry.isIntersecting)
        }
      },
      // Include the area above the viewport, even for direct anchor jumps.
      {
        rootMargin: document.documentElement.scrollHeight + 'px 0px 0px',
        threshold: [0, 0.5],
      },
    )
    root.querySelectorAll('[data-enter]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
  return main
}
