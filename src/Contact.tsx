import { memo, useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView } from 'motion/react'
import { Copy, Check, Mail, Phone, MapPin } from 'lucide-react'
import profile from './profile.json'
import './contact.css'

const labels = {
  en: {
    title: 'Let’s get in touch',
    email: 'Email',
    phone: 'Phone',
    copy: 'Copy',
    copied: 'Copied',
    failed: 'Select the text to copy it manually.',
  },
  nl: {
    title: 'Laten we kennismaken',
    email: 'E-mail',
    phone: 'Telefoon',
    copy: 'Kopieer',
    copied: 'Gekopieerd',
    failed: 'Selecteer de tekst om die zelf te kopiëren.',
  },
}
type Language = keyof typeof labels

// Each side of the wave converges on the same point below the paper plane.
const Signal = memo(function Signal() {
  return (
    <div className="signal-art" data-enter="center" aria-hidden="true">
      <svg
        className="signal-lines"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="wave-ink">
            <stop stopColor="#2854ff" />
            <stop offset=".58" stopColor="#277cff" />
            <stop offset="1" stopColor="#72ebff" />
          </linearGradient>
        </defs>
        {[0, 1].map((side) => (
          <g
            key={side}
            transform={side ? 'translate(1440 0) scale(-1 1)' : undefined}
          >
            {Array.from({ length: 19 }, (_, i) => {
              const k = i - 9
              const d =
                'M-12 ' +
                (120 + k * 9) +
                ' C160 ' +
                (285 - k * 16) +
                ' 260 ' +
                (-80 + k * 13) +
                ' 422 ' +
                (130 + k * 3) +
                ' S650 144 720 144'
              return (
                <g key={i}>
                  <path
                    d={d}
                    className="signal-strand"
                    pathLength="1"
                    style={{ animationDelay: Math.abs(k) * 18 + 'ms' }}
                    stroke="url(#wave-ink)"
                    opacity={0.62 - Math.abs(k) * 0.05}
                  />
                  {i % 5 === 1 && (
                    <path
                      d={d}
                      pathLength="100"
                      stroke="#8beaff"
                      strokeWidth="2"
                      strokeDasharray="1.8 98.2"
                      strokeLinecap="round"
                      className="signal-packet"
                      style={{ animationDelay: -(i * 0.6 + side * 0.4) + 's' }}
                    />
                  )}
                </g>
              )
            })}
          </g>
        ))}
      </svg>
      <svg
        viewBox="0 0 128 128"
        className="paper-plane"
        fill="none"
        strokeLinejoin="round"
        strokeWidth="1.3"
      >
        <defs>
          <linearGradient id="paper-top" x2="1" y2=".6">
            <stop stopColor="#188fff" />
            <stop offset="1" stopColor="#b2f6ff" />
          </linearGradient>
          <linearGradient id="paper-wing" x2=".8" y2="1">
            <stop stopColor="#84edff" />
            <stop offset=".55" stopColor="#3696ff" />
            <stop offset="1" stopColor="#1148dc" />
          </linearGradient>
        </defs>
        <path d="M43 74L51 111L116 14Z" fill="#1442b5" stroke="#329aff" />
        <path d="M51 111L59 83L83 91Z" fill="#0072eb" stroke="#42b6ff" />
        <path
          className="left-wing"
          d="M9 58L116 14L43 74Z"
          fill="url(#paper-top)"
          stroke="#baf4ff"
        />
        <path
          className="right-wing"
          d="M55 82L116 14L93 112Z"
          fill="url(#paper-wing)"
          stroke="#98eaff"
        />
        <path d="M43 74L116 14L55 82L51 111Z" fill="#1457c7" stroke="#55c8ff" />
      </svg>
    </div>
  )
})

function ContactLink({
  value,
  kind,
  language,
}: {
  value: string
  kind: 'phone' | 'email'
  language: Language
}) {
  const t = labels[language]
  const Icon = kind === 'email' ? Mail : Phone
  const href =
    kind === 'email'
      ? 'mailto:' + value
      : 'tel:' + value.replace(/[^+0-9]/g, '')
  const [feedback, setFeedback] = useState<'copied' | 'failed' | null>(null)
  useEffect(() => {
    if (!feedback) return
    const id = window.setTimeout(() => setFeedback(null), 2200)
    return () => window.clearTimeout(id)
  }, [feedback])
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback('copied')
    } catch {
      setFeedback('failed')
    }
  }
  return (
    <div className="contact-link">
      <a href={href}>
        <Icon size={22} aria-hidden="true" />
        <span>
          <small>{t[kind]}</small>
          {value}
        </span>
      </a>
      <button type="button" onClick={copy} aria-label={t.copy + ' ' + t[kind]}>
        {feedback === 'copied' ? <Check size={18} /> : <Copy size={17} />}
      </button>
      <span className="contact-status" role="status">
        {feedback && t[feedback]}
      </span>
    </div>
  )
}

export function Contact({
  language,
  location,
  cv,
  paused,
}: {
  language: Language
  location: string
  cv: ReactNode
  paused: boolean
}) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref)
  return (
    <section id="contact" ref={ref} data-static={paused || !inView}>
      <Signal />
      <div className="wrap" data-enter>
        <h2>{labels[language].title}</h2>
        <p>
          <MapPin size={16} aria-hidden="true" />
          {profile.name} · {location}
        </p>
        <div className="contact-options">
          <ContactLink
            kind="email"
            value={profile.contact.email}
            language={language}
          />
          <ContactLink
            kind="phone"
            value={profile.contact.phone}
            language={language}
          />
        </div>
        {cv}
      </div>
    </section>
  )
}
