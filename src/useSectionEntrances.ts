import { useEffect, useRef } from 'react'

// Remember each layer for this page load, including across anchor jumps.
export function useSectionEntrances(paused: boolean) {
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    const root = main.current
    if (!root) return
    if (paused) {
      root
        .querySelectorAll('.is-arriving')
        .forEach((el) => el.classList.remove('is-arriving'))
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          // A short viewport might never fit half of the illustration.
          if (
            entry.target.getAttribute('data-enter') === 'center' &&
            entry.boundingClientRect.height <= window.innerHeight * 2 &&
            entry.intersectionRatio < 0.5
          )
            continue
          observer.unobserve(entry.target)
          entry.target.classList.add('has-entered')
          if (!paused) entry.target.classList.add('is-arriving')
        }
      },
      { threshold: [0, 0.5] },
    )
    root
      .querySelectorAll('[data-enter]:not(.has-entered)')
      .forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [paused])
  return main
}
