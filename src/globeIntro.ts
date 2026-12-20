import profile from './profile.json'

const terminalDurationMs = 3000
const globeDurationMs = 3500
// Scale the canvas and DOM animations together from the original timeline.
const timelineMs = 1850
const timeScale = globeDurationMs / timelineMs

type Point = { x: number; y: number }
type Route = (t: number) => Point

function ramp(time: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

const messages = [
  'Initializing system...',
  'Connecting to infrastructure...',
  'Loading environment...',
  'System ready.',
]

function drawTerminal(
  ctx: CanvasRenderingContext2D,
  time: number,
  x: number,
  y: number,
  scale: number,
) {
  const opacity = ramp(time, 0, 110) * (1 - ramp(time, 1050, 1150))
  if (!opacity) return

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.globalAlpha = opacity
  ctx.textAlign = 'center'
  ctx.font = '700 32px "Space Grotesk Variable", sans-serif'
  ctx.fillStyle = '#f4f7ff'
  ctx.fillText(profile.name, -4, 28)
  ctx.fillStyle = '#43acff'
  ctx.fillText('.', ctx.measureText(profile.name).width / 2 + 1, 28)

  ctx.textAlign = 'left'
  ctx.font = '500 15px "JetBrains Mono", monospace'
  messages.forEach((text, index) => {
    const start = 180 + index * 235
    const reveal = ramp(time, start, start + 75)
    if (!reveal) return
    const baseline = 70 + index * 28 + 5 * (1 - reveal)
    ctx.globalAlpha = reveal * opacity
    ctx.fillStyle = '#43acff'
    ctx.fillText('>', -158, baseline)
    ctx.fillStyle = index === messages.length - 1 ? '#61d8ff' : '#c4d2ec'
    ctx.fillText(text, -136, baseline)
  })

  // This indicator tracks the intro sequence, independent of network requests.
  const progress = Math.max(0, Math.min(1, (time - 140) / 745))
  ctx.globalAlpha = opacity
  ctx.fillStyle = '#172c4e'
  ctx.fillRect(-158, 187, 255, 4)
  ctx.fillStyle = '#34acff'
  ctx.shadowColor = '#157aff'
  ctx.shadowBlur = 9
  ctx.fillRect(-158, 187, 255 * progress, 4)
  ctx.shadowBlur = 0
  ctx.textAlign = 'right'
  ctx.fillStyle = '#83ceff'
  ctx.fillText(Math.floor(progress * 100) + '%', 158, 194)
  ctx.restore()
}

function drawNetwork(
  ctx: CanvasRenderingContext2D,
  time: number,
  cities: Point[],
  routes: Route[],
) {
  const reveal = ramp(time, 35, 185) * (1 - ramp(time, 695, 1020))
  if (!reveal) return

  ctx.globalAlpha = reveal
  ctx.lineWidth = 3.5
  ctx.strokeStyle = '#339aff'
  ctx.shadowColor = '#087aff'
  ctx.shadowBlur = 9
  ctx.fillStyle = '#adf1ff'
  function node(x: number, y: number, radius: number) {
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
  }

  // Grow spokes from the first point, then trace the real city-to-city arcs.
  // Batch the paths so the glow is composited once per group.
  ctx.beginPath()
  const nodes = new Path2D()
  cities.forEach(({ x, y }, i) => {
    const t = ramp(time, 175 + (i % 5) * 38, 420 + (i % 5) * 51)
    if (!t) return
    const bend = 0.32 * t * (1 - t)
    const endX = x * t + y * bend
    const endY = y * t - x * bend
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(
      ((x + y * 0.32) * t) / 2,
      ((y - x * 0.32) * t) / 2,
      endX,
      endY,
    )
    nodes.moveTo(endX + 7, endY)
    nodes.arc(endX, endY, 7, 0, Math.PI * 2)
  })
  routes.forEach((route, i) => {
    const t = ramp(time, 470 + (i % 5) * 40, 750 + (i % 5) * 40)
    if (!t) return
    const start = route(0)
    ctx.moveTo(start.x, start.y)
    for (let j = 1; j <= 24; j++) {
      const p = route((t * j) / 24)
      ctx.lineTo(p.x, p.y)
    }
  })
  ctx.stroke()
  ctx.fill(nodes)
  ctx.shadowBlur = 18
  ctx.fillStyle = '#28afff'
  node(0, 0, 19)
  ctx.fillStyle = '#e0fbff'
  node(0, 0, 10)
  ctx.shadowBlur = 0
}

export function playGlobeIntro(
  map: HTMLCanvasElement,
  cities: Point[],
  routes: Route[],
) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  if (motion.matches || location.hash || window.scrollY > 0) return

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  canvas.className = 'network-intro'
  canvas.setAttribute('aria-hidden', 'true')
  const width = document.documentElement.clientWidth
  const height = window.innerHeight
  const density = Math.min(window.devicePixelRatio, 1.5)
  canvas.width = width * density
  canvas.height = height * density
  document.body.append(canvas)

  const reveals: Animation[] = []
  function reveal(selector: string, delay: number, offset = 0) {
    const el = document.querySelector(selector)
    if (!el) return
    reveals.push(
      el.animate(
        [
          { opacity: 0, translate: '0 ' + offset + 'px' },
          { opacity: 1, translate: '0 0' },
        ],
        {
          delay: terminalDurationMs + delay * timeScale,
          duration: 300 * timeScale,
          easing: 'ease-out',
          fill: 'backwards',
        },
      ),
    )
  }
  reveal('header', 1280)
  reveal('.portrait', 1320)
  reveal('.eyebrow', 1330, 10)
  reveal('h1', 1370, 14)
  reveal('.role', 1430, 14)
  reveal('.intro p', 1490, 12)
  reveal('.buttons', 1550, 10)
  reveal('.hero-base', 1550)
  reveal('.section-route', 1550)

  const start = performance.now()
  const textScale = Math.min(1, (width - 40) / 320, height / 420)
  const smallSize = Math.min(width * 0.77, height * 0.46, 420)
  const textY = (height - 194 * textScale) / 2
  const events = new AbortController()
  let frame = 0
  function finish() {
    if (events.signal.aborted) return
    cancelAnimationFrame(frame)
    canvas.remove()
    // The effect cleanup lives as long as the page. Release the full-screen
    // backing buffer as soon as the handoff completes or is skipped.
    canvas.width = canvas.height = 0
    reveals.forEach((animation) => animation.cancel())
    reveals.length = 0
    events.abort()
  }
  // Never block navigation, scrolling or a change in motion preference.
  for (const event of [
    'pointerdown',
    'keydown',
    'scroll',
    'resize',
    'pagehide',
  ]) {
    window.addEventListener(event, finish, { signal: events.signal })
  }
  motion.addEventListener('change', finish, { signal: events.signal })

  const render = (now: number) => {
    const elapsed = now - start
    if (elapsed < terminalDurationMs) {
      ctx.setTransform(density, 0, 0, density, 0, 0)
      ctx.clearRect(width / 2 - 190, textY - 16, 380, 232)
      const terminalTime = (elapsed / terminalDurationMs) * 1150
      drawTerminal(ctx, terminalTime, width / 2, textY, textScale)
      frame = requestAnimationFrame(render)
      return
    }

    const time = (elapsed - terminalDurationMs) / timeScale
    if (time >= timelineMs) {
      finish()
      return
    }
    if (time < 1560) {
      // Read the live bounds so the handoff matches the responsive hero.
      const zoom = ramp(time, 925, 1490)
      const bounds = zoom ? map.getBoundingClientRect() : null
      const x = bounds
        ? width / 2 + (bounds.left + bounds.width / 2 - width / 2) * zoom
        : width / 2
      const y = bounds
        ? height / 2 + (bounds.top + bounds.height / 2 - height / 2) * zoom
        : height / 2
      const size = bounds
        ? smallSize + (bounds.width - smallSize) * zoom
        : smallSize
      ctx.setTransform(density, 0, 0, density, 0, 0)
      ctx.globalAlpha = 1
      ctx.fillStyle = '#040916'
      ctx.fillRect(0, 0, width, height)
      ctx.save()
      ctx.translate(x, y)
      ctx.scale(size / 1000, size / 1000)
      ctx.globalAlpha = ramp(time, 520, 960)
      if (time > 520) ctx.drawImage(map, -500, -500, 1000, 1000)
      drawNetwork(ctx, time, cities, routes)
      ctx.restore()
      canvas.style.opacity = String(1 - ramp(time, 1380, 1540))
    } else {
      canvas.remove()
    }
    frame = requestAnimationFrame(render)
  }
  render(start)
  return finish
}
