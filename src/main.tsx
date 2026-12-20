import { memo, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, MotionConfig, useReducedMotion } from 'motion/react'
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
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
import { Contact } from './Contact'
import { Projects as ProjectSection } from './Projects'
import { About as AboutSection } from './About'
import { Experience as ExperienceSection } from './Experience'
import { Education as EducationSection } from './Education'
import { useSectionEntrances } from './useSectionEntrances'
import { SectionRoute, sectionIds as ids } from './SectionRoute'
import './mobile.css'

// Moving the navigation highlight shouldn't recreate the SVG scenes.
const About = memo(AboutSection)
const Experience = memo(ExperienceSection)
const Projects = memo(ProjectSection)
const Education = memo(EducationSection)

const copy = {
  en: {
    nav: ['Home', 'About', 'Experience', 'Projects', 'Education', 'Contact'],
    hello: 'Hello, I’m',
    projects: 'View projects',
    cv: 'Download CV',
    more: 'Scroll to explore',
    about: 'About me',
    work: 'From the shop floor in Amsterdam to the Load & Performance team at Schiphol-Oost.',
    route: 'Section progress',
    top: 'Back to top',
    language: 'Language',
    pause: 'Pause animation',
    play: 'Play animation',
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
    route: 'Voortgang per sectie',
    top: 'Naar boven',
    language: 'Taal',
    pause: 'Animatie pauzeren',
    play: 'Animatie afspelen',
    location: 'Amsterdam, Nederland',
    skip: 'Naar inhoud',
  },
}
type Language = keyof typeof copy

function App() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('language') === 'nl' ? 'nl' : 'en',
  )
  const [active, setActive] = useState('home')
  const [menu, setMenu] = useState<'language' | 'navigation' | null>(null)
  const [paused, setPaused] = useState<boolean | null>(null)
  const reduced = useReducedMotion()
  const stopped = paused ?? !!reduced
  const main = useSectionEntrances(stopped)
  const route = useRef<HTMLElement>(null)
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
    // React mounts the sections after the browser first looks for the URL fragment.
    const initialSection = location.hash.slice(1)
    if (ids.includes(initialSection) && window.scrollY === 0) {
      document
        .getElementById(initialSection)
        ?.scrollIntoView({ behavior: 'instant' })
    }
    const sections = ids.map((id) => document.getElementById(id)!)
    const home = sections[0]
    let lastOffset = -1
    let heroFinished = false
    let height = 0,
      end = 0,
      header = 0,
      heroBottom = 0
    let stops: number[] = []
    let currentIndex = -1
    const mobile = window.matchMedia('(max-width: 760px)')
    let scrollTimer: number | undefined
    function onScroll() {
      track()
      if (!mobile.matches) return
      if (scrollTimer === undefined)
        document.documentElement.classList.add('is-scrolling')
      clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('is-scrolling')
        scrollTimer = undefined
      }, 140)
    }
    // Measure on layout changes only. Scroll frames just update progress.
    function measure() {
      height = window.innerHeight
      header = home.offsetTop
      heroBottom = home.getBoundingClientRect().bottom + window.scrollY
      end = document.documentElement.scrollHeight - height
      const trigger = Math.max(height * 0.32, header + 1)
      stops = sections.map((section, index) =>
        index === 0
          ? 0
          : Math.min(
              end,
              section.getBoundingClientRect().top + window.scrollY - trigger,
            ),
      )
      track()
    }
    function track() {
      const y = window.scrollY
      // Retire the overlap once the hero is covered or the user returns to the top.
      if (!heroFinished) {
        const bottom = heroBottom - y
        const offset = Math.max(0, Math.min(y, height - bottom))
        if (bottom <= header + 1 || (lastOffset > 0 && offset === 0)) {
          heroFinished = true
          home.style.removeProperty('--hero-offset')
          home.style.removeProperty('--hero-opacity')
        } else if (offset !== lastOffset) {
          home.style.setProperty('--hero-offset', offset * 0.62 + 'px')
          home.style.setProperty(
            '--hero-opacity',
            String(1 - (0.68 * offset) / height),
          )
          lastOffset = offset
        }
      }
      const last = stops.length - 1
      let current = y >= end - 2 ? last : 0
      while (current < last && y >= stops[current + 1]) current++
      const fraction =
        current === last
          ? 0
          : Math.max(
              0,
              (y - stops[current]) / (stops[current + 1] - stops[current]),
            )
      // Each mobile segment is at most 51 CSS pixels tall.
      const progress = mobile.matches ? Math.round(fraction * 51) / 51 : fraction
      route.current?.style.setProperty('--route-progress', String(current + progress))
      if (current !== currentIndex) {
        currentIndex = current
        setActive(ids[current])
      }
    }
    const observer = new ResizeObserver(measure)
    sections.forEach((section) => observer.observe(section))
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      clearTimeout(scrollTimer)
      document.documentElement.classList.remove('is-scrolling')
      window.removeEventListener('resize', measure)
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
      href={import.meta.env.BASE_URL + 'Imran-El-Ouafi-CV.pdf'}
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
            className="brand"
            href="#home"
            aria-label={t.nav[0]}
            onClick={() => setMenu(null)}
          >
            <img
              width="34"
              height="30"
              src={import.meta.env.BASE_URL + 'mark.svg'}
              alt=""
            />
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
      <SectionRoute
        ref={route}
        labels={t.nav}
        title={t.route}
        active={active}
      />
      <main ref={main} data-animate={!stopped}>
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
        <Projects language={language} title={t.nav[3]} />
        <Education language={language} title={t.nav[4]} paused={stopped} />
        <Contact
          language={language}
          location={t.location}
          cv={cv}
          paused={stopped}
        />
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
