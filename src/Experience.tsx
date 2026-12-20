import { useEffect, useRef } from 'react'
import {
  motion,
  useReducedMotion,
  useInView,
  useMotionValue,
  useTransform,
} from 'motion/react'
import { MapPin, Plane, Store } from 'lucide-react'
import profile from './profile.json'
import './experience.css'

// All scenery shares a baseline at y=244. The two route markers align with
// the centres of the job entries below the illustration.
const roofs = [
  'M0 0 L0 -4 H5 V-10 H10 V-16 H14 V-20 H22 V-16 H26 V-10 H31 V-4 H36 V0',
  'M0 0 V-3 H4 Q12 -3 12 -14 L18 -19 24 -14 Q24 -3 32 -3 H36 V0',
  'M0 0 V-5 H3 L18 -17 33 -5 H36 V0',
  'M0 0 V-5 H9 V-13 H7 L18 -20 29 -13 H27 V-5 H36 V0',
]

function CanalHouses() {
  const heights = [44, 58, 46, 63, 54, 72, 60, 53, 65, 50, 39]
  return (
    <g stroke="#3677bb" strokeWidth="1.1" strokeLinejoin="round">
      {heights.map((height, i) => (
        <g
          key={i}
          className="canal-house"
          style={{ animationDelay: 0.1 + i * 0.032 + 's' }}
          transform={'translate(' + (i * 37 - 10) + ' ' + (244 - height) + ')'}
        >
          <rect width="36" height={height} fill="url(#facade)" />
          <path d={roofs[i % roofs.length]} fill="#0b2754" />
          <rect
            x="16"
            y="-10"
            width="4"
            height="6"
            fill="#52baff"
            stroke="none"
          />
          <path d="M0 2H36" stroke="#59a9eb" />
          <path d={'M13 ' + height + 'v-14h10v14'} fill="#040d22" />
          {Array.from(
            { length: Math.floor((height - 16) / 14) * 3 },
            (_, n) => (
              <rect
                key={n}
                x={5 + (n % 3) * 11}
                y={7 + Math.floor(n / 3) * 14}
                width="4"
                height="8"
                stroke="none"
                fill={(n * 7 + i * 13) % 5 < 2 ? '#6dcbff' : '#1f518b'}
                opacity={n % 4 === 0 ? 0.55 : 1}
              />
            ),
          )}
        </g>
      ))}
      <path
        d="M367 244 Q463 190 557 244 H517 Q461 212 407 244Z"
        fill="#0b2551"
      />
      <path d="M380 231Q462 187 545 231" fill="none" />
      {[403, 461, 520].map((x) => (
        <g
          key={x}
          transform={'translate(' + x + ' ' + (x === 461 ? 216 : 226) + ')'}
        >
          <path d="M0 0v-20" />
          <circle r="2" cy="-20" fill="#b5ecff" className="beacon" />
        </g>
      ))}
    </g>
  )
}

function Airport() {
  return (
    <g stroke="#438ddd" strokeLinejoin="round" fill="url(#facade)">
      <path d="M675 244V229H724V215L760 198H844L894 223H929V244Z" />
      <path
        d="M724 216H876M738 244V219H864V244"
        fill="url(#terminal-windows)"
      />
      <path d="M978 244V209H1046V183H1200V244Z" />
      <path
        d="M1036 182L1200 173V188H1041ZM995 240V215H1200V240Z"
        fill="url(#terminal-windows)"
      />
      <g className="control-tower" transform="translate(969 244)">
        <path d="M-12 0L-10 -102L-24 -112V-123H24V-112L10 -102L12 0Z" />
        <path
          d="M-21 -121L-32 -143H32L21 -121Z"
          fill="#145294"
          stroke="#82dcff"
        />
        <path d="M-35 -144H35L21 -151H-21Z M-28 -118H28V-114H-28Z" />
        <path d="M0 -181V-151M-15 -164V-151M13 -170V-151M-5 -102V0M5 -102V0M-16 -143L-11 -122M0 -143V-122M16 -143L11 -122" />
        <path
          d="M-30 -139H30M-25 -126H25"
          stroke="#7edfff"
          strokeWidth="2"
          className="beacon"
        />
        <circle
          cy="-182"
          r="2.6"
          stroke="none"
          fill="#c6f4ff"
          className="beacon"
        />
      </g>
      <g transform="translate(1096 200)" fill="#0a2351">
        <path d="M-86 23L-76 17H-14L22 -8H32L12 17H61L83 -13H92L87 18L96 20L83 24L33 29H-63Q-100 29 -86 23Z" />
        <path d="M-74 22H58" stroke="#84d9ff" strokeDasharray="2 3" />
        <path d="M-42 29V38M35 29V38M-48 38H-36M28 38H41" strokeWidth="3" />
      </g>
      {[681, 899, 1026].map((x) => (
        <g key={x} transform={'translate(' + x + ' 244)'}>
          <path d="M0 0V-56H-7M0 -56H7" />
          <path
            d="M-7 -55H7"
            stroke="#b8efff"
            strokeWidth="3"
            className="beacon"
          />
        </g>
      ))}
    </g>
  )
}

function FlightPath({ paused }: { paused: boolean }) {
  const scene = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const inView = useInView(scene)
  const position = useMotionValue(0)
  const visibility = useTransform(position, [0, 0.06, 0.94, 1], [0, 1, 1, 0])
  const trail = useTransform(position, [0.9, 1], [1, 0])

  useEffect(() => {
    if (paused || reduced || !inView) return
    const flightMs = 12000
    const start = performance.now() - position.get() * flightMs
    let frame = 0
    function fly(now: number) {
      position.set((Math.max(0, now - start) % flightMs) / flightMs)
      frame = requestAnimationFrame(fly)
    }
    frame = requestAnimationFrame(fly)
    return () => cancelAnimationFrame(frame)
  }, [inView, paused, reduced, position])
  // Point and tangent of the route's quadratic curve in the SVG viewBox.
  const aircraft = useTransform(position, (t) => {
    const y = 124 - 400 * t * (1 - t)
    const angle = (Math.atan2(800 * t - 400, 600) * 180) / Math.PI
    return (
      'translate(' +
      (300 + 600 * t) +
      'px, ' +
      y +
      'px) rotate(' +
      angle +
      'deg)'
    )
  })
  const still = reduced || (paused && position.get() === 0)
  const path = 'M300 124 Q600 -76 900 124'
  return (
    <div ref={scene} className="flight-stage" data-enter>
      <svg
        className="skyline"

        viewBox="0 0 1200 252"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="facade" x2="0" y2="1">
            <stop stopColor="#0d3369" />
            <stop offset="1" stopColor="#06142e" />
          </linearGradient>
          <pattern
            id="terminal-windows"
            width="13"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <rect width="13" height="8" fill="#0c2450" />
            <rect width="10" height="5" fill="#2872b5" />
          </pattern>
          <linearGradient id="city-fade">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".09" stopColor="white" />
            <stop offset=".91" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="city-mask">
            <rect width="1200" height="252" fill="url(#city-fade)" />
          </mask>
          <linearGradient
            id="scan-light"
            gradientUnits="userSpaceOnUse"
            x2="1200"
          >
            <stop stopColor="#007aff" stopOpacity="0" />
            <stop offset=".23" stopColor="#2faaff" />
            <stop offset=".5" stopColor="#dbffff" />
            <stop offset=".77" stopColor="#2faaff" />
            <stop offset="1" stopColor="#007aff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="scan-trail" x2="0" y2="1">
            <stop stopColor="#23beff" stopOpacity=".4" />
            <stop offset="1" stopColor="#1669ff" stopOpacity="0" />
          </linearGradient>
          <pattern
            id="scan-grid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M32 0H0V32"
              fill="none"
              stroke="#62dcff"
              strokeOpacity=".6"
            />
          </pattern>
          <clipPath id="scan-area">
            <rect width="1200" height="246" />
          </clipPath>
        </defs>
        <g mask="url(#city-mask)" className="cityscape">
          {Array.from({ length: 120 }, (_, i) => {
            const h = 14 + ((i * 47) % 37) + 32 * Math.cos(i * 0.05) ** 2
            return (
              <rect
                key={i}
                x={i * 10}
                y={244 - h}
                height={h}
                width={7 + (i % 17)}
                fill="#0b2350"
                opacity=".65"
              />
            )
          })}
          <CanalHouses />
          <Airport />
          <path d="M0 244H1200" stroke="#2f74c6" />
          <path
            d="M0 249H1200"
            stroke="#488ee8"
            strokeDasharray="1 9"
            strokeWidth="4"
          />
        </g>
        <g clipPath="url(#scan-area)" mask="url(#city-mask)">
          <g className="city-scan">
            <rect width="1200" height="104" fill="url(#scan-trail)" />
            <rect width="1200" height="64" fill="url(#scan-grid)" />
            <path
              d="M0 0H1200"
              stroke="url(#scan-light)"
              strokeWidth="2.5"
              className="beacon"
            />
          </g>
        </g>
        {[300, 900].map((x) => (
          <g
            key={x}
            className={x === 300 ? 'route-pin' : 'route-pin destination'}
          >
            <circle
              className="route-ping"
              cx={x}
              cy="124"
              r="12"
              stroke="#6de5ff"
              fill="none"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={'M' + x + ' 124V252'}
              stroke="#68c7ff"
              strokeWidth="1.5"
              strokeDasharray="3 5"
            />
            <circle cx={x} cy="124" r="12" stroke="#4aaafa" fill="#07397d" />
            <circle cx={x} cy="124" r="5" fill="#cdf6ff" className="beacon" />
          </g>
        ))}
        <path
          d={path}
          fill="none"
          stroke="#50a6ff"
          strokeWidth="2.2"
          className="route-guide"
          strokeDasharray="6 8"
        />
        <path
          className="route-echo beacon"
          d={path}
          fill="none"
          pathLength="1"
          stroke="#acfbff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray=".16 1"
        />
        <motion.path
          d={path}
          fill="none"
          stroke="#75dcff"
          strokeWidth="2.4"
          className="beacon"
          style={{
            pathLength: still ? 0.5 : position,
            opacity: still ? 1 : trail,
          }}
        />
        <motion.g
          style={{
            opacity: still ? 1 : visibility,
            transform: still ? 'translate(600px, 24px)' : aircraft,
            transformOrigin: '0px 0px',
          }}
          className="jet"
        >
          <path
            d="M32 0Q31 -4 20 -4H7L-10 -25H-15L-7 -4H-21L-28 -12H-31L-28 0L-31 12H-28L-21 4H-7L-15 25H-10L7 4H20Q31 4 32 0Z"
            fill="#e1f7ff"
          />
          <path d="M-25 0H27" stroke="#79caff" strokeWidth="2" />
        </motion.g>
      </svg>
    </div>
  )
}

type ExperienceProps = {
  language: 'en' | 'nl'
  title: string
  introduction: string
  paused: boolean
}

export function Experience({
  language,
  title,
  introduction,
  paused,
}: ExperienceProps) {
  return (
    <section id="experience">
      <div className="wrap">
        <div className="journey-heading" data-enter>
          <div className="journey-horizon" aria-hidden="true" />
          <h2>{title}</h2>
          <p>{introduction}</p>
        </div>
        <FlightPath paused={paused} />
        <ol className="career" data-enter>
          {profile.experience
            .slice()
            .reverse()
            .map((job) => {
              const Icon = job.org === 'Action' ? Store : Plane
              return (
                <li key={job.org}>
                  <span className="milestone">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <span className="mono">{job.date[language]}</span>
                  <h3>{job.title[language]}</h3>
                  <strong>{job.org}</strong>
                  <p>
                    <MapPin size={15} aria-hidden="true" />
                    {job.detail[language]}
                  </p>
                </li>
              )
            })}
        </ol>
      </div>
    </section>
  )
}
