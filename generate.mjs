import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoContains } from 'd3-geo'

const json = (file) => JSON.parse(readFileSync(file, 'utf8'))

// Precompute an equal-spacing dot map so the browser needs no GIS dependencies.
if (!existsSync('src/land.json')) {
  const atlas = json('node_modules/world-atlas/land-110m.json')
  const land = feature(atlas, atlas.objects.land)
  const points = []
  for (let lat = -80; lat <= 84; lat += 1) {
    const count = Math.round(360 * Math.cos((lat * Math.PI) / 180))
    for (let i = 0; i < count; i++) {
      const lon = Math.round(((i * 360) / count - 180) * 10) / 10
      if (geoContains(land, [lon, lat])) points.push([lon, lat])
    }
  }
  writeFileSync('src/land.json', JSON.stringify(points))
}
