import type { CSSProperties, Ref } from 'react'
import './sectionRoute.css'

export const sectionIds = [
  'home',
  'about',
  'experience',
  'projects',
  'education',
  'contact',
]

type RouteProps = {
  ref: Ref<HTMLElement>
  active: string
  labels: string[]
  title: string
}

const trace = 'M10 0 V21 L14 25 V35 L10 39 V60'

export function SectionRoute({ ref, active, labels, title }: RouteProps) {
  const current = sectionIds.indexOf(active)
  return (
    <nav ref={ref} className="section-route" aria-label={title}>
      {sectionIds.map((id, i) => (
        <div
          className="route-stop"
          key={id}
          style={{ '--step': i } as CSSProperties}
        >
          {i < sectionIds.length - 1 && (
            <svg
              className="route-wire"
              aria-hidden="true"
              viewBox="0 0 20 60"
              preserveAspectRatio="none"
            >
              <path d={trace} />
              <path className="route-fill" d={trace} pathLength="1" />
              {i === current && (
                <path className="route-signal" d={trace} pathLength="1" />
              )}
            </svg>
          )}
          <a
            href={'#' + id}
            aria-label={labels[i]}
            aria-current={id === active ? 'location' : undefined}
            data-passed={i < current}
          >
            <span className="route-dot" aria-hidden="true" />
            <span className="route-label" aria-hidden="true">
              <span>0{i + 1} /</span> {labels[i]}
            </span>
          </a>
        </div>
      ))}
    </nav>
  )
}
