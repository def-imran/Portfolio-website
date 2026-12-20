import { useRef } from 'react'
import { useInView } from 'motion/react'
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

function Train() {
  return (
    <g className="train-entrance" transform="translate(0 257)">
      <g className="commuter-train" strokeLinejoin="round">
        <path d="M22 30H251" stroke="#092757" strokeWidth="7" />
        {[27, 80, 107, 165, 192, 245].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="32"
            r="4"
            fill="#05122e"
            stroke="#6bafff"
            strokeWidth="2"
          />
        ))}
        <path
          d="M0 26Q3 16 19 5Q25 1 36 1H235Q244 1 251 6Q268 17 272 26L266 30H6Z"
          fill="url(#train-shell)"
          stroke="#bceaff"
          strokeWidth="1.5"
        />
        <path d="M4 23H268L271 26L265 29H7Z" fill="#1155ce" />
        <path
          d="M9 17Q21 5 30 5H35L28 17ZM263 17Q251 5 242 5H237L244 17Z"
          fill="#0b2e61"
        />
        {[38, 114, 190].map((x) => (
          <g key={x} transform={'translate(' + x + ' 0)'}>
            <rect y="6" width="12" height="22" rx="2" fill="#1551b1" />
            <path d="M6 7V27" stroke="#8ac4fa" />
            <rect x="16" y="6" width="39" height="12" rx="2" fill="#06224f" />
            <path
              d="M18 11H54"
              stroke="#72dfff"
              strokeWidth="6"
              strokeDasharray="7 2"
            />
          </g>
        ))}
        <path d="M103 1V30M179 1V30" stroke="#081e42" strokeWidth="5" />
        <path d="M99 2V29M175 2V29" stroke="#2d6dc4" strokeWidth="2" />
        <path d="M271 24L346 18V32L271 27Z" fill="url(#headlight)" />
        <path d="M3 23H10" stroke="#ff928f" strokeWidth="3" />
        <path
          d="M262 23H270"
          stroke="white"
          strokeWidth="4"
          className="beacon"
        />
      </g>
    </g>
  )
}

function RailJourney({ paused }: { paused: boolean }) {
  const scene = useRef<HTMLDivElement>(null)
  const inView = useInView(scene)
  const path = 'M0 294H1200'
  return (
    <div
      ref={scene}
      className="rail-stage"
      data-enter
      data-static={paused || !inView}
    >
      <svg className="skyline" viewBox="0 0 1200 326" aria-hidden="true">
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
          <linearGradient id="train-shell" x2="0" y2="1">
            <stop stopColor="#edfbff" />
            <stop offset="1" stopColor="#62baff" />
          </linearGradient>
          <linearGradient id="headlight">
            <stop stopColor="#a4ebff" stopOpacity=".76" />
            <stop offset="1" stopColor="#65c8ff" stopOpacity="0" />
          </linearGradient>
          <mask
            id="city-mask"
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width="1200"
            height="326"
          >
            <rect width="1200" height="326" fill="url(#city-fade)" />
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
              d={'M' + x + ' 124V326'}
              stroke="#68c7ff"
              strokeWidth="1.5"
              strokeDasharray="3 5"
            />
            <circle cx={x} cy="124" r="12" stroke="#4aaafa" fill="#07397d" />
            <circle cx={x} cy="124" r="5" fill="#cdf6ff" className="beacon" />
            <text
              className="station-label"
              textAnchor="middle"
              x={x}
                y="46"
              fill="#87caff"
            >
              {x === 300 ? 'Amsterdam' : 'Schiphol'}
            </text>
            <path
                d={'M' + x + ' 61V112'}
              stroke="#68c7ff"
              strokeDasharray="3 5"
            />
          </g>
        ))}
        <g mask="url(#city-mask)">
          <g className="route-guide">
            <path d="M0 301H1200" stroke="#143360" strokeWidth="11" />
            <path
              d="M0 300H1200"
              stroke="#427dc2"
              strokeDasharray="3 10"
              strokeWidth="4"
            />
            <path d={path} stroke="#5bbbff" strokeWidth="2" />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                transform={'translate(' + (50 + i * 100) + ' 306)'}
                d="M-17 0H17L6 10V20H-6V10Z"
                fill="#123565"
              />
            ))}
          </g>
          <path
            className="route-echo beacon"
            d={path}
            pathLength="1"
            stroke="#acfbff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray=".16 1"
          />
          <Train />
        </g>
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
        <RailJourney paused={paused} />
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
