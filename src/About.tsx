import { useRef, useState, type PointerEvent } from 'react'
import { Cloud, ShieldCheck, Workflow } from 'lucide-react'
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react'
import about from './about.json'
import './about.css'

const icons = [Cloud, Workflow, ShieldCheck]
const surface =
  'M-151 -6 L-13 -73 Q0 -79 13 -73 L151 -6 Q164 0 151 7 L13 74 Q0 80 -13 74 L-151 7 Q-164 0 -151 -6Z'
const rim = 'M-157 0 Q-157 4 -151 7 L-13 74 Q0 80 13 74 L151 7 Q157 4 157 0'
const traces = [
  'M0 0 L95 46 H166 L224 74 H286',
  'M0 0 L122 59 H153 L226 94 H278',
  'M0 0 L174 84 V103 L220 125',
  'M0 0 L142 -69 H198 L261 -100 H300',
  'M0 0 L182 -88 V-112 L254 -147',
  'M0 0 L182 0 L236 -26 H294',
]

function Plate({ level, active }: { level: number; active: boolean }) {
  const edge = active ? '#7ceaff' : '#2879e9'
  return (
    <g transform={'translate(300 ' + (346 - level * 86) + ')'}>
      <g className="plate" data-active={active}>
        <path
          d={surface}
          fill="#126cff"
          filter="url(#stack-halo)"
          opacity={active ? 0.9 : 0.3}
        />
        <path
          d={surface}
          transform="translate(0 26)"
          fill="#061536"
          stroke={edge}
        />
        <path
          d={
            rim +
            'v26 Q157 30 151 33 L13 100 Q0 106 -13 100 L-151 33 Q-157 30 -157 26Z'
          }
          fill="url(#stack-edge)"
          stroke={edge}
        />
        <path
          d={rim}
          transform="translate(0 23)"
          stroke={edge}
          fill="none"
          opacity=".8"
        />
        <g transform="translate(-134 26) skewY(26)">
          {Array.from({ length: 14 }, (_, i) => (
            <rect
              key={i}
              x={i * 5}
              width="2.5"
              height="9"
              rx="1"
              fill="#020b25"
              stroke="#1462c5"
              strokeWidth=".45"
            />
          ))}
        </g>
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={110 + i * 11}
            cy={40 - i * 5.3}
            r="2.45"
            fill={i === 0 ? '#3d87ff' : '#9df8ff'}
            className="signal"
          />
        ))}
        <path
          d={surface}
          fill="url(#stack-glass)"
          stroke={edge}
          strokeWidth="1.6"
        />
        <path
          d={surface}
          transform="scale(.91)"
          fill="url(#stack-grid)"
          stroke="#59c6ff"
          strokeOpacity=".38"
        />
        <path
          d={rim}
          fill="none"
          stroke={edge}
          strokeWidth={active ? 3 : 1.4}
          className="signal"
        />
        <g transform="scale(1 .47)" fill="none" stroke={edge}>
          <circle r="77" opacity=".4" />
          <circle r="67" strokeDasharray="2 6" strokeWidth="3" />
          <circle r="54" strokeWidth="2" className="signal" />
          <circle r="47" fill="#149dff" fillOpacity=".24" />
        </g>
      </g>
    </g>
  )
}

function Infrastructure({
  selected,
  paused,
}: {
  selected: number
  paused: boolean
}) {
  const Icon = icons[selected]
  const horizontal = useMotionValue(0)
  const vertical = useMotionValue(0)
  const rotateY = useSpring(horizontal, { stiffness: 120, damping: 20 })
  const rotateX = useSpring(vertical, { stiffness: 120, damping: 20 })
  const reduced = useReducedMotion()

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (paused || reduced || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    horizontal.set(((event.clientX - box.left) / box.width - 0.5) * 22)
    vertical.set((0.5 - (event.clientY - box.top) / box.height) * 14)
  }

  return (
    <div
      className="stack-stage"
      aria-hidden="true"
      onPointerMove={tilt}
      onPointerLeave={() => {
        horizontal.set(0)
        vertical.set(0)
      }}
    >
      <motion.svg viewBox="0 0 600 480" style={{ rotateX, rotateY }}>
        <defs>
          <linearGradient id="stack-edge">
            <stop stopColor="#0d51af" />
            <stop offset=".04" stopColor="#092d68" />
            <stop offset=".46" stopColor="#0e438d" />
            <stop offset=".5" stopColor="#196adb" />
            <stop offset=".55" stopColor="#0b3175" />
            <stop offset=".96" stopColor="#051736" />
            <stop offset="1" stopColor="#1152aa" />
          </linearGradient>
          <radialGradient id="stack-glass">
            <stop stopColor="#198aff" />
            <stop offset=".65" stopColor="#0b3886" />
            <stop offset="1" stopColor="#081d4b" />
          </radialGradient>
          <linearGradient id="stack-beam" x2="0" y2="1">
            <stop stopColor="#32afff" stopOpacity="0" />
            <stop offset="1" stopColor="#25caff" stopOpacity=".4" />
          </linearGradient>
          <pattern
            id="stack-grid"
            width="30"
            height="15"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0L30 15M0 15L30 0"
              fill="none"
              stroke="#66bfff"
              strokeWidth=".6"
              opacity=".28"
            />
          </pattern>
          <filter id="stack-halo" x="-60%" y="-90%" width="220%" height="280%">
            <feGaussianBlur stdDeviation="17" />
          </filter>
        </defs>

        {[-1, 1].map((side) => (
          <g
            key={side}
            transform={'translate(300 350) scale(' + side + ' 1)'}
            fill="none"
          >
            {traces.map((d, i) => (
              <g key={d}>
                <path d={d} stroke="#1b4580" />
                <path
                  className="pulse"
                  d={d}
                  stroke="#54cfff"
                  strokeWidth="2"
                  strokeDasharray="12 320"
                  style={{ animationDelay: -i * 0.71 + 's' }}
                />
              </g>
            ))}
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <Plate key={i} level={i} active={selected === i} />
        ))}
        <path
          d="M249 170L226 51H374L351 170Q300 204 249 170"
          fill="url(#stack-beam)"
        />
        <g className="hologram">
          <g key={selected} className="stack-symbol">
            <Icon
              x="251"
              y="34"
              width="98"
              height="98"
              stroke="#c3f6ff"
              strokeWidth="1.4"
              fill="#1076ed"
              fillOpacity=".32"
            />
          </g>
        </g>
      </motion.svg>
    </div>
  )
}

export function About({
  language,
  title,
  paused,
}: {
  language: 'en' | 'nl'
  title: string
  paused: boolean
}) {
  const [selected, setSelected] = useState(2)
  const stack = useRef<HTMLElement>(null)
  const visible = useInView(stack)
  return (
    <section id="about">
      <div className="wrap about-layout">
        <div className="about-copy">
          <h2>{title}</h2>
          <p>{about.introduction[language]}</p>
          <p>{about.experience[language]}</p>
          <p>{about.goal[language]}</p>
        </div>
        <figure ref={stack} className="stack" data-paused={paused || !visible}>
          <Infrastructure selected={selected} paused={paused} />
          <div
            className="topics"
            role="group"
            aria-label={language === 'nl' ? 'Mijn interesses' : 'My interests'}
          >
            {about.interests.map((topic, i) => {
              const Icon = icons[i]
              return (
                <button
                  key={topic.label.en}
                  aria-pressed={selected === i}
                  onClick={() => setSelected(i)}
                >
                  <Icon size={16} aria-hidden="true" />
                  {topic.label[language]}
                </button>
              )
            })}
          </div>
          <figcaption aria-live="polite">
            {about.interests[selected].question[language]}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
