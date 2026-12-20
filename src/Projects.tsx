import { useEffect, useRef, useState } from 'react'
import { useInView } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
  UsersRound,
} from 'lucide-react'
import { projects } from './projectData'
import './projects.css'

type Language = 'nl' | 'en'
const labels = {
  en: {
    previous: 'Previous project',
    next: 'Next project',
    play: 'Play slideshow',
    pause: 'Pause slideshow',
    github: 'View on GitHub',
    users: 'Virtual users',
    slides: 'Project slideshow',
  },
  nl: {
    previous: 'Vorig project',
    next: 'Volgend project',
    play: 'Diavoorstelling starten',
    pause: 'Diavoorstelling pauzeren',
    github: 'Bekijk op GitHub',
    users: 'Virtuele bezoekers',
    slides: 'Diavoorstelling met projecten',
  },
}

function LoadGauge({ users, language }: { users: number; language: Language }) {
  // The number describes the configured workload, not measured throughput.
  const ring = 'M 183 327 A 153 153 0 1 1 417 327'
  return (
    <svg className="load-gauge" viewBox="0 0 600 420" fill="none">
      <defs>
        <linearGradient id="dial-gradient">
          <stop stopColor="#2050ff" />
          <stop offset=".57" stopColor="#139eff" />
          <stop offset="1" stopColor="#73f5ff" />
        </linearGradient>
        <radialGradient id="dial-core">
          <stop stopColor="#0d295d" />
          <stop offset="1" stopColor="#06132e" />
        </radialGradient>
      </defs>
      <g stroke="#1b80ec" strokeWidth="1.5">
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            opacity={0.13 + i * 0.055}
            d={
              'M0 ' +
              (252 - i * 4) +
              ' Q68 ' +
              (112 + i * 17) +
              ' 118 218 T238 221 H385 Q434 248 479 207 T600 ' +
              (233 - i * 9)
            }
          />
        ))}
      </g>
      <circle
        cx="300"
        cy="228"
        r="189"
        fill="#061a3966"
        stroke="#2263ac"
        strokeDasharray="1 9"
        strokeWidth="2"
      />
      <circle
        cx="300"
        cy="228"
        r="133"
        fill="url(#dial-core)"
        stroke="#114487"
      />
      <path d={ring} stroke="#122d60" strokeWidth="10" strokeLinecap="round" />
      <path
        className="load-ring"
        d={ring}
        pathLength="1"
        stroke="url(#dial-gradient)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      {Array.from({ length: 91 }, (_, i) => (
        <path
          key={i}
          d={i % 9 === 0 ? 'M300 47V62' : 'M300 53V61'}
          transform={'rotate(' + (-130 + (i * 260) / 90) + ' 300 228)'}
          stroke={i % 9 === 0 ? '#99e3ff' : '#308eed'}
          strokeWidth={i % 9 === 0 ? 2.5 : 1.5}
        />
      ))}
      <circle cx="417" cy="327" r="5" fill="#efffff" className="load-tip" />
      <UsersRound
        x="282"
        y="130"
        width="36"
        height="36"
        strokeWidth="1.6"
        color="#69cfff"
      />
      <g textAnchor="middle">
        <text x="300" y="235" className="load-count" fill="#f3faff">
          {users.toLocaleString(language === 'nl' ? 'nl-NL' : 'en-US')}
        </text>
        <text x="300" y="269" className="load-unit" fill="#8ad8ff">
          {labels[language].users}
        </text>
        <rect
          x="194"
          y="310"
          width="212"
          height="39"
          rx="9"
          stroke="#285595"
          fill="#081833"
        />
        <text x="300" y="335" className="load-command" fill="#a5ceff">
          atOnceUsers(<tspan fill="#64ebfe">{users}</tspan>)
        </text>
      </g>
    </svg>
  )
}

export function Projects({
  language,
  title,
}: {
  language: Language
  title: string
}) {
  const section = useRef<HTMLElement>(null)
  const visible = useInView(section, { amount: 0.25 })
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const t = labels[language]
  const count = projects.length
  function select(next: number) {
    setPlaying(false)
    setIndex((next + count) % count)
  }

  useEffect(() => {
    if (!playing || !visible) return
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % count),
      9000,
    )
    return () => window.clearInterval(timer)
  }, [playing, visible, count])

  return (
    <section
      id="projects"
      ref={section}
      aria-label={t.slides}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault()
          select(index + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}
    >
      <div className="wrap">
        <div className="projects-heading" data-enter>
          <h2>{title}</h2>
          {count > 1 && (
            <div className="slide-controls">
              <span className="slide-count">
                <b>{String(index + 1).padStart(2, '0')}</b> /{' '}
                {String(count).padStart(2, '0')}
              </span>
              <button
                type="button"
                aria-label={t.previous}
                onClick={() => select(index - 1)}
              >
                <ArrowLeft size={19} />
              </button>
              <button
                type="button"
                aria-label={playing ? t.pause : t.play}
                onClick={() => setPlaying(!playing)}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                type="button"
                aria-label={t.next}
                onClick={() => select(index + 1)}
              >
                <ArrowRight size={19} />
              </button>
            </div>
          )}
        </div>
        <div
          className="showcase"
          data-enter
          data-visible={visible}
          onTouchStart={(e) => {
            const point = e.touches[0]
            touch.current =
              e.touches.length === 1
                ? { x: point.clientX, y: point.clientY }
                : null
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return
            const dx = e.changedTouches[0].clientX - touch.current.x
            const dy = e.changedTouches[0].clientY - touch.current.y
            touch.current = null
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
              select(index + (dx < 0 ? 1 : -1))
          }}
          onFocus={() => setPlaying(false)}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setPlaying(false)
          }}
        >
          <div className="project-shutter" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ animationDelay: i * 32 + 'ms' }} />
            ))}
          </div>
          {projects.map((project, i) => (
            <article
              key={project.github}
              className="project-slide"
              data-active={index === i}
              inert={index !== i}
            >
              <div className="slide-art" aria-hidden="true">
                {project.visual.kind === 'load' ? (
                  <LoadGauge users={project.visual.users} language={language} />
                ) : (
                  <img
                    src={project.visual.src}
                    loading="lazy"
                    decoding="async"
                    alt=""
                  />
                )}
              </div>
              <div className="slide-copy">
                <div className="eyebrow">{project.category[language]}</div>
                <h3>{project.title[language]}</h3>
                <p>{project.description[language]}</p>
                <ul>
                  {project.tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
                <a
                  className="btn primary"
                  href={project.github}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {t.github}
                  <ArrowUpRight size={18} />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div className="slide-picker">
          {projects.map((project, i) => (
            <button
              key={project.github}
              aria-current={index === i ? 'true' : undefined}
              onClick={() => select(i)}
              aria-label={project.title[language]}
            />
          ))}
        </div>
        <span className="sr-only" aria-live={playing ? 'off' : 'polite'}>
          {index + 1} / {count} · {projects[index].title[language]}
        </span>
      </div>
    </section>
  )
}
