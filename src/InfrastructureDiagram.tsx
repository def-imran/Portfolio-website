import { Boxes, Container, GitBranch, Layers, LockKeyhole } from 'lucide-react'

const nodes = [
  {
    name: 'GitHub Actions',
    Icon: GitBranch,
    x: 104,
    y: 80,
    wire: 'M136 80H172L243 151',
  },
  {
    name: 'Terraform',
    Icon: Layers,
    x: 496,
    y: 80,
    wire: 'M464 80H428L357 151',
  },
  {
    name: 'Docker',
    Icon: Container,
    x: 104,
    y: 307,
    wire: 'M136 307H172L237 242',
  },
  { name: 'GKE', Icon: Boxes, x: 496, y: 307, wire: 'M464 307H428L363 242' },
]

export function InfrastructureDiagram() {
  return (
    <svg
      className="infra-diagram"
      viewBox="0 0 600 420"
      fill="none"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id="infra-deck" x2="0" y2="1">
          <stop stopColor="#0d4eb8" />
          <stop offset="1" stopColor="#0a2351" />
        </linearGradient>
        <linearGradient id="infra-edge">
          <stop stopColor="#092b70" />
          <stop offset=".5" stopColor="#156ce5" />
          <stop offset=".51" stopColor="#1346ac" />
          <stop offset="1" stopColor="#061e50" />
        </linearGradient>
        <linearGradient id="infra-shield" x2=".8" y2="1">
          <stop stopColor="#71edff" />
          <stop offset=".42" stopColor="#1f89ff" />
          <stop offset="1" stopColor="#1033b5" />
        </linearGradient>
      </defs>
      <g stroke="#408cee" opacity=".48">
        <circle
          cx="300"
          cy="210"
          r="169"
          strokeDasharray="1 9"
          strokeWidth="2"
        />
        <ellipse cx="300" cy="298" rx="131" ry="58" />
        <ellipse cx="300" cy="298" rx="145" ry="67" strokeDasharray="3 7" />
      </g>
      {nodes.map(({ name, Icon, x, y, wire }, i) => (
        <g key={name}>
          <path d={wire} stroke="#2160ad" strokeWidth="2" />
          <path
            d={wire}
            className="infra-pulse"
            pathLength="100"
            stroke="#88eeff"
            strokeLinecap="round"
            strokeWidth="3"
            strokeDasharray="10 90"
            style={{ animationDelay: -i * 0.65 + 's' }}
          />
          <circle
            cx={x}
            cy={y}
            r="32"
            fill="#081b3d"
            stroke="#368def"
            strokeWidth="1.5"
          />
          <Icon
            x={x - 15}
            y={y - 15}
            width="30"
            height="30"
            color="#8adfff"
            strokeWidth="1.6"
          />
          <text x={x} y={y + 60} textAnchor="middle" fill="#c6deff">
            {name}
          </text>
        </g>
      ))}
      {[290, 255, 220].map((y, i) => (
        <g
          key={y}
          transform={'translate(300 ' + y + ')'}
          stroke={i === 2 ? '#6fdfff' : '#3185ee'}
          strokeWidth="1.5"
        >
          <path d="M-112 0V15L0 68L112 15V0Z" fill="url(#infra-edge)" />
          <path d="M-112 0L0 -53L112 0L0 53Z" fill="url(#infra-deck)" />
          <path d="M-87 0L0 -41L87 0L0 41Z" opacity=".55" />
          <path
            d="M-94 16l22 10"
            stroke="#96faff"
            strokeWidth="4"
            strokeDasharray="3 4"
          />
          <path d="M70 27l24 -11" stroke="#59e9ff" strokeWidth="3" />
        </g>
      ))}
      <g className="infra-lock">
        <path
          d="M300 75Q332 99 366 102V149Q366 200 300 236Q234 200 234 149V102Q268 99 300 75Z"
          fill="url(#infra-shield)"
          stroke="#a3efff"
          strokeWidth="2.5"
        />
        <path
          d="M300 88Q329 107 355 111V149Q355 194 300 223Q245 194 245 149V111Q271 107 300 88Z"
          fill="#0c3688"
          fillOpacity=".45"
          stroke="#8feaff"
        />
        <LockKeyhole
          x="272"
          y="126"
          width="56"
          height="56"
          color="#e5fbff"
          strokeWidth="1.7"
        />
      </g>
    </svg>
  )
}
