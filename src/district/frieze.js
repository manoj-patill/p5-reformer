// Raised marble fascia with an incised Roman inscription. The same artwork
// is used on the balcony elevation and as a UV map on the street model.
export const inscriptions = { 'un-reform': 'UN REFORM', opinions: 'OPINIONS', youth: 'YOUTHS' }
export function frieze(id, stone) {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = 1536),
    h = (canvas.height = id === 'un-reform' ? 166 : 205)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(stone, 0, 72, stone.width, stone.height * 0.52, 0, 0, w, h)
  const g = ctx.createLinearGradient(0, 0, 0, h)
  for (const [t, c] of [
    [0, '#4c240a'],
    [0.04, '#ffefca'],
    [0.055, '#845630'],
    [0.09, '#583511ba'],
    [0.18, '#f1d2a078'],
    [0.75, '#fff4d080'],
    [0.89, '#d5b47c8c'],
    [0.9, '#ffedbd'],
    [0.93, '#966641'],
    [0.956, '#ffdfab'],
    [1, '#491c0d'],
  ])
    g.addColorStop(t, c)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  const size = h * 0.73
  ctx.font = 'bold ' + size + 'px "Cinzel",Georgia,serif'
  ctx.textBaseline = 'alphabetic'
  const label = inscriptions[id]
  const width = w * (id === 'youth' ? 0.51 : id === 'opinions' ? 0.66 : 0.68)
  ctx.save()
  ctx.translate(w / 2, h * 0.775)
  ctx.scale(width / ctx.measureText(label).width, 1)
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  for (const [color, x, y, line] of [
    ['#fffae7', 5, 7, 7],
    ['#aa794d', -3, -3, 6],
    ['#301b10', 0, 0, 4],
    ['#432319', 2, 2, 2],
  ]) {
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = line
    ctx.strokeText(label, x, y)
    ctx.fillText(label, x, y)
  }
  ctx.restore()
  for (const x of [66, w - 66]) {
    ctx.fillStyle = '#744520'
    ctx.beginPath()
    ctx.moveTo(x, h * 0.395)
    ctx.lineTo(x + 16, h * 0.5)
    ctx.lineTo(x, h * 0.605)
    ctx.lineTo(x - 16, h * 0.5)
    ctx.fill()
  }
  return canvas
}

// Match the perspective of the amphitheatre's curved top course.
export function elevation(target, id, stone) {
  const slab = frieze(id, stone)
  const curve = id === 'youth'
  target.width = slab.width
  target.height = curve ? 675 : slab.height
  const c = target.getContext('2d')
  if (!curve) c.drawImage(slab, 0, 0)
  else
    for (let x = 0; x < target.width; x++) {
      const u = x / target.width
      const y = 29 + 413 * (1 - u) ** 1.76
      c.drawImage(slab, x, 0, 1, slab.height, x, y, 1, 181 + 38 * u)
    }
}
