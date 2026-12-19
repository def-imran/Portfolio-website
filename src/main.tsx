import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, MotionConfig, useReducedMotion } from 'motion/react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Cloud,
  Download,
  Globe2,
  Menu,
  Pause,
  Play,
  X,
} from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import '@fontsource/jetbrains-mono/latin-500.css'
import profile from './profile.json'
import { Globe } from './Globe'
import { Portrait } from './Portrait'
import './styles.css'
import { About } from './About'
import { Experience } from './Experience'

const ids = ['home', 'about', 'experience', 'projects', 'education', 'contact']
const copy = {
  en: {
    nav: ['Home', 'About', 'Experience', 'Projects', 'Education', 'Contact'],
    hello: 'Hello, I’m',
    projects: 'View projects',
    cv: 'Download CV',
    more: 'Scroll to explore',
    about: 'About me',
    work: 'From the shop floor in Amsterdam to the Load & Performance team at Schiphol-Oost.',
    education:
      'I study HBO-ICT at the Amsterdam University of Applied Sciences, alongside my internship and personal projects.',
    personal: 'Personal project',
    top: 'Back to top',
    language: 'Language',
    pause: 'Pause animation',
    play: 'Play animation',
    contact: 'Contact',
    location: 'Amsterdam, Netherlands',
    skip: 'Skip to content',
  },
  nl: {
    nav: ['Home', 'Over mij', 'Ervaring', 'Projecten', 'Opleiding', 'Contact'],
    hello: 'Hallo, ik ben',
    projects: 'Bekijk projecten',
    cv: 'Download cv',
    more: 'Scroll verder',
    about: 'Over mij',
    work: 'Van de winkelvloer in Amsterdam naar het team Load & Performance op Schiphol-Oost.',
    education:
      'Ik studeer HBO-ICT aan de Hogeschool van Amsterdam en combineer mijn opleiding met een stage en eigen projecten.',
    personal: 'Eigen project',
    top: 'Naar boven',
    language: 'Taal',
    pause: 'Animatie pauzeren',
    play: 'Animatie afspelen',
    contact: 'Contact',
    location: 'Amsterdam, Nederland',
    skip: 'Naar inhoud',
  },
}
type Language = keyof typeof copy

function Education({ language }: { language: Language }) {
  const t = copy[language]
  return (
    <section id="education">
      <div className="wrap split">
        <div>
          <h2>{t.nav[4]}</h2>
          <p>{t.education}</p>
        </div>
        <ol className="timeline">
          {profile.education.map((item) => (
            <li key={item.org}>
              {item.date[language] && (
                <span className="mono">{item.date[language]}</span>
              )}
              <h3>{item.title[language]}</h3>
              <strong>{item.org}</strong>
              <p>{item.detail[language]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function App() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('language') === 'nl' ? 'nl' : 'en',
  )
  const [active, setActive] = useState('home')
  const [menu, setMenu] = useState<'language' | 'navigation' | null>(null)
  const [paused, setPaused] = useState<boolean | null>(null)
  const reduced = useReducedMotion()
  const stopped = paused ?? !!reduced
  const languageButton = useRef<HTMLButtonElement>(null)
  const navigationButton = useRef<HTMLButtonElement>(null)
  const t = copy[language]
  useEffect(() => {
    document.documentElement.lang = language
    localStorage.setItem('language', language)
    document
      .querySelector('meta[name=description]')
      ?.setAttribute('content', profile.intro[language])
  }, [language])
  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id)!)
    const home = sections[0]
    let lastOffset = -1
    function track() {
      // Leave tall heroes fully scrollable before About starts covering them.
      const height = window.innerHeight
      const visibleAbout = height - home.getBoundingClientRect().bottom
      const offset = Math.max(0, Math.min(window.scrollY, visibleAbout, height))
      if (offset !== lastOffset) {
        home.style.setProperty('--hero-offset', offset * 0.62 + 'px')
        home.style.setProperty(
          '--hero-opacity',
          String(1 - (0.68 * offset) / height),
        )
        lastOffset = offset
      }
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
      const current = sections
        .filter(
          (s) => s.getBoundingClientRect().top <= window.innerHeight * 0.32,
        )
        .pop()
      setActive(bottom ? 'contact' : (current?.id ?? 'home'))
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    window.addEventListener('resize', track)
    return () => {
      window.removeEventListener('scroll', track)
      window.removeEventListener('resize', track)
    }
  }, [])
  useEffect(() => {
    if (!menu) return
    function close(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenu(null)
        const button = menu === 'language' ? languageButton : navigationButton
        button.current?.focus()
      }
    }
    function outside(e: PointerEvent) {
      if (!(e.target as Element).closest('header')) setMenu(null)
    }
    document.addEventListener('keydown', close)
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('pointerdown', outside)
    }
  }, [menu])

  const cv = (
    <a
      className="btn secondary"
      href={'/Imran-El-Ouafi-CV-' + language + '.pdf'}
      download
    >
      <Download size={18} />
      {t.cv}
    </a>
  )
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#home">
        {t.skip}
      </a>
      <header>
        <div className="wrap flex items-center justify-between">
          <a
            className="brand flex items-center gap-2.5"
            href="#home"
            onClick={() => setMenu(null)}
          >
            <img width="34" height="30" src="/mark.svg" alt="" />
            {profile.name}
          </a>
          <nav id="navigation" className={menu === 'navigation' ? 'open' : ''}>
            {ids.map((id, i) => (
              <a
                key={id}
                href={'#' + id}
                aria-current={active === id ? 'location' : undefined}
                onClick={() => setMenu(null)}
              >
                {t.nav[i]}
              </a>
            ))}
          </nav>
          <div className="relative flex items-center gap-3">
            <button
              ref={languageButton}
              className="language"
              aria-label={t.language + ' ' + language.toUpperCase()}
              aria-expanded={menu === 'language'}
              onClick={() => setMenu(menu === 'language' ? null : 'language')}
            >
              <Globe2 size={16} />
              {language.toUpperCase()}
              <ChevronDown size={14} />
            </button>
            {menu === 'language' && (
              <div className="options">
                {(['en', 'nl'] as const).map((lang) => (
                  <button
                    key={lang}
                    lang={lang}
                    onClick={() => {
                      setLanguage(lang)
                      setMenu(null)
                      languageButton.current?.focus()
                    }}
                  >
                    {lang === 'en' ? 'English' : 'Nederlands'}
                    {language === lang && <Check size={16} />}
                  </button>
                ))}
              </div>
            )}
            <button
              className="hamburger"
              aria-controls="navigation"
              aria-expanded={menu === 'navigation'}
              aria-label="Menu"
              ref={navigationButton}
              onClick={() =>
                setMenu(menu === 'navigation' ? null : 'navigation')
              }
            >
              {menu === 'navigation' ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section id="home">
          <div className="hero-scene">
            <Globe paused={stopped} />
            <div className="wrap hero">
              <motion.div
                className="intro"
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="eyebrow">{t.hello}</div>
                <h1>
                  {profile.name}
                  <span>.</span>
                </h1>
                <div className="role">{profile.role}</div>
                <p>{profile.intro[language]}</p>
                <div className="buttons">
                  <a className="btn primary" href="#projects">
                    {t.projects}
                    <ArrowDown size={18} />
                  </a>
                  {cv}
                </div>
              </motion.div>
              <Portrait />
              <div className="hero-base">
                <a href="#about" className="explore">
                  <span />
                  {t.more}
                </a>
                <button
                  className="play"
                  aria-label={stopped ? t.play : t.pause}
                  onClick={() => setPaused(!stopped)}
                >
                  {stopped ? <Play size={15} /> : <Pause size={15} />}
                </button>
              </div>
            </div>
          </div>
        </section>
        <About language={language} title={t.about} paused={stopped} />
        <Experience
          title={t.nav[2]}
          introduction={t.work}
          language={language}
          paused={stopped}
        />
        <section id="projects">
          <div className="wrap">
            <h2>{t.nav[3]}</h2>
            {profile.projects.map((project) => (
              <motion.article
                key={project.title.en}
                initial={reduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="diagram" aria-hidden="true">
                  <svg viewBox="0 0 400 240" fill="none" stroke="currentColor">
                    <path
                      d="M200 86V124M76 164V124H324V164M200 124V164"
                      strokeDasharray="5 4"
                    />
                    {[76, 200, 324].map((x) => (
                      <g key={x} transform={'translate(' + x + ' 166)'}>
                        {[0, 21].map((y) => (
                          <g key={y} transform={'translate(0 ' + y + ')'}>
                            <rect
                              x="-32"
                              width="64"
                              height="17"
                              rx="4"
                              fill="#092555"
                            />
                            <circle cx="-21" cy="8" r="2" fill="#63daff" />
                            <path d="M6 8h17" />
                          </g>
                        ))}
                      </g>
                    ))}
                  </svg>
                  <Cloud size="21%" absoluteStrokeWidth strokeWidth={2} />
                </div>
                <div className="project-copy">
                  <span className="mono">{t.personal}</span>
                  <h3>{project.title[language]}</h3>
                  <p>{project.description[language]}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
        <Education language={language} />
        <section id="contact" className="text-center">
          <div className="wrap">
            <h2>{t.contact}</h2>
            <p>
              {profile.name} · {t.location}
            </p>
            {cv}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap flex items-center justify-between">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <a href="#home" className="flex items-center gap-2">
            {t.top}
            <ArrowUp size={16} />
          </a>
        </div>
      </footer>
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
