import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { crowd } from '../people'
import { frieze } from './frieze'
import { venues, trees, beds, stalls } from './plan'

const tau = Math.PI * 2
let prepared
export function loadCity() {
  if (!prepared) {
    const sources = {
      stone: 'hall/stone-1',
      trim: 'hall/stone-3',
      mosaic: 'hall/stone-0',
      door: 'hall/view-1',
      arc: 'district/face-0',
      brick: 'district/face-1',
      shop: 'district/face-2',
      sky: 'district/sky',
      forum: 'rome',
    }
    const images = Object.entries(sources).map(async ([k, path]) => {
      const img = new Image()
      img.src = '/' + path + '.webp'
      await img.decode()
      return [k, img]
    })
    prepared = Promise.all([Promise.all(images), document.fonts.load('600 64px Cinzel')]).then(
      ([entries]) => Object.fromEntries(entries),
    )
  }
  return prepared
}
function surface(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  return canvas
}
function crop(img, x, y, w, h) {
  return surface(w, h, (c) => c.drawImage(img, x, y, w, h, 0, 0, w, h))
}
function maps(source) {
  const { trim, forum, stone } = source
  const pics = { ...source }
  // Feather the distant vista into the zenith and mirror at the meridians.
  pics.sky = surface(1984, 794, (c, w, h) => {
    c.drawImage(source.sky, 0, 0, w, h)
    const fade = c.createLinearGradient(0, 0, 0, 100)
    fade.addColorStop(0, '#4991de')
    fade.addColorStop(0.3, '#4991de')
    fade.addColorStop(1, '#4991de00')
    c.fillStyle = fade
    c.fillRect(0, 0, w, 100)
  })
  pics.patina = surface(960, 512, (c, w, h) => {
    c.drawImage(stone, 0, 0, w, h)
    const finish = c.createLinearGradient(0, 0, 0, h)
    finish.addColorStop(0, '#398e8ae9')
    finish.addColorStop(0.52, '#21666eec')
    finish.addColorStop(1, '#10474ee3')
    c.fillStyle = finish
    c.fillRect(0, 0, w, h)
    for (let i = 0; i <= 32; i++) {
      c.fillStyle = '#112e3070'
      c.fillRect(i * 30, 0, 1.6, h)
      c.fillStyle = '#b1cdc170'
      c.fillRect(i * 30 + 2, 0, 1.8, h)
    }
    for (let i = 0; i <= 8; i++) {
      c.fillStyle = '#143b3f90'
      c.fillRect(0, i * 64, w, 3)
      c.fillStyle = '#9fcbc16e'
      c.fillRect(0, i * 64 + 3, w, 1.6)
    }
  })
  pics.garland = crop(trim, 1, 12, 616, 150)
  pics.border = crop(trim, 0, 363, 618, 91)
  pics.crown = crop(trim, 0, 491, 613, 122)
  pics.banner = crop(forum, 691, 355, 31, 145)
  pics.gable = crop(forum, 144, 199, 332, 78)
  for (const { id } of venues) pics[id] = frieze(id, stone)
  pics.pavers = surface(768, 768, (c, w) => {
    c.fillStyle = '#9b7753'
    c.fillRect(0, 0, w, w)
    for (let j = 0; j < 8; j++)
      for (let i = -1; i < 6; i++) {
        c.save()
        c.translate(i * 128 + (j % 2) * 64 + 64, j * 96 + 48)
        c.scale((-1) ** j, (-1) ** i)
        c.drawImage(stone, (j * 51) % 240, Math.abs(i) * 50, 360, 287, -64, -48, 127, 95)
        c.fillStyle = 'rgba(71,38,23,' + (0.12 + 0.092 * Math.sin(j * 99 + i * 5)) + ')'
        c.fillRect(-64, -48, 127, 95)
        c.strokeStyle = '#fff3d47a'
        c.strokeRect(-63, -47, 126, 94)
        c.restore()
      }
  })
  // Small overlapping branches soften the clipped silhouette of a cypress.
  pics.needles = surface(384, 384, (c, w, h) => {
    c.fillStyle = '#626e55'
    c.fillRect(0, 0, w, h)
    let seed = 153
    const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let i = 0; i < 7200; i++) {
      const x = next() * w,
        y = next() * h
      c.fillStyle = ['#434d3a', '#738451', '#9eaa75', '#c6c996', '#3b4837', '#d6d498'][i % 6]
      c.beginPath()
      c.moveTo(x - 2, y + 5)
      c.lineTo(x + 5 * next(), y - 11 * next())
      c.lineTo(x + 3, y + 6)
      c.fill()
    }
  })
  pics.canopy = surface(512, 512, (c, w) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#fff0c6' : '#b63125'
      c.fillRect(i * 32, 0, 32, 512)
    }
  })
  pics.roof = surface(512, 512, (c, w, h) => {
    c.drawImage(stone, 0, 0, w, h)
    c.fillStyle = '#982f13bf'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 24; i++) {
      c.fillStyle = '#722707'
      c.fillRect(i * 22, 0, 6, h)
      c.fillStyle = '#f59754'
      c.fillRect(i * 22, 0, 2, h)
    }
  })
  pics.pool = surface(512, 512, (c, w, h) => {
    c.drawImage(stone, 0, 0, w, h)
    c.fillStyle = '#0a8c95c9'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 650; i++) {
      c.strokeStyle = i % 3 ? '#cefff786' : '#06556288'
      c.beginPath()
      c.ellipse((i * 133) % w, (i * 17.12) % w, 9 + Math.sin(i) * 6, 2, 0.28, 0, Math.PI)
      c.stroke()
    }
  })
  return pics
}
// Ground occlusion is painted once in world coordinates. The long, low
// afternoon shadows are visible even on devices without shadow map support.
function shadows() {
  return surface(2048, 2048, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.scale(w / 120, h / 104)
    function cast(x, z, width, depth, height) {
      c.save()
      c.translate(x, z)
      c.fillStyle = '#261b39a8'
      c.beginPath()
      c.moveTo(-width / 2, depth / 2)
      c.lineTo(width / 2, depth / 2)
      c.lineTo(width / 2 + height * 0.92, depth / 2 - height * 0.6)
      c.lineTo(width / 2 + height * 0.92, -depth / 2 - height * 0.6)
      c.lineTo(-width / 2 + height * 0.92, -depth / 2 - height * 0.6)
      c.lineTo(-width / 2, -depth / 2)
      c.fill()
      c.restore()
    }
    function spot(x, z, rx, rz) {
      c.save()
      c.translate(x, z)
      c.scale(rx, rz)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
      g.addColorStop(0, '#25122ae6')
      g.addColorStop(0.6, '#3e284282')
      g.addColorStop(1, '#38243a00')
      c.fillStyle = g
      c.fillRect(-1, -1, 2, 2)
      c.restore()
    }
    // A colonnade runs along the western side of the square.
    for (let i = 0; i < 7; i++) cast(-53, 42 - i * 5, 1.12, 1.2, 19)
    for (let i = 0; i < 7; i++) cast(-39 + i * 9.1, 49, 1.31, 1.65, 18)
    for (const v of venues) {
      if (v.r) {
        spot(v.x + 3, v.z - 2, 24, 23)
        spot(v.x, v.z, 17, 17)
      } else {
        cast(v.x, v.z, v.w, v.d, 14)
        spot(v.x, v.z, v.w * 0.83, v.d * 0.805)
      }
    }
    for (const [x, z] of [...trees, ...beds]) {
      cast(x, z, 1.32, 1.4, 6)
      spot(x, z, 2, 2)
    }
    cast(-5, -35, 4, 4, 12)
    cast(5, -35, 4, 4, 12)
    cast(9, -41, 14, 3, 2)
    for (const z of stalls) cast(-49, z, 5, 7.7, 3.6)
    for (let i = -4; i <= 4; i++) cast(i * 5.5, 45, 1.45, 1.65, 12)
    spot(0, 17, 6.3, 6.3)
    spot(1.5, 16, 6, 5)
  })
}

export function city(canvas, source) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!gl) return null
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const cpu =
    debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const renderer = new T.WebGLRenderer({ canvas, context: gl })
  const scene = new T.Scene()
  scene.background = new T.Color(0x4991de)
  scene.fog = new T.FogExp2(0xffe0bd, 0.0054)
  const pics = maps(source)
  const textures = new Map()
  const materials = new Map()
  const bins = new Map()
  const base = new T.Matrix4(),
    local = new T.Object3D(),
    matrix = new T.Matrix4()
  const sun = new T.Vector3(-0.84, 0.76, 0.51).normalize(),
    normal = new T.Vector3(),
    pos = new T.Vector3(),
    color = new T.Color()
  let area = 'outskirts'
  function tex(key) {
    if (textures.has(key)) return textures.get(key)
    const map = new T.CanvasTexture(pics[key])
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    if (key === 'sky') {
      map.wrapS = T.MirroredRepeatWrapping
      map.wrapT = T.ClampToEdgeWrapping
    }
    if (venues.some((v) => v.id === key)) {
      map.wrapT = T.ClampToEdgeWrapping
      map.wrapS = T.ClampToEdgeWrapping
    }
    map.anisotropy = cpu ? (key === 'pavers' ? 2 : 1) : 6
    textures.set(key, map)
    return map
  }
  function mat(key) {
    if (!materials.has(key)) {
      const m = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: key !== 'sky' })
      if (pics[key]) m.map = tex(key)
      materials.set(key, m)
    }
    return materials.get(key)
  }
  function origin(x = 0, z = 0, yaw = 0) {
    base.makeRotationY(yaw).setPosition(x, 0, z)
  }
  const gold = 0xf3b453,
    white = 0xffffff,
    clay = 0xd5683c,
    dark = 0x583125
  function emit(key, geometry, x, y, z, tint = white, ry = 0, rx = 0, ru = 1, rv = 1) {
    local.position.set(x, y, z)
    local.rotation.set(rx, ry, 0, 'YXZ')
    local.updateMatrix()
    geometry.applyMatrix4(matrix.multiplyMatrices(base, local.matrix))
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const { position, normal: n, uv } = g.attributes
    const colors = new Float32Array(position.count * 3)
    const rgb = new T.Color(tint)
    const unlit =
      key === 'sky' || key === 'pavers' || key === 'pool' || key === 'mosaic' || key === 'spray'
    for (let i = 0; i < position.count; i++) {
      normal.fromBufferAttribute(n, i)
      pos.fromBufferAttribute(position, i)
      color.copy(rgb)
      if (!unlit) {
        const light = Math.max(0, normal.dot(sun))
        const low = 0.69 + 0.31 * Math.min(Math.max(0, pos.y), 1)
        const intensity = (0.425 + light * 0.985 + normal.y * 0.14) * low
        color.r *= intensity * (0.92 + 0.23 * light)
        color.g *= intensity
        color.b *= intensity * (1.09 - 0.21 * light)
        if (key === 'metal') color.multiplyScalar(1 + Math.pow(light, 14) * 2)
      }
      color.toArray(colors, i * 3)
      uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv)
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.deleteAttribute('normal')
    const id = area + '|' + key
    if (!bins.has(id)) bins.set(id, [])
    bins.get(id).push(g)
    if (g !== geometry) geometry.dispose()
  }
  function box(k, w, h, d, x, y, z, t, ru, rv, ry = 0) {
    emit(k, new T.BoxGeometry(w, h, d), x, y, z, t, ry, 0, ru, rv)
  }
  function wall(k, w, h, x, y, z, t, ru = 1, rv = 1, ry = 0) {
    emit(k, new T.PlaneGeometry(w, h), x, y, z, t, ry, 0, ru, rv)
  }
  function tile(k, w, d, x, y, z, t, ru, rv) {
    emit(k, new T.PlaneGeometry(w, d), x, y, z, t, 0, -Math.PI / 2, ru, rv)
  }
  function cyl(k, a, b, h, x, y, z, t = white, seg = 16, repeat = 1) {
    emit(k, new T.CylinderGeometry(a, b, h, seg), x, y, z, t, 0, 0, repeat)
  }
  function column(x, z, h, r, y = 0) {
    const cap = h * 0.11
    box('stone', 2.62 * r, cap * 0.45, 2.62 * r, x, y + cap * 0.225, z, 0xead2b2)
    for (const [v, w, d, k] of [
      [0.58, 1.25, 0.26, 'stone'],
      [0.82, 1.12, 0.23, 'crown'],
      [1, 1.08, 0.14, 'stone'],
    ]) {
      cyl(k, r * w, r * w, cap * d, x, y + cap * v, z, white, 16, 3)
    }
    const geo = new T.CylinderGeometry(r * 0.83, r, h - 2 * cap, 32, 1, true)
    const attr = geo.attributes.position
    for (let i = 0; i < attr.count; i++)
      if ((i % 33) % 2) {
        attr.setX(i, attr.getX(i) * 0.944)
        attr.setZ(i, attr.getZ(i) * 0.944)
      }
    geo.computeVertexNormals()
    emit('stone', geo, x, y + h / 2, z, 0xffebce, 0, 0, 1, 3)
    cyl('crown', r * 0.99, r * 0.89, 0.17 * cap, x, y + h - cap, z, white, 16, 3)
    cyl('garland', r * 1.36, r * 0.94, cap * 0.71, x, y + h - cap * 0.56, z, white, 16, 2)
    box('stone', r * 2.78, cap * 0.22, r * 2.78, x, y + h - cap * 0.11, z, white)
  }
  // The skyline is beyond the walkable perimeter. All nearer structures,
  // including rear and side elevations, are independent solid meshes.
  emit('sky', new T.CylinderGeometry(160, 160, 152, 88, 1, true), 0, 59, 0, white, 0, 0, 4)
  tile('pavers', 120, 104, 0, 0, 0, 0xffeedb, 15, 13)
  for (const x of [-39, -18, 18, 39])
    for (const dx of [-0.26, 0, 0.26])
      tile('solid', dx === 0 ? 0.27 : 0.08, 93, x + dx, 0.008, 0, 0x9b6645)
  for (const z of [4, 31, -31])
    for (const dz of [-0.31, 0, 0.31])
      tile('solid', 109, dz === 0 ? 0.26 : 0.09, 0, 0.009, z + dz, 0x986044)
  emit('mosaic', new T.CircleGeometry(7, 64), 0, 0.012, 17, white, 0, -Math.PI / 2)
  for (const x of [-28, 0, 29]) tile('mosaic', 4.4, 4.4, x, 0.013, 4, white)
  const projected = new T.Mesh(
    new T.PlaneGeometry(120, 104),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(shadows()),
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    }),
  )
  projected.material.map.colorSpace = T.SRGBColorSpace
  projected.rotation.x = -Math.PI / 2
  projected.position.y = 0.02
  scene.add(projected)

  function pediment(w, y, z) {
    const tri = new T.BufferGeometry()
    tri.setAttribute(
      'position',
      new T.Float32BufferAttribute([-w / 2, 0, 0, w / 2, 0, 0, 0, w * 0.211, 0], 3),
    )
    tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2))
    tri.computeVertexNormals()
    emit('gable', tri, 0, y, z)
    for (const sign of [-1, 1]) {
      const slope = -sign * 0.4
      for (const [k, thick, dy] of [
        ['stone', 0.32, 0],
        ['border', 0.21, 0.225],
      ]) {
        emit(
          k,
          new T.BoxGeometry(w * 0.552, thick, 0.7).rotateZ(slope),
          sign * w * 0.25,
          y + w * 0.106 + dy,
          z,
          white,
          0,
          0,
          7,
        )
      }
      cyl('metal', 0.12, 0.26, 0.7, sign * w * 0.46, y + 0.93, z, gold)
    }
    emit('metal', new T.SphereGeometry(0.36, 12, 7), 0, y + w * 0.211 + 0.56, z, gold)
  }
  function temple(v) {
    area = v.id
    const senate = area === 'un-reform'
    const w = v.w,
      d = v.d,
      h = senate ? 10.9 : 9.6,
      top = h + 1.55
    const front = d / 2 - 3
    origin(v.x, v.z)
    for (let i = 0; i < 8; i++) {
      box('stone', w - i * 0.24, 0.21, d - i * 0.62, 0, 0.1 + i * 0.197, 0, 0xecd1af, 6)
      box('stone', w - i * 0.24 + 0.04, 0.048, d - i * 0.62 + 0.073, 0, 0.19 + i * 0.197, 0, 0xfff1db, 6)
    }
    box('brick', w - 5.6, h, d - 10, 0, 1.56 + h / 2, 0, 0x997457, 3, 2)
    for (const sign of [-1, 1]) {
      const n = senate ? 4 : 3
      for (let i = 0; i < n; i++) {
        const x = sign * (2.1 + ((w / 2 - 4) * i) / (n - 1))
        column(x, front, h, 0.54, 1.56)
        column(x, -front, h, 0.54, 1.56)
      }
      for (let i = 0; i < 4; i++) column(sign * (w / 2 - 1.9), (-0.6 + 0.4 * i) * front, h, 0.51, 1.56)
      wall(
        'banner',
        1.75,
        h * 0.81,
        sign * (senate ? 4.88 : 4.08),
        top - h * 0.42,
        front - 0.46,
        0xffd3b7,
      )
      wall('arc', 4.38, 7.31, sign * (w / 2 - 2.79), 5.25, 0, 0xf5d6ad, 1, 1, (sign * Math.PI) / 2)
      wall('arc', w - 5.5, h, 0, 1.58 + h / 2, -d / 2 + 4.97, white, 3, 1, Math.PI)
    }
    box('crown', w - 1, 0.55, d - 4, 0, top, 0, white, 9)
    box('brick', w - 1.25, 1.78, d - 4, 0, top + 1, 0, white, 4)
    wall(v.id, w - 1.14, 1.99, 0, top + 0.99, d / 2 - 1.964, white)
    box('border', w - 0.7, 0.33, d - 3.5, 0, top + 2.05, 0, white, 8)
    for (const sign of [-1, 1]) {
      origin(v.x, v.z, sign === 1 ? 0 : Math.PI)
      pediment(w - 0.5, top + 2.22, d / 2 - 1.8)
    }
    origin(v.x, v.z)
    if (senate) {
      cyl('garland', 8.68, 8.82, 2.26, 0, 15.74, 0, white, 48, 12)
      cyl('crown', 8.86, 8.82, 0.54, 0, 16.93, 0, white, 48, 20)
      const dome = new T.SphereGeometry(8.8, 52, 16, 0, tau, 0, Math.PI / 2).scale(1, 0.76, 1)
      emit('patina', dome, 0, 17.14, 0, white, 0, 0, 3, 2)
      for (let j = 0; j < 24; j++) {
        const rib = new T.TorusGeometry(8.84, 0.077, 4, 18, Math.PI / 2).scale(1, 0.76, 1)
        emit('metal', rib, 0, 17.14, 0, gold, (j * tau) / 24)
      }
      cyl('metal', 0.12, 0.55, 1.42, 0, 24.22, 0, gold, 12)
      cyl('crown', 1.175, 1.21, 0.46, 0, 23.83, 0, white, 24, 3)
      emit('metal', new T.SphereGeometry(0.27, 10, 8), 0, 24.91, 0, gold)
    } else {
      for (const sign of [-1, 1]) {
        const roof = new T.BoxGeometry(w * 0.538, 0.35, d - 3.8).rotateZ(-sign * 0.4)
        emit('roof', roof, sign * w * 0.244, top + 2.28 + w * 0.1, 0, white, 0, 0, 2, 3)
      }
    }
    wall('door', 4.65, 7.88, 0, 5.49, d / 2 - 4.92)
    for (const x of [-2.63, 2.63]) box('garland', 0.53, 8.06, 0.43, x, 5.56, d / 2 - 5)
    box('crown', 5.93, 0.62, 0.7, 0, 9.64, d / 2 - 5, white, 4)
  }
  for (const v of venues.slice(0, 2)) temple(v)
  const stadium = venues[2]
  area = stadium.id
  const radius = stadium.r
  for (let j = 0; j < 20; j++) {
    const a = (j * tau) / 20
    const x = stadium.x + Math.sin(a) * radius,
      z = stadium.z + Math.cos(a) * radius
    origin(x, z, a)
    const w = 2 * radius * Math.tan(Math.PI / 20)
    for (let k = 0; k < 3; k++) {
      wall(
        k === 0 && j === 0 ? 'door' : 'arc',
        w + 0.03,
        5.02,
        0,
        k * 5 + 2.51,
        0,
        k === 0 ? 0xe4c3a7 : white,
      )
      box('border', w + 0.24, 0.21, 0.48, 0, 5 * k + 4.99, 0, white, 2)
    }
    box('brick', w + 0.15, 2.1, 0.49, 0, 16, 0, white)
    if (j % 2) {
      wall('banner', 1.31, 4.12, 0, 7.85, 0.265)
      cyl('metal', 0.038, 0.06, 2.5, 0, 18.15, 0, gold, 6)
      wall('solid', 1.68, 0.62, 0.81, 19, 0, 0xa92121)
    }
    cyl('stone', 0.172, 0.23, 15.14, -w / 2, 7.53, 0)
  }
  origin(stadium.x, stadium.z)
  emit(
    'youth',
    new T.CylinderGeometry(radius + 0.49, radius + 0.49, 2.1, 42, 1, true, -0.91, 1.26),
    0,
    16,
    0,
  )
  cyl('crown', radius + 0.51, radius + 0.51, 0.37, 0, 17.15, 0, white, 64, 23)
  // East gardens, triumphal way, market stalls and the arcade under the desk.
  area = 'neighborhood'
  origin()
  function cypress(x, z, h) {
    cyl('solid', 0.12, 0.29, h * 0.4, x, h * 0.2, z, dark, 7)
    for (let j = 0; j < 5; j++) {
      const leaves = new T.IcosahedronGeometry(1, 2).scale(
        h * (0.14 - j * 0.019),
        h * 0.258,
        h * (0.14 - j * 0.018),
      )
      const positions = leaves.attributes.position
      for (let i = 0; i < positions.count; i++) {
        const vx = positions.getX(i),
          vz = positions.getZ(i),
          vy = positions.getY(i)
        const jitter = 0.94 + Math.sin(21 * vx + 18 * vy + 15 * vz) * 0.127
        positions.setXYZ(i, vx * jitter, vy, vz * jitter)
      }
      emit(
        'needles',
        leaves,
        x,
        h * (0.38 + 0.135 * j),
        z,
        [0x5a883a, 0x6b9a3e, 0x8ba746, 0x95b050, 0x9cb352][j],
        j,
        0,
        2,
        1,
      )
    }
  }
  for (const [x, z] of [...trees, ...beds]) {
    cyl('garland', 0.99, 1.1, 0.6, x, 0.31, z, white, 16, 4)
    cyl('stone', 1.07, 1.04, 0.13, x, 0.65, z)
    cyl('solid', 1.01, 1, 0.05, x, 0.734, z, 0x535c20)
    cypress(x, z, 5.4 + Math.sin(x * z) * 1.48)
    for (let i = 0; i < 12; i++)
      emit(
        'solid',
        new T.IcosahedronGeometry(0.23),
        x + 0.865 * Math.sin((i * tau) / 12),
        0.89,
        z + 0.865 * Math.cos((i * tau) / 12),
        [0xb72625, 0xffcc42, 0xa53b36][i % 3],
        i,
      )
  }
  box('stone', 4.8, 0.54, 13, 45, 0.27, 11)
  tile('pool', 4.1, 12.43, 45, 0.55, 11, white, 2, 5)
  for (const z of [7, 11, 15]) {
    cyl('garland', 0.56, 0.6, 0.91, 45, 0.94, z)
    cyl('stone', 0.91, 0.36, 0.28, 45, 1.56, z)
    cyl('pool', 0.83, 0.83, 0.04, 45, 1.73, z)
  }
  for (const z of stalls) {
    box('solid', 3, 0.95, 7.24, -49, 0.49, z, 0x743c21)
    box('stone', 3.21, 0.155, 7.4, -49, 1, z)
    for (const side of [-1, 1])
      for (const sx of [-1, 1])
        cyl(
          'solid',
          0.08,
          0.11,
          3.24 - sx * 0.31,
          -49 + sx * 2.15,
          1.56 - sx * 0.14,
          z + side * 3.51,
          dark,
          8,
        )
    emit('canopy', new T.BoxGeometry(5, 0.12, 7.6).rotateZ(-0.14), -49, 3.26, z)
    wall('canopy', 7.6, 0.52, -46.52, 2.67, z, white, 1, 1, Math.PI / 2)
    for (let i = 0; i < 9; i++) {
      const v = z - 3 + i * 0.731
      const color = [0xc5451b, 0xf2aa44, 0x85913f, 0x902441][(i + Math.abs(z)) % 4]
      cyl('solid', 0.37, 0.29, 0.34, -47.95, 1.21, v, 0x9a5526, 10)
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 6
        const r = j === 6 ? 0 : 0.205
        emit(
          'solid',
          new T.IcosahedronGeometry(0.131, 0),
          -47.95 + r * Math.sin(a),
          j === 6 ? 1.637 : 1.487,
          v + r * Math.cos(a),
          color,
          i + j,
        )
      }
    }
  }
  for (const side of [-1, 1]) {
    box('brick', 4, 10.8, 4, side * 5, 5.4, -35, white, 1, 2)
    for (const sz of [-1, 1]) {
      wall('arc', 3.51, 6.47, side * 5, 4.19, -35 + sz * 2.014, white, 1, 1, sz < 0 ? Math.PI : 0)
      for (const offset of [-1.73, 1.73]) column(side * 5 + offset, -35 + sz * 2.07, 9.65, 0.32)
    }
  }
  box('garland', 14.9, 1.92, 4.91, 0, 10.95, -35, white, 5)
  box('border', 15.2, 0.38, 5, 0, 12.06, -35, white, 8)
  for (const z of [-36.88, -35.9, -34.9, -33.92, -33.07]) {
    emit('stone', new T.TorusGeometry(3.43, 0.55, 9, 28, Math.PI), 0, 6.48, z)
  }
  for (const x of [-37, -28, -19, 19, 28, 37]) column(x, -39, 8, 0.61)
  for (const x of [-28, 28]) {
    box('garland', 20.3, 1.57, 1.75, x, 8.69, -39, white, 13)
    box('stone', 20.8, 0.38, 2, x, 9.61, -39, white, 6)
  }
  area = 'balcony'
  origin(0, 48, Math.PI)
  for (let i = 0; i < 7; i++)
    box('stone', 23 - i * 0.23, 0.29, 11 - i * 0.62, 0, 0.13 + i * 0.28, 0, white, 6)
  for (let j = -4; j <= 4; j++) column(j * 5.5, 1.74, 12, 0.74)
  box('garland', 48, 1.6, 8, 0, 12.51, 0, white, 16)
  box('border', 48.4, 0.58, 8.25, 0, 13.52, 0, white, 20)
  for (let i = -3; i <= 3; i++) wall(i ? 'banner' : 'door', i ? 2.75 : 4.6, 8.6, i * 5.5, 6, -0.64)
  for (const side of [-1, 1]) {
    origin(0, side * 51, side < 0 ? 0 : Math.PI)
    for (let i = -5; i <= 5; i++) {
      const height = 10.8 + Math.cos(i * 19.29 + side) * 3.47
      box('shop', 11, height, 3, i * 11, height / 2, 0)
      box('roof', 11.25, 1.3, 3.5, i * 11, height + 0.49, 0)
    }
    origin(side * 59, 0, (-side * Math.PI) / 2)
    for (let i = -4; i <= 4; i++) {
      const height = 10.9 + Math.sin(i * 5.29 + side) * 3.36
      box('shop', 12.4, height, 4, i * 12.35, height / 2, 0)
      box('roof', 12.66, 1, 4.37, i * 12.35, height + 0.44, 0)
    }
  }
  origin()
  area = 'fountain'
  for (const [y, rt, rb, h, k] of [
    [0.14, 4.08, 4.18, 0.26, 'stone'],
    [0.52, 3.88, 3.96, 0.64, 'garland'],
    [0.905, 4.11, 4.1, 0.17, 'stone'],
    [1.003, 3.78, 3.78, 0.04, 'pool'],
    [1.39, 0.81, 1, 0.74, 'garland'],
    [1.83, 2.14, 0.86, 0.4, 'stone'],
    [2.09, 2.22, 2.16, 0.19, 'crown'],
    [2.2, 2.13, 2.13, 0.05, 'pool'],
    [2.62, 0.38, 0.55, 0.91, 'stone'],
    [3.01, 1.15, 0.44, 0.29, 'stone'],
    [3.2, 1.17, 1.18, 0.13, 'crown'],
    [3.31, 1.12, 1.12, 0.095, 'pool'],
    [3.66, 0.15, 0.29, 0.71, 'metal'],
  ])
    cyl(k, rt, rb, h, 0, y, 17, k === 'metal' ? gold : white, 44, k === 'pool' ? 1 : 6)
  const jets = []
  for (let i = 0; i < 20; i++) {
    const rad = (i * tau) / 20,
      dx = Math.sin(rad),
      dz = Math.cos(rad)
    for (const [r, y, dy] of [
      [2.15, 2.22, 1.21],
      [1.11, 3.34, 1.12],
    ]) {
      const path = new T.QuadraticBezierCurve3(
        new T.Vector3(dx * r, y, 17 + dz * r),
        new T.Vector3(dx * (r + 0.42), y, 17 + dz * (r + 0.42)),
        new T.Vector3(dx * (r + 0.56), y - dy, 17 + dz * (r + 0.56)),
      )
      emit('spray', new T.TubeGeometry(path, 7, 0.027, 4, false), 0, 0, 0, 0xd9ffff)
      jets.push(path)
    }
  }
  const drops = new T.BufferGeometry()
  const spray = new T.BufferAttribute(new Float32Array(3 * jets.length * 5), 3)
  drops.setAttribute('position', spray)
  const mist = new T.Points(
    drops,
    new T.PointsMaterial({ size: 0.09, color: 0xffffee, transparent: true, opacity: 0.88 }),
  )
  mist.frustumCulled = false
  scene.add(mist)
  const buildings = []
  for (const [id, parts] of bins) {
    const [zone, key] = id.split('|')
    const mesh = new T.Mesh(mergeGeometries(parts), mat(key))
    mesh.geometry.computeBoundingSphere()
    mesh.renderOrder = key === 'sky' ? 3 : 0
    if (venues.some((v) => v.id === zone)) {
      mesh.userData.venue = zone
      buildings.push(mesh)
    }
    parts.forEach((g) => g.dispose())
    scene.add(mesh)
  }
  bins.clear()
  scene.add(new T.HemisphereLight(0xfff4e7, 0xe9bd87, 1.86))
  const light = new T.DirectionalLight(0xffe0b9, 2.55)
  light.position.copy(sun)
  scene.add(light)
  const walkers = crowd(scene, cpu, true)
  const ray = new T.Raycaster()
  const ground = new T.Plane(new T.Vector3(0, 1, 0), 0)
  const target = new T.Vector3()
  const marker = new T.Mesh(
    new T.RingGeometry(0.39, 0.47, 28),
    new T.MeshBasicMaterial({ color: 0xffefca, side: T.DoubleSide, transparent: true }),
  )
  marker.rotation.x = -Math.PI / 2
  marker.visible = false
  scene.add(marker)
  function pick(camera, screen) {
    ray.setFromCamera(screen, camera)
    const groundPoint = ray.ray.intersectPlane(ground, target)
    const building = ray.intersectObjects(buildings, false)[0]
    if (building && (!groundPoint || building.distance < target.distanceTo(camera.position)))
      return { venue: building.object.userData.venue }
    if (groundPoint) return { x: target.x, z: target.z }
    return null
  }
  return {
    cpu,
    pick,
    resize(width, height, moving) {
      const factor = Math.min(
        devicePixelRatio,
        cpu ? (moving ? 750 : 1620) / width : 2200 / width,
        cpu ? (moving ? 554 : 1200) / height : 1650 / height,
      )
      renderer.setSize(Math.round(width * factor), Math.round(height * factor), false)
    },
    draw(camera, t, destination) {
      marker.visible = !!destination
      if (destination) {
        marker.position.set(destination.x, 0.06, destination.z)
        marker.scale.setScalar(1 + 0.11 * Math.sin(t * 5))
      }
      walkers(t)
      for (let i = 0; i < spray.count; i++) {
        jets[i % jets.length].getPoint((i * 0.277 + t * 1.75) % 1, target)
        spray.setXYZ(
          i,
          target.x + 0.061 * Math.sin(11 * i + t),
          target.y,
          target.z + 0.08 * Math.cos(30 * i + t),
        )
      }
      spray.needsUpdate = true
      renderer.render(scene, camera)
    },
    dispose() {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.map?.dispose()
        o.material?.dispose()
        if (o.isInstancedMesh) o.dispose()
      })
      renderer.dispose()
    },
  }
}
