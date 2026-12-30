// Raised marble fascia with an incised Roman inscription. The same artwork
// is used on the balcony elevation and as a UV map on the street model.
export const inscriptions = { 'un-reform': 'UN REFORMS', opinions: 'OPINIONS', youth: 'YOUTH' }
function marble(id, stone) {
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

// Lay out the inscription in physical proportions. Only the stone follows the
// curved outline. Each letter is a rigid carving, tangent to the cornice.
function engrave(canvas, id, aspect, band) {
  const ctx = canvas.getContext('2d')
  const { width, height } = canvas
  const letters = [...inscriptions[id]]
  const h = band(0.5).h
  const size = 0.765 * h * 256
  const tracking = size * 0.085
  ctx.font = '600 ' + size + 'px Cinzel, Georgia, serif'
  ctx.textAlign = 'center'
  ctx.lineJoin = 'round'
  const advances = letters.map((char) => ctx.measureText(char).width + tracking)
  const extent = advances.reduce((a, b) => a + b) - tracking
  const scale = Math.min(1, (aspect * 0.84 * 256) / extent) / 256
  let x = (aspect - scale * extent) / 2
  for (const [i, char] of letters.entries()) {
    const u = (x + (scale * (advances[i] - tracking)) / 2) / aspect
    const { y, h: localHeight } = band(u)
    const slope = (band(u + 0.001).y - band(u - 0.001).y) / (0.002 * aspect)
    ctx.save()
    ctx.scale(width / aspect, height)
    ctx.translate(aspect * u, y)
    ctx.rotate(Math.atan(slope))
    const f = (scale * localHeight) / h
    ctx.scale(f, f)
    ctx.translate(0, size * 0.354)
    for (const [color, dx, dy, line] of [
      ['#fff7da', 0.028, 0.047, 0.059],
      ['#a77148', -0.016, -0.019, 0.052],
      ['#25120b', 0, 0, 0.029],
      ['#492617', 0.01, 0.01, 0.011],
    ]) {
      ctx.fillStyle = ctx.strokeStyle = color
      ctx.lineWidth = size * line
      ctx.strokeText(char, dx * size, dy * size)
      ctx.fillText(char, dx * size, dy * size)
    }
    ctx.restore()
    x += scale * advances[i]
  }
}
const straight = () => ({ y: 0.5, h: 1 })
export function frieze(id, stone) {
  const slab = marble(id, stone)
  const span = { opinions: 16.86 / 1.99, 'un-reform': 20.86 / 1.99, youth: (13.89 * 1.26) / 2.1 }
  engrave(slab, id, span[id], straight)
  return slab
}

export function elevation(target, id, stone, width, height) {
  const slab = marble(id, stone)
  target.width = slab.width
  target.height = id === 'youth' ? 675 : slab.height
  const c = target.getContext('2d')
  const curved = (u) => ({
    y: (29 + 413 * (1 - u) ** 1.76 + 90.5 + 19 * u) / 675,
    h: (181 + 38 * u) / 675,
  })
  if (id === 'youth') {
    for (let x = 0; x < target.width; x++) {
      const { y, h } = curved(x / target.width)
      c.drawImage(slab, x, 0, 1, slab.height, x, (y - h / 2) * target.height, 1, h * target.height)
    }
  } else c.drawImage(slab, 0, 0)
  engrave(target, id, width / height, id === 'youth' ? curved : straight)
}
