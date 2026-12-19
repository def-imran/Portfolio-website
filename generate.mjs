import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { feature } from 'topojson-client'
import { geoContains } from 'd3-geo'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

const json = (file) => JSON.parse(readFileSync(file, 'utf8'))
const profile = json('src/profile.json')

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

for (const lang of ['en', 'nl']) {
  const nl = lang === 'nl'
  const pdf = await PDFDocument.create()
  pdf.setTitle(profile.name + ' | CV')
  const page = pdf.addPage([595, 842])
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const navy = rgb(0.03, 0.08, 0.2)
  const blue = rgb(0.04, 0.27, 0.76)
  let y = 787
  function line(text, size = 11, font = regular, color = navy) {
    let row = ''
    for (const word of text.split(' ')) {
      if (font.widthOfTextAtSize(row + word, size) > 503) {
        page.drawText(row, { x: 46, y, size, font, color })
        row = ''
        y -= size + 5
      }
      row += word + ' '
    }
    page.drawText(row, { x: 46, y, size, font, color })
    y -= size + 6
    if (y < 25) throw new Error('CV exceeds page height')
  }
  function section(title) {
    y -= 14
    line(title.toUpperCase(), 11, bold, blue)
    y -= 4
  }
  line(profile.name, 27, bold)
  line(
    profile.role + '   /   Amsterdam, ' + (nl ? 'Nederland' : 'Netherlands'),
    13,
    bold,
    blue,
  )
  y -= 12
  line(profile.bio[lang])
  for (const [title, entries] of [
    [nl ? 'Werkervaring' : 'Experience', profile.experience],
    [nl ? 'Opleiding' : 'Education', profile.education],
  ]) {
    section(title)
    for (const entry of entries) {
      line(entry.org + '   /   ' + entry.title[lang], 12, bold)
      if (entry.date[lang]) line(entry.date[lang])
      line(entry.detail[lang])
      y -= 6
    }
  }
  section(nl ? 'Persoonlijk project' : 'Personal project')
  line(profile.projects[0].description[lang])
  section(nl ? 'Technische vaardigheden' : 'Technical skills')
  profile.skills.forEach((text) => line(text))
  section(nl ? 'Talen' : 'Languages')
  line(profile.languages[lang])
  writeFileSync('public/Imran-El-Ouafi-CV-' + lang + '.pdf', await pdf.save())
}
