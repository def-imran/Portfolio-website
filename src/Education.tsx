import { useEffect, useRef, useState } from 'react'
import { Atom, BadgeCheck, Cpu } from 'lucide-react'
import { motion, useInView, useReducedMotion } from 'motion/react'
import profile from './profile.json'
import './education.css'

type Language = 'nl' | 'en'
type EducationProps = { language: Language; title: string; paused: boolean }

const text = {
  nl: {
    intro:
      'Op de havo wilde ik begrijpen hoe de natuur werkt. Bij HBO-ICT stel ik diezelfde vraag over computers en netwerken.',
    secondary: 'Middelbare school',
  },
  en: {
    intro:
      'At school, I wanted to understand how the natural world works. In my HBO-ICT degree, I ask the same question about computers and networks.',
    secondary: 'High school',
  },
}

// Match points on each orbit and chip edge by angle. Equal point counts
// let Motion interpolate the outlines, including during a quick reversal.
function outline(layer: number, chip: boolean) {
  const angle = (layer * Math.PI) / 3
  const points = Array.from({ length: 144 }, (_, i) => {
    const t = (i * Math.PI) / 72
    const a = t + angle
    const x = Math.cos(a),
      y = Math.sin(a)
    const radius = (111 - layer * 14) / Math.pow(x ** 18 + y ** 18, 1 / 18)
    const u = 200 * Math.cos(t),
      v = 72 * Math.sin(t)
    const px = chip ? x * radius : u * Math.cos(angle) - v * Math.sin(angle)
    const py = chip ? y * radius : u * Math.sin(angle) + v * Math.cos(angle)
    return px.toFixed(2) + ' ' + py.toFixed(2)
  })
  return 'M' + points.join('L') + 'Z'
}

const tracks = ['#52dfff', '#468aff', '#939aff'].map((color, i) => ({
  color,
  atom: outline(i, false),
  chip: outline(i, true),
}))

function CircuitBoard() {
  return (
    <g>
      {[0, 90, 180, 270].map((angle) => (
        <g key={angle} transform={'rotate(' + angle + ')'}>
          {Array.from({ length: 15 }, (_, i) => {
            const x = (i - 7) * 12
            const endX = x * 1.65
            const endY = 205 + ((i * 37 + angle) % 46)
            const path =
              'M' +
              x +
              ' 115v' +
              (20 + (i % 3) * 8) +
              'l' +
              (endX - x) +
              ' ' +
              Math.abs(endX - x) +
              'V' +
              endY
            return (
              <g key={i}>
                <path d={path} fill="none" stroke="#2558ac" strokeWidth="1.5" />
                {i % 2 === 0 && (
                  <path
                    d={path}
                    className="chip-pulse"
                    stroke="#61ddff"
                    fill="none"
                    strokeWidth="2"
                    strokeDasharray="12 165"
                    style={{ animationDelay: -i * 0.51 + 's' }}
                  />
                )}
                <circle
                  cx={endX}
                  cy={endY}
                  r="3"
                  stroke="#408ce5"
                  fill="#07182f"
                />
                <rect
                  x={x - 3.5}
                  y="109"
                  width="7"
                  height="14"
                  rx="2"
                  fill="#508ed9"
                />
              </g>
            )
          })}
        </g>
      ))}
      <rect
        x="-111"
        y="-111"
        width="222"
        height="222"
        rx="11"
        fill="url(#cpu-shell)"
        stroke="#bceaff"
      />
      <rect x="-86" y="-86" width="172" height="172" rx="10" fill="#061938" />
      <rect
        x="-70"
        y="-70"
        width="140"
        height="140"
        rx="6"
        fill="url(#cpu-core)"
        stroke="#316bd5"
      />
      <path
        d="M-19 -22L-43 0L-19 22M19 -22L43 0L19 22M8 -34L-8 34"
        stroke="#b9f4ff"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="chip-code"
      />
    </g>
  )
}

function StudyGraphic({ chip, paused }: { chip: boolean; paused: boolean }) {
  const reduced = useReducedMotion()
  const scene = useRef<SVGSVGElement>(null)
  const inView = useInView(scene)
  const staticView = paused || reduced
  const duration = staticView ? 0 : 0.85
  return (
    <svg
      ref={scene}
      viewBox="-290 -265 580 530"
      aria-hidden="true"
      className="study-art"
      data-static={staticView || !inView}
    >
      <defs>
        <radialGradient id="atom-core" cx="39%" cy="35%" r="65%">
          <stop stopColor="#ffffff" />
          <stop offset=".23" stopColor="#b0faff" />
          <stop offset=".6" stopColor="#268fff" />
          <stop offset="1" stopColor="#0d31c6" />
        </radialGradient>
        <linearGradient id="cpu-shell" x2="1" y2="1">
          <stop stopColor="#86caff" />
          <stop offset=".22" stopColor="#163c85" />
          <stop offset=".54" stopColor="#081f4d" />
          <stop offset=".8" stopColor="#4169a4" />
          <stop offset="1" stopColor="#0b214b" />
        </linearGradient>
        <radialGradient id="cpu-core">
          <stop stopColor="#1062de" />
          <stop offset="1" stopColor="#0a235c" />
        </radialGradient>
      </defs>
      <g className="study-dial" fill="none" stroke="#2e63aa">
        <circle r="232" strokeDasharray="2 8" opacity=".8" />
        <circle r="214" opacity=".3" />
        <circle r="142" strokeDasharray="1 9" opacity=".7" />
        {[0, 90, 180, 270].map((angle) => (
          <path
            key={angle}
            transform={'rotate(' + angle + ')'}
            d="M-16 -224H16M0 -216V-232"
            stroke="#438bdc"
          />
        ))}
      </g>
      <motion.g
        initial={false}
        animate={{ opacity: chip ? 1 : 0, scale: chip ? 1 : 0.6 }}
        transition={{
          duration: duration * 0.55,
          delay: chip ? duration * 0.4 : 0,
        }}
      >
        <CircuitBoard />
      </motion.g>
      <motion.g
        initial={false}
        animate={{ opacity: chip ? 0 : 1 }}
        transition={{ duration: duration * 0.4 }}
      >
        <g className="science-notes">
          <text x="-246" y="-125">
            F = ma
          </text>
          <text x="169" y="-141">
            E = mc²
          </text>
          <text x="-239" y="146">
            λ = v/f
          </text>
          <text x="183" y="128">
            H₂O
          </text>
        </g>
        <circle r="54" className="atom-halo" fill="#1263fc" />
        <circle r="35" fill="url(#atom-core)" />
        <circle r="47" fill="none" stroke="#6bdeff" strokeOpacity=".33" />
      </motion.g>
      {tracks.map(({ atom, chip: square, color }, i) => (
        <g
          key={color}
          className="study-orbit"
          style={
            { '--start-angle': 180 - i * 60 + 'deg' } as React.CSSProperties
          }
          stroke={color}
          fill="none"
          strokeWidth="1.6"
        >
          <motion.path
            id={'orbit-' + i}
            initial={false}
            animate={{ d: chip ? square : atom }}
            transition={{ duration, ease: [0.4, 0, 0.2, 1] }}
            ref={(path) => {
              path?.setAttribute('pathLength', '1000')
            }}
          />
          <use
            href={'#orbit-' + i}
            className="orbit-light"
            strokeWidth="5"
            opacity=".38"
          />
          <g
            className="electron"
            style={{
              animationDuration: 6.2 + i * 1.1 + 's',
              animationDelay: -(i * 2.7 + 0.7) + 's',
            }}
            strokeDasharray="1 999"
            strokeLinecap="round"
          >
            <use
              href={'#orbit-' + i}
              strokeWidth="21"
              className="orbit-light"
            />
            {[8, 17, 26, 35].map((distance, index) => (
              <use
                key={distance}
                href={'#orbit-' + i}
                strokeWidth={6 - index}
                strokeDasharray={
                  '0 ' + (1000 - distance - 8) + ' 8 ' + distance
                }
                opacity={0.75 - index * 0.18}
              />
            ))}
            <use href={'#orbit-' + i} strokeWidth="13" />
            <use href={'#orbit-' + i} strokeWidth="7" stroke="white" />
          </g>
        </g>
      ))}
    </svg>
  )
}

export function Education({ language, title, paused }: EducationProps) {
  const section = useRef<HTMLElement>(null)
  const inView = useInView(section, { amount: 0.25 })
  const reduced = useReducedMotion()
  const [degree, school] = profile.education
  const [selected, setSelected] = useState(school)
  const t = text[language]

  useEffect(() => {
    if (!inView) {
      setSelected(school)
      return
    }
    if (paused || reduced) return
    const timer = window.setTimeout(() => {
      setSelected(selected === school ? degree : school)
    }, 7000)
    return () => window.clearTimeout(timer)
  }, [inView, paused, reduced, selected, degree, school])

  return (
    <section id="education" ref={section}>
      <div className="wrap study-layout">
        <div>
          <div className="study-heading" data-enter>
            <h2>{title}</h2>
            <p className="study-intro">{t.intro}</p>
          </div>
          <ol className="study-timeline" data-enter>
            {profile.education.map((item) => {
              const Icon = item === degree ? Cpu : Atom
              return (
                <li key={item.org}>
                  <button
                    type="button"
                    onClick={() => setSelected(item)}
                    aria-pressed={selected === item}
                  >
                    <span className="study-icon">
                      <Icon size={24} aria-hidden="true" />
                    </span>
                    <span className="study-body">
                      <span className="mono">{item.date[language]}</span>
                      <strong>{item.title[language]}</strong>
                      <span className="study-school">
                        {item.org}
                        {item === school && <span>{t.secondary}</span>}
                      </span>
                      <span className="study-details">
                        {item === degree && (
                          <BadgeCheck size={17} aria-hidden="true" />
                        )}
                        {item.detail[language]}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
        <div className="study-visual" data-enter="center">
          <StudyGraphic chip={selected === degree} paused={paused} />
        </div>
      </div>
    </section>
  )
}
