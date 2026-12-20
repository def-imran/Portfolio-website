import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoContains } from 'd3-geo'

const json = (file) => JSON.parse(readFileSync(file, 'utf8'))

// Store continuous stretches of land as [start, end) intervals per latitude.
// The same dots fit in a few hundred ranges instead of thousands of pairs.
if (!existsSync('src/landRows.json')) {
  const atlas = json('node_modules/world-atlas/land-110m.json')
  const land = feature(atlas, atlas.objects.land)
  const rows = []
  for (let lat = -80; lat <= 84; lat += 1) {
    const count = Math.round(360 * Math.cos((lat * Math.PI) / 180))
    const spans = []
    let onLand = false
    for (let i = 0; i < count; i++) {
      const lon = Math.round(((i * 360) / count - 180) * 10) / 10
      const inside = geoContains(land, [lon, lat])
      if (inside !== onLand) spans.push(i)
      onLand = inside
    }
    if (onLand) spans.push(count)
    if (spans.length) rows.push({ lat, count, spans })
  }
  writeFileSync('src/landRows.json', JSON.stringify(rows))
}
