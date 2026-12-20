import { playGlobeIntro } from './globeIntro'
import { useEffect, useLayoutEffect, useRef } from 'react'
import land from './landRows.json'

const rad = Math.PI / 180
const R = 350
const tilt = 22 * rad

// Orthographic projection centred just south of Europe.
function project([lon, lat]: number[]) {
  const phi = lat * rad
  const lambda = (lon - 17) * rad
  const depth = Math.cos(phi) * Math.cos(lambda)
  const x = Math.cos(phi) * Math.sin(lambda)
  const y = Math.sin(tilt) * depth - Math.cos(tilt) * Math.sin(phi)
  const z = Math.cos(tilt) * depth + Math.sin(tilt) * Math.sin(phi)
  return { x: R * x, y: R * y, z }
}

const cities = [
  [4.9, 52.4],
  [-74, 40.7],
  [-46, -23],
  [31, 30],
  [55, 25],
  [78, 20],
  [37, 56],
  [18, -34],
  [-17, 15],
  [10, 6],
  [89, 51],
  [100, 14],
  [-18, 65],
  [37, -1],
  [70, 69],
].map(project)

const routes = [
  [1, 0, 124],
  [0, 4, 50],
  [6, 5, 55],
  [0, 8, 56],
  [8, 2, 68],
  [9, 4, 66],
  [2, 7, 72],
  [3, 7, 48],
  [5, 11, 45],
  [6, 10, 57],
  [12, 6, 95],
  [1, 8, 61],
  [10, 11, 57],
  [13, 5, 58],
  [0, 6, 27],
  [0, 3, 29],
  [9, 13, 35],
  [14, 4, 132],
  [2, 9, 38],
  [1, 12, 92],
].map(([a, b, bend]) => {
  const from = cities[a],
    to = cities[b]
  const dx = to.x - from.x,
    dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const cx = (from.x + to.x) / 2 + (dy / length) * bend * 2
  const cy = (from.y + to.y) / 2 - (dx / length) * bend * 2
  return (t: number) => ({
    x: (1 - t) ** 2 * from.x + 2 * t * (1 - t) * cx + t * t * to.x,
    y: (1 - t) ** 2 * from.y + 2 * t * (1 - t) * cy + t * t * to.y,
  })
})

type Context = CanvasRenderingContext2D
function glow(ctx: Context, x: number, y: number, r: number, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, 'rgba(144,235,255,' + alpha + ')')
  g.addColorStop(0.24, 'rgba(24,152,255,' + alpha * 0.78 + ')')
  g.addColorStop(1, '#005bff00')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

function drawMap(ctx: Context) {
  const halo = ctx.createRadialGradient(0, 0, R - 1, 0, 0, 490)
  halo.addColorStop(0, '#0064ff70')
  halo.addColorStop(0.18, '#004eff26')
  halo.addColorStop(1, '#0033ff00')
  ctx.fillStyle = halo
  ctx.fillRect(-500, -500, 1000, 1000)
  ctx.beginPath()
  ctx.arc(0, 0, R, 0, 2 * Math.PI)
  const water = ctx.createRadialGradient(55, 40, 0, 0, 0, R)
  water.addColorStop(0, '#030d25')
  water.addColorStop(0.7, '#061b45')
  water.addColorStop(0.94, '#072c6a')
  water.addColorStop(0.99, '#0e51ac')
  water.addColorStop(1, '#54c5ff')
  ctx.fillStyle = water
  ctx.fill()
  ctx.save()
  ctx.clip()
  ctx.strokeStyle = '#3398ff47'
  ctx.lineWidth = 0.85
  for (let i = -180; i < 255; i += 15) {
    ctx.beginPath()
    for (let j = -180; j <= 180; j += 2) {
      const p = project(i >= 180 ? [j, (i - 210) * 2] : [i, j / 2])
      if (p.z > 0) ctx.lineTo(p.x, p.y)
      else ctx.moveTo(p.x, p.y)
    }
    ctx.stroke()
  }
  ctx.fillStyle = '#318dff44'
  for (let y = -R; y < R; y += 7) {
    for (let x = -R; x < R; x += 7) {
      if (x * x + y * y < R * R) ctx.fillRect(x, y, 1.3, 1.3)
    }
  }
  const dots = ['#6ccaff', '#319aff', '#187cff', '#155cdd'].map((color) => ({
    color,
    path: new Path2D(),
  }))
  for (const { lat, count, spans } of land) {
    for (let i = 0; i < spans.length; i += 2) {
      for (let col = spans[i]; col < spans[i + 1]; col++) {
        const lon = Math.round(((col * 360) / count - 180) * 10) / 10
        const { x, y, z } = project([lon, lat])
        if (z <= 0) continue
        const light = (1 - z) * 0.5 - y / 900 + Math.sin(x * 0.45 + y) * 0.12
        const { path } =
          dots[light > 0.42 ? 0 : light > 0.22 ? 1 : light > 0 ? 2 : 3]
        const radius = 0.76 + z * 0.91
        path.moveTo(x + radius, y)
        path.arc(x, y, radius, 0, 2 * Math.PI)
      }
    }
  }
  for (const { color, path } of dots) {
    ctx.fillStyle = color
    ctx.fill(path)
  }
  const shade = ctx.createLinearGradient(-70, -270, 100, 350)
  shade.addColorStop(0, '#02091b00')
  shade.addColorStop(1, '#02091bc9')
  ctx.fillStyle = shade
  ctx.fillRect(-R, -R, 2 * R, 2 * R)
  ctx.restore()
  ctx.globalCompositeOperation = 'lighter'
  for (const [i, route] of routes.entries()) {
    ctx.beginPath()
    for (let step = 0; step <= 80; step++) {
      const p = route(step / 80)
      ctx.lineTo(p.x, p.y)
    }
    ctx.strokeStyle = i % 3 === 0 ? '#389cffca' : '#227aff96'
    ctx.lineWidth = i % 3 === 0 ? 1.55 : 1
    ctx.shadowColor = '#006dff'
    ctx.shadowBlur = 7
    ctx.stroke()
  }
  ctx.shadowBlur = 0
  for (const { x, y } of cities) {
    glow(ctx, x, y, 26, 0.76)
    glow(ctx, x, y, 10, 1)
    ctx.beginPath()
    ctx.arc(x, y, 2.7, 0, Math.PI * 2)
    ctx.fillStyle = 'white'
    ctx.fill()
  }
  glow(ctx, cities[0].x, cities[0].y, 44, 0.6)
}

export function Globe({ paused }: { paused: boolean }) {
  const base = useRef<HTMLCanvasElement>(null)
  const layer = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const canvas = base.current!
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(1.5, 0, 0, 1.5, 750, 750)
    drawMap(ctx)
    return playGlobeIntro(canvas, cities, routes)
  }, [])
  useEffect(() => {
    const canvas = layer.current!
    const ctx = canvas.getContext('2d')!
    ctx.setTransform(1, 0, 0, 1, 500, 500)
    const intro = document.querySelector<HTMLElement>('.network-intro')
    const spark = document.createElement('canvas')
    spark.width = spark.height = 16
    glow(spark.getContext('2d')!, 8, 8, 8, 1)
    let frame = 0,
      last = 0,
      frozenAt = 0,
      frozenDuration = 0
    function tick(time: number) {
      frame = requestAnimationFrame(tick)
      if (document.documentElement.classList.contains('is-scrolling')) {
        frozenAt ||= time
        return
      }
      if (frozenAt) {
        frozenDuration += time - frozenAt
        frozenAt = 0
      }
      if (
        time - last > 33 &&
        (!intro?.isConnected || Number(intro.style.opacity || 1) < 1)
      ) {
        ctx.clearRect(-500, -500, 1000, 1000)
        routes.forEach((route, i) => {
          const duration = 4200 + (i % 5) * 800
          const progress = (((time - frozenDuration) * 0.765) / duration + i * 0.381) % 1
          const head = route(progress)
          const tail = route(Math.max(0, progress - 0.065))
          const line = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y)
          line.addColorStop(0, '#009aff00')
          line.addColorStop(1, '#b4edff')
          ctx.beginPath()
          ctx.moveTo(tail.x, tail.y)
          ctx.lineTo(head.x, head.y)
          ctx.strokeStyle = line
          ctx.lineWidth = 2
          ctx.stroke()
          ctx.drawImage(spark, head.x - 8, head.y - 8)
        })
        last = time
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !paused) frame = requestAnimationFrame(tick)
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [paused])
  return (
    <div className="globe" aria-hidden="true">
      <canvas ref={base} width="1500" height="1500" />
      <canvas ref={layer} width="1000" height="1000" />
    </div>
  )
}
