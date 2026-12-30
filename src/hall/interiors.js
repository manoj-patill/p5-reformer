import * as T from 'three'
import { TAU } from './layout'

const gold = 0xfbc470,
  walnut = 0x763f25,
  ebony = 0x472116
const white = 0xfff9ee
function setWall(matrix, x, z, angle) {
  matrix.makeRotationY(-angle).setPosition(x, 0, z)
}

function carpet(ctx, w, h) {
  ctx.fillStyle = '#711628'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#dfa55b'
  for (const edge of [6, 15, 43, 49, 64]) {
    ctx.lineWidth = edge === 15 ? 5 : 1.8
    ctx.strokeRect(edge, edge, w - 2 * edge, h - 2 * edge)
  }
  for (let y = 30; y < h; y += 32)
    for (const x of [30, w - 30]) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.PI / 4)
      ctx.fillStyle = '#d9974a'
      ctx.fillRect(-6, -6, 12, 12)
      ctx.restore()
    }
  for (let y = h / 8; y < h; y += h / 4) {
    ctx.save()
    ctx.translate(w / 2, y)
    ctx.strokeStyle = '#cca05c74'
    for (let j = 0; j < 12; j++) {
      ctx.rotate(TAU / 12)
      ctx.beginPath()
      ctx.ellipse(0, 56, 21, 74, 0, 0, TAU)
      ctx.stroke()
      ctx.strokeRect(-78, -78, 156, 156)
    }
    ctx.restore()
  }
  const g = ctx.createLinearGradient(0, 0, 0, h)
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? '#280e09aa' : '#ffb83913')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

// Library with two tiers of stacks, a projecting gallery, timber trusses,
// a woven central runner, hanging reading lamps and gilded railings.
export function libraryHall({ room, transform, pics, put, block, round, paint, sector, sparks }) {
  pics.carpet = paint(512, 2048, carpet)
  pics.parquet = paint(768, 768, (c, w, h) => {
    c.fillStyle = '#3d2415'
    c.fillRect(0, 0, w, h)
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 4; i++) {
        const x = i * 192 + (j % 2) * 96
        c.drawImage(pics['stone-1'], 0, j * 13, 580, 114, x, j * 48, 190, 47)
        c.fillStyle = 'rgba(60,21,7,' + (0.62 + Math.sin(j * i) * 0.056) + ')'
        c.fillRect(x, j * 48, 191, 47)
        c.fillStyle = '#ffc47b4a'
        c.fillRect(x, j * 48, 190, 1)
        // Follow the length of each plank, with knots that vary between rows.
        for (let line = 0; line < 18; line++) {
          const y = j * 48 + 3 + line * 2.33
          const seed = i * 11.5 + j * 4.2 + line * 0.12
          c.strokeStyle = line % 3 ? '#3717024d' : '#ffd17c36'
          c.beginPath()
          c.moveTo(x, y)
          c.bezierCurveTo(x + 57, y + 5 * Math.sin(seed), x + 103, y - 7 * Math.cos(seed), x + 189, y)
          c.stroke()
        }
      }
  })
  put('parquet', new T.PlaneGeometry(14, 24), 0, 0, 0, white, 0, -Math.PI / 2, 3, 5)
  put('carpet', new T.PlaneGeometry(4.6, 23.8), 0, 0.02, 0, white, 0, -Math.PI / 2)
  for (const b of room.bays) {
    sector(b.i)
    setWall(transform, b.x, b.z, b.angle)
    const w = b.width
    const doorway = b.exit || b.direction
    put(doorway ? 'view-1' : 'face-3', new T.PlaneGeometry(w + 0.01, 6.78), 0, 3.39, 0, white)
    if (!doorway) {
      block('wood', w, 0.46, 0.32, 0, 0.24, 0.1, walnut)
      block('gold', w, 0.092, 0.41, 0, 0.48, 0.1)
      if (b.story) {
        block('wood', 3.65, 5.05, 0.2, 0, 3.65, 0.045, ebony)
        block('trim', 3.75, 0.145, 0.3, 0, 6.18, 0.04)
      }
    }
    put('face-3', new T.PlaneGeometry(w + 0.01, 4.44), 0, 8.87, 0, 0xe7bb8b)
    // Overhanging upper level and handrail.
    block('wood', w + 0.23, 0.41, 1.18, 0, 6.82, 0.4, walnut)
    block('gold', w + 0.21, 0.22, 0.08, 0, 6.84, 1.011)
    block('wood', w + 0.145, 0.105, 0.195, 0, 7.92, 0.889, ebony)
    block('brass', w + 0.145, 0.06, 0.19, 0, 7.99, 0.889, gold)
    for (let i = 0; i < 13; i++) {
      const x = ((i - 6) * w) / 13
      round('brass', 0.036, 0.059, 0.93, x, 7.44, 0.872, i % 3 ? 0xdf9548 : gold, 1, 7)
    }
    for (const x of [-w / 2 + 0.11, w / 2 - 0.11]) {
      block('wood', 0.21, 10.98, 0.45, x, 5.5, 0.084, walnut)
      block('brass', 0.027, 10.73, 0.02, x, 5.5, 0.32, gold)
      block('wood', 0.29, 1.2, 0.48, x, 0.61, 0.123, ebony)
      block('gold', 0.31, 0.23, 0.5, x, 6.39, 0.12)
    }
    if (b.i === 0 || (!b.story && !doorway && b.i % 2 === 0)) {
      for (const x of [-w / 2 + 0.31, w / 2 - 0.31]) {
        block('brass', 0.085, 0.08, 0.66, x, 3.45, 0.26, gold)
        round('brass', 0.18, 0.08, 0.27, x, 3.53, 0.54, gold)
        round('wax', 0.082, 0.086, 0.52, x, 3.86, 0.54, white)
        sparks.push(new T.Vector3(x, 4.22, 0.54).applyMatrix4(transform))
      }
    }
  }
  transform.identity()
  put('stone-2', new T.PlaneGeometry(14, 24), 0, 11, 0, 0xb27840, 0, Math.PI / 2, 7, 12)
  for (const z of [-8, -4, 0, 4, 8]) {
    block('wood', 13.65, 0.4, 0.38, 0, 10.6, z, walnut)
    block('trim', 13.67, 0.21, 0.42, 0, 10.64, z)
    for (const side of [-1, 1]) {
      const brace = new T.BoxGeometry(4.65, 0.31, 0.31).rotateZ(-side * 0.55)
      put('wood', brace, side * 4.97, 9.44, z, walnut)
    }
  }
  for (const z of [-7.1, 0.1, 7.1]) {
    round('brass', 0.035, 0.035, 3.55, 0, 9.25, z, gold)
    put('gold', new T.TorusGeometry(1.08, 0.116, 8, 32), 0, 7.74, z, white, 0, Math.PI / 2, 8)
    put('brass', new T.TorusGeometry(0.7, 0.04, 6, 24), 0, 7.45, z, gold, 0, Math.PI / 2)
    for (let j = 0; j < 12; j++) {
      const a = (TAU * j) / 12,
        x = Math.sin(a),
        d = Math.cos(a)
      if (j % 3 === 0) {
        const chain = new T.CylinderGeometry(0.023, 0.028, 1.54, 6).rotateZ(-Math.PI / 4).rotateY(-a)
        put('brass', chain, x * 0.53, 8.28, z + d * 0.53, gold)
      }
      round('wax', 0.05, 0.066, 0.28, x * 1.08, 7.97, z + d * 1.08, 0xfff5cf, 1, 8)
      sparks.push(new T.Vector3(x * 1.08, 8.22, z + d * 1.08))
    }
  }
}

function stadiumFloor(ctx, w, h) {
  ctx.fillStyle = '#e8c68e'
  ctx.fillRect(0, 0, w, h)
  for (let j = 0; j < 27000; j++) {
    const r = ((j * 16807) % 997) / 997
    ctx.fillStyle = j % 2 ? '#80572831' : '#ffe8b840'
    ctx.fillRect((j * 111.12) % w, (r * 1230 + j * 1.9) % h, 2 + r * 2, 1 + 2 * r)
  }
  // Fine grains, scuffs and arcs swept into the sand.
  for (let i = 0; i < 1250; i++) {
    const x = (i * 187.71) % w,
      y = ((Math.sin(i * 171.17) + 1) * h) / 2
    ctx.strokeStyle = i % 2 ? '#7b532322' : '#ffeec93b'
    ctx.beginPath()
    ctx.ellipse(x, y, 9 + (i % 16), 1.4, Math.sin(i * 1.65), 0, 3.45)
    ctx.stroke()
  }
  ctx.translate(w / 2, h / 2)
  for (const radius of [0.105, 0.11, 0.127, 0.355, 0.367, 0.374, 0.423]) {
    ctx.strokeStyle = radius === 0.367 ? '#996342ab' : '#fff1c899'
    ctx.lineWidth = radius === 0.367 ? 7 : 3
    ctx.beginPath()
    ctx.arc(0, 0, w * radius, 0, TAU)
    ctx.stroke()
  }
  const g = ctx.createRadialGradient(0, 0, 120, 0, 0, w * 0.52)
  g.addColorStop(0, '#fff4c300')
  g.addColorStop(0.78, '#82553011')
  g.addColorStop(1, '#392120b2')
  ctx.fillStyle = g
  ctx.fillRect(-w / 2, -h / 2, w, h)
  for (let i = 0; i < 14; i++) {
    ctx.rotate(TAU / 14)
    ctx.fillStyle = '#522f1e40'
    ctx.beginPath()
    ctx.moveTo(-66, -w / 2)
    ctx.lineTo(-3, -w * 0.358)
    ctx.lineTo(113, -w * 0.368)
    ctx.lineTo(66, -w / 2)
    ctx.fill()
  }
}

// The exhibition in the arena is open to the sky. Each hanging banner is
// supported by a pair of bronze standards in front of the spectator tiers.
export function arenaHall({ room, transform, pics, put, round, block, paint, sector }) {
  pics.sand = paint(1024, 1024, stadiumFloor)
  put('sand', new T.PlaneGeometry(26.5, 21.2), 0, 0, 0, white, 0, -Math.PI / 2)
  const panorama = new T.CylinderGeometry(66, 66, 61, 80, 1, true)
  put('sky', panorama, 0, 29, 0, white, 0, 0, 4)
  for (const b of room.bays) {
    sector(b.i)
    const w = b.width
    setWall(transform, b.x, b.z, b.angle)
    const doorway = b.exit || b.direction
    if (doorway) {
      put('view-1', new T.PlaneGeometry(w + 0.12, 6.7), 0, 3.35, 0)
      block('trim', w + 0.14, 0.29, 0.37, 0, 6.72, 0)
    } else {
      block('face-1', w + 0.05, 1.32, 0.45, 0, 0.66, -0.15, white)
      block('gold', w + 0.16, 0.15, 0.56, 0, 1.3, -0.15)
    }
    if (b.story) {
      for (const x of [-1.92, 1.92]) {
        round('brass', 0.05, 0.08, 6.69, x, 3.36, 0.07, 0x815333)
        round('gold', 0.184, 0.198, 0.29, x, 1.49, 0.07, white)
        put('brass', new T.SphereGeometry(0.14, 10, 6), x, 6.74, 0.07, gold)
        put('brass', new T.ConeGeometry(0.095, 0.37, 8), x, 7.02, 0.07, gold)
        block('brass', 0.077, 0.52, 0.09, x * 0.79, 6.2, 0.12, gold)
      }
      put('brass', new T.CylinderGeometry(0.06, 0.06, 4.25, 12).rotateZ(Math.PI / 2), 0, 6.41, 0.07, gold)
    }
    // Tiers expand concentrically, following the oval plan.
    for (let j = 0; j < 8; j++) {
      const scale = 1.03 + 0.065 * j
      setWall(transform, b.x * scale, b.z * scale, b.angle)
      block(
        'stone-1',
        w * scale + 0.36,
        0.64,
        1.15,
        0,
        1.35 + 0.5 * j,
        -0.54,
        j % 2 ? 0xf9debc : 0xfff4de,
      )
      block('stone-1', w * scale + 0.36, 0.14, 1.18, 0, 1.68 + 0.5 * j, -0.54, white)
    }
    setWall(transform, b.x * 1.57, b.z * 1.57, b.angle)
    put('face-0', new T.PlaneGeometry(w * 1.57 + 0.07, 6.7), 0, 8.18, 0, 0xfff1d5, 0, 0, 2)
    block('trim', w * 1.57 + 0.18, 0.43, 0.52, 0, 11.61, 0, white)
    for (const x of [0, (w * 1.57) / 2]) {
      round('stone-1', 0.16, 0.218, 5.8, x, 8.03, 0.18, 0xffe0b0)
      round('gold', 0.31, 0.175, 0.5, x, 10.83, 0.18)
    }
    round('brass', 0.033, 0.06, 2.91, 0, 13.07, 0, gold)
    const pennant = new T.PlaneGeometry(1.76, 0.81, 10, 1)
    const a = pennant.attributes.position
    for (let i = 0; i < a.count; i++) a.setZ(i, 0.14 * Math.sin(a.getX(i) * 5))
    put('fabric', pennant, 0.88, 14.05, 0, b.i % 2 ? 0x0b827e : 0xc0352b)
    if (!doorway) {
      const color = b.i % 2 ? 0x9d1628 : 0x0d5964
      block('fabric', 1.42, 3.31, 0.066, 0, 9.78, 0.51, color)
      block('gold', 1.52, 0.24, 0.09, 0, 8.18, 0.52)
      for (const side of [-1, 1]) block('brass', 0.049, 3.4, 0.07, 0.642 * side, 9.8, 0.56, gold)
    }
  }
}
