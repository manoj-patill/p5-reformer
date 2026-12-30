import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { BAY, HEIGHT, TAU, clamp } from './layout'

function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  return canvas
}
function shade(ctx, x, y, w, h, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(w, h)
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, 'transparent')
  ctx.fillStyle = g
  ctx.fillRect(-1, -1, 2, 2)
  ctx.restore()
}

// Baked indirect light and contact shadows keep the room inexpensive on phones.
function wallMap(img, key, style) {
  return paint(512, 1024, (ctx, w, h) => {
    ctx.drawImage(img, 0, 0, w, h)
    const edge = ctx.createLinearGradient(0, 0, w, 0)
    ;[
      [0, 0.73],
      [0.1, 0.36],
      [0.23, 0.04],
      [0.54, 0],
      [0.85, 0.08],
      [1, 0.65],
    ].forEach(([t, a]) => edge.addColorStop(t, 'rgba(27,10,4,' + a + ')'))
    ctx.fillStyle = edge
    ctx.fillRect(0, 0, w, h)
    const light = ctx.createLinearGradient(0, 0, 0, h)
    ;[
      [0, 0.36],
      [0.18, 0.06],
      [0.35, 0],
      [0.77, 0.16],
      [0.95, 0.32],
      [1, 0.81],
    ].forEach(([t, a]) => light.addColorStop(t, 'rgba(29,12,8,' + a + ')'))
    ctx.fillStyle = light
    ctx.fillRect(0, 0, w, h)
    if (key.startsWith('wall-') && style.wall !== 2) {
      ctx.globalCompositeOperation = 'screen'
      shade(ctx, 53, 646, 150, 325, '#ff892e85')
      shade(ctx, 459, 646, 150, 325, '#ff892e87')
    }
  })
}
function paving(graphics, room) {
  return paint(1536, 1536, (ctx) => {
    ctx.scale(0.75, 0.75)
    const w = 2048
    const half = w / 2
    ctx.translate(half, half)
    // Marble squares and central inlaid compass.
    for (let x = -6; x < 6; x++)
      for (let y = -6; y < 6; y++) {
        ctx.save()
        ctx.translate(((x + 0.5) * w) / 12, ((y + 0.5) * w) / 12)
        ctx.rotate((Math.floor(((x + 7) * 23 + (y + 7) * 67) % 4) * Math.PI) / 2)
        ctx.drawImage(graphics['stone-1'], -86, -86, 172, 172)
        ctx.fillStyle = 'rgba(68,36,23,' + (0.075 + ((x + y + 16) % 4) * 0.022) + ')'
        ctx.fillRect(-86, -86, 172, 172)
        ctx.strokeStyle = '#4224148c'
        ctx.lineWidth = 1.8
        ctx.strokeRect(-85, -85, 170, 170)
        ctx.restore()
      }
    const size = room.wall === 1 ? 495 : room.wall === 2 ? 635 : 580
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, size, 0, TAU)
    ctx.clip()
    ctx.drawImage(graphics['stone-0'], -size, -size, size * 2, size * 2)
    ctx.restore()
    function band(r, width, c) {
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, TAU)
      ctx.lineWidth = width
      ctx.strokeStyle = c
      ctx.stroke()
    }
    const border = room.wall === 2 ? '#264642' : '#633625'
    band(size, 12, border)
    band(size + 9, 5, '#b5884e')
    band(size + 25, 3, border)
    band(794, 22, border)
    band(802, 4, '#c5934e')
    band(771, 4, border)
    const edge = ctx.createRadialGradient(0, 0, 400, 0, 0, 1010)
    edge.addColorStop(0, '#3e170a11')
    edge.addColorStop(0.76, '#3615073a')
    edge.addColorStop(0.91, '#32190780')
    edge.addColorStop(1, '#150907de')
    ctx.fillStyle = edge
    ctx.fillRect(-half, -half, w, w)
    for (let i = 0; i < room.count; i++) {
      ctx.save()
      ctx.rotate(room.step * i)
      // Diffuse reflections and the shadow at the foot of each column.
      ctx.globalCompositeOperation = 'screen'
      shade(ctx, 0, -800, 72, 220, room.wall === 1 ? '#ffbd6296' : '#fff2c675')
      ctx.rotate(room.step / 2)
      ctx.globalCompositeOperation = 'source-over'
      shade(ctx, 0, -925, 115, 124, '#0e0504fc')
      const lampZ = (-(room.radius / Math.cos(room.step / 2) - 1.39) * half) / (1.1 * room.radius)
      shade(ctx, 0, lampZ, 92, 80, '#110703d9')
      shade(ctx, 0, lampZ, 44, 48, '#090303')
      ctx.globalCompositeOperation = 'screen'
      shade(ctx, 0, -747, 52, 170, '#ffce8366')
      ctx.restore()
    }
    ctx.save()
    ctx.rotate(-0.42)
    ctx.globalCompositeOperation = 'screen'
    for (let i = -1; i <= 1; i++) {
      ctx.save()
      ctx.translate(0, i * 355 - 324)
      ctx.transform(1, 0, 0.43, 1, 0, 0)
      const g = ctx.createLinearGradient(-1200, 0, 850, 0)
      g.addColorStop(0, '#fffac74d')
      g.addColorStop(0.33, '#fff1b896')
      g.addColorStop(1, '#ffe08900')
      ctx.fillStyle = g
      ctx.filter = 'blur(8px)'
      ctx.fillRect(-950, -95, 1760, 190)
      ctx.restore()
    }
    ctx.restore()
  })
}

export function buildHall(gl, room, pics) {
  const canvas = gl.canvas
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  const cpu = ext && /swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
  const renderer = new T.WebGLRenderer({ canvas, context: gl, antialias: false })
  const scene = new T.Scene()
  scene.background = new T.Color(room.wall === 2 ? 0x84b8eb : 0x27170d)
  const materials = new Map(),
    batches = new Map()
  const R = room.radius
  const youth = room.wall === 2,
    library = room.wall === 1
  const viewKeys = ['wall-' + room.wall, 'view-0', 'view-1', 'view-2']
  for (const key of viewKeys) pics[key] = wallMap(pics[key], key, room)
  pics.floor = paving(pics, room)
  pics.foliage = paint(500, 140, (ctx) => ctx.drawImage(pics['stone-3'], 4, 12, 617, 161, 0, 0, 500, 140))
  pics.gold = paint(550, 104, (ctx) => ctx.drawImage(pics['stone-3'], 1, 497, 620, 123, 0, 0, 550, 104))
  pics.trim = paint(540, 100, (ctx) => ctx.drawImage(pics['stone-3'], 0, 365, 623, 96, 0, 0, 540, 100))
  function texture(source) {
    const t = new T.Texture(source)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = cpu ? 1 : 4
    t.needsUpdate = true
    return t
  }
  function material(name) {
    if (!materials.has(name)) {
      const mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
      if (pics[name]) mat.map = texture(pics[name])
      materials.set(name, mat)
    }
    return materials.get(name)
  }
  const transform = new T.Matrix4(),
    tmp = new T.Object3D()
  const tint = new T.Color(),
    point = new T.Vector3(),
    normal = new T.Vector3()
  // Compose the architecture once, bake illumination into vertices and batch by material.
  function put(key, geometry, x, y, z, color = 0xffffff, rot = 0, rx = 0, repeat = 1, repeatY = 1) {
    tmp.position.set(x, y, z)
    tmp.rotation.set(rx, rot, 0, 'YXZ')
    tmp.updateMatrix()
    geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(transform, tmp.matrix))
    const g = geometry.index ? geometry.toNonIndexed() : geometry
    const { position, uv, normal: n } = g.attributes
    const colors = new Float32Array(position.count * 3)
    const lit = !viewKeys.includes(key) && key !== 'floor' && key !== 'sky'
    const base = new T.Color(color)
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i)
      normal.fromBufferAttribute(n, i)
      tint.copy(base)
      if (lit) {
        const sun = Math.max(0, normal.y * 0.56 + normal.x * -0.72 + normal.z * 0.42)
        const face = Math.max(0, normal.z * 0.74 + normal.x * 0.63)
        let intensity = 0.26 + 0.72 * sun + 0.17 * face
        intensity *= 0.59 + 0.41 * clamp(point.y / 0.66, 0, 1)
        if (key === 'gold' || key === 'trim' || key === 'brass')
          intensity += Math.pow(sun, 16) * 1.1 + 0.12
        if (library) intensity *= 0.72
        if (youth) intensity *= 1.25
        tint.multiplyScalar(intensity)
        tint.b *= youth ? 0.98 : 0.83
        if (!youth) {
          const bounce = Math.exp(-Math.abs(point.y - 2.45) * 1.29) * 0.38
          tint.r += bounce * base.r
          tint.g += bounce * 0.43 * base.g
        }
      }
      tint.toArray(colors, i * 3)
      uv.setXY(i, uv.getX(i) * repeat, uv.getY(i) * repeatY)
    }
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.deleteAttribute('normal')
    // Smaller spatial batches let the software renderer skip the back of the hall.
    const batch = cpu ? key + ':' + sector : key
    if (!batches.has(batch)) batches.set(batch, [])
    batches.get(batch).push(g)
    if (geometry !== g) geometry.dispose()
  }
  function block(key, w, h, d, x, y, z, color) {
    put(key, new T.BoxGeometry(w, h, d), x, y, z, color)
  }
  function round(key, top, bottom, h, x, y, z, color, repeat = 1, segments = cpu ? 14 : 28) {
    put(
      key,
      new T.CylinderGeometry(top, bottom, h, segments, 1, Math.abs(top - bottom) < 0.042 && h < 0.18),
      x,
      y,
      z,
      color,
      0,
      0,
      repeat,
    )
  }
  function molding(x, z, layers) {
    for (const [y, r1, r2, h, mat = 'stone-1', c = 0xffffff, count = 1] of layers)
      round(mat, r1, r2, h, x, y, z, c, count)
  }
  const bronze = 0x9c642d,
    bright = 0xffcb70,
    dark = 0x4f2a18,
    limestone = 0xffe8c1
  function column() {
    const col = library ? 0xbb7650 : limestone
    block('stone-1', 1.19, 0.29, 1.19, 0, 0.145, 0, limestone)
    block('stone-1', 1.08, 0.72, 1.08, 0, 0.6, 0, col)
    block('stone-1', 1.17, 0.14, 1.17, 0, 1, 0, limestone)
    block('brass', 1.12, 0.042, 1.12, 0, 0.9, 0, bright)
    molding(0, 0, [
      [1.12, 0.49, 0.56, 0.12],
      [1.21, 0.48, 0.49, 0.081, 'gold', 0xffffff, 5],
      [1.29, 0.4, 0.48, 0.08],
      [1.38, 0.425, 0.405, 0.1, 'brass', bronze],
      [5.55, 0.4, 0.37, 0.12, 'brass', bright],
      [5.72, 0.434, 0.39, 0.23, 'trim', 0xffffff, 3],
      [5.92, 0.47, 0.43, 0.15, 'stone-1'],
      [6.17, 0.59, 0.46, 0.42, 'foliage', 0xffffff, 2],
      [6.5, 0.68, 0.53, 0.25, 'foliage', 0xffe8bf, 3],
      [6.68, 0.67, 0.68, 0.11, 'brass', bright],
    ])
    const shaft = new T.CylinderGeometry(0.368, 0.404, 4.12, 80, 9, true)
    const a = shaft.attributes.position
    for (let i = 0; i < a.count; i++) {
      const factor = 1 - 0.049 * (1 - Math.cos(((i % 81) * TAU) / 5))
      a.setX(i, a.getX(i) * factor)
      a.setZ(i, a.getZ(i) * factor)
    }
    shaft.computeVertexNormals()
    put('stone-1', shaft, 0, 3.47, 0, library ? 0x843f27 : 0xffefce, 0, 0, 1, 2)
    block('stone-1', 1.32, 0.14, 1.32, 0, 6.8, 0, limestone)
    block('gold', 1.27, 0.155, 1.27, 0, 6.94, 0)
    block('stone-1', 1.09, 1.57, 1.03, 0, 7.79, -0.06, col)
  }
  const sparks = []
  function lamp() {
    const z = 0.96
    molding(0, z, [
      [0.09, 0.365, 0.383, 0.18, 'brass', dark],
      [0.226, 0.245, 0.37, 0.09, 'brass', bright],
      [0.31, 0.225, 0.24, 0.105, 'trim', 0xffffff, 3],
      [0.43, 0.114, 0.23, 0.17, 'brass', bronze],
      [1.02, 0.082, 0.118, 1.1, 'brass', bronze],
      [1.5, 0.11, 0.105, 0.14, 'brass', bright],
      [1.654, 0.19, 0.139, 0.19, 'gold', 0xffffff, 2],
      [1.78, 0.147, 0.193, 0.1, 'brass', bronze],
      [1.935, 0.4, 0.135, 0.23, 'brass', bronze],
      [2.05, 0.427, 0.414, 0.12, 'trim', 0xffffff, 4],
      [2.14, 0.407, 0.44, 0.065, 'brass', bright],
    ])
    for (let i = 0; i < (library ? 5 : 1); i++) {
      const x = library ? 0.22 * Math.sin(i * 1.257) : 0,
        d = library ? 0.22 * Math.cos(i * 1.257) : 0
      const h = library ? 0.24 + 0.13 * (i % 3) : 0
      if (library) round('wax', 0.065, 0.07, h, x, 2.16 + h / 2, z + d, 0xffecbb, 1, 10)
      const f = library ? 0.08 : 0.23
      sparks.push(new T.Vector3(x, 2.16 + h + 1.46 * f, z + d).applyMatrix4(transform))
    }
  }
  let seed = 217
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function laurel() {
    const z = 0.91
    molding(0, z, [
      [0.09, 0.33, 0.4, 0.18, 'stone-1'],
      [0.26, 0.2, 0.32, 0.2, 'brass', bronze],
      [0.54, 0.43, 0.19, 0.39, 'stone-1', 0xedc4a3],
      [0.87, 0.5, 0.435, 0.32, 'foliage', 0xffffff, 3],
      [1.085, 0.56, 0.51, 0.12, 'brass', bronze],
    ])
    round('bark', 0.038, 0.068, 1.06, 0, 1.57, z, dark)
    round('soil', 0.475, 0.45, 0.025, 0, 1.15, z, 0x382415)
    put('leaves', new T.IcosahedronGeometry(0.37, 1).scale(1, 1.93, 1), 0, 2.03, z, 0x405320)
    for (let i = 0; i < (cpu ? 155 : 228); i++) {
      const theta = random() * TAU,
        phi = random() * Math.PI
      const r = 0.49 * Math.sin(phi) * (0.68 + 0.33 * random())
      const x = r * Math.cos(theta),
        v = r * Math.sin(theta)
      const g = new T.OctahedronGeometry(1)
        .scale(0.08, 0.16, 0.049)
        .rotateZ(random() * TAU)
        .rotateX(phi)
      put(
        'leaves',
        g,
        x,
        2.01 + 0.79 * Math.cos(phi),
        z + v,
        [0x829338, 0x36491d, 0x5a7a30, 0xa8ac43][i % 4],
      )
    }
  }
  let sector = 0
  for (const bay of room.bays) {
    const { angle } = bay
    sector = Math.floor(bay.i / 2) + 1
    transform.makeRotationY(-angle).multiply(new T.Matrix4().makeTranslation(0, 0, -R))
    put(bay.art, new T.PlaneGeometry(BAY + 0.018, HEIGHT), 0, HEIGHT / 2, 0)
    block('trim', BAY + 0.02, 0.18, 0.41, 0, HEIGHT - 0.075, 0.06, 0xf9c084)
    if (!bay.exit && !bay.direction) {
      block('stone-1', BAY + 0.015, 0.23, 0.33, 0, 0.124, 0.132, 0xd3b694)
      block('brass', BAY, 0.047, 0.34, 0, 0.243, 0.132, 0xffc45c)
    }
    transform
      .makeRotationY(-angle - room.step / 2)
      .multiply(new T.Matrix4().makeTranslation(0, 0, -R / Math.cos(room.step / 2) + 0.43))
    column()
    if (youth) laurel()
    else lamp()
  }
  sector = 0
  transform.identity()
  put(
    'floor',
    new T.PlaneGeometry(2 * R * 1.1, 2 * R * 1.1),
    0,
    0,
    0,
    library ? 0xc8a381 : 0xffefd6,
    0,
    -Math.PI / 2,
  )
  const roofRadius = R / Math.cos(room.step / 2)
  const sky = paint(768, 768, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w * 0.24, h * 0.34, 0, w / 2, h / 2, h * 0.72)
    g.addColorStop(0, '#fff8e2')
    g.addColorStop(0.15, '#ffebcf')
    g.addColorStop(0.45, '#a9d2fa')
    g.addColorStop(1, '#5388ba')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    for (let i = 0; i < 96; i++) shade(ctx, random() * w, random() * h, 130, 30, '#fff3d533')
  })
  pics.sky = sky
  put('sky', new T.PlaneGeometry(114, 114), 0, HEIGHT + R, 0, 0xffffff, 0, Math.PI / 2)
  const top = HEIGHT + 0.22
  put(
    'trim',
    new T.CylinderGeometry(roofRadius, roofRadius, 0.54, room.count * 4, 1, true),
    0,
    top,
    0,
    0xffffff,
    0,
    0,
    room.count * 1.53,
  )
  if (!youth) {
    const cap = new T.SphereGeometry(roofRadius, room.count * 4, 16, 0, TAU, 0.24, Math.PI / 2 - 0.24)
    cap.scale(1, library ? 0.36 : 0.76, 1)
    put('stone-2', cap, 0, top + 0.2, 0, library ? 0x9d7158 : 0xeac392, 0, 0, room.count * 2, 6)
    const lip = new T.TorusGeometry(roofRadius * Math.sin(0.24), 0.12, 8, 64)
    put(
      'brass',
      lip,
      0,
      top + 0.2 + roofRadius * Math.cos(0.24) * (library ? 0.36 : 0.76),
      0,
      bright,
      0,
      Math.PI / 2,
    )
  }
  for (const [batch, geos] of batches) {
    const key = batch.split(':')[0]
    const combined = mergeGeometries(geos)
    combined.computeBoundingSphere()
    const m = new T.Mesh(combined, material(key))
    m.renderOrder = key === 'sky' ? 3 : key === 'floor' ? 1 : 0
    scene.add(m)
    geos.forEach((g) => g.dispose())
  }
  batches.clear()
  const flare = texture(
    paint(128, 128, (ctx) => {
      shade(ctx, 64, 64, 64, 64, '#ff872635')
      shade(ctx, 64, 64, 35, 42, '#ff8f2466')
      shade(ctx, 64, 64, 10, 16, '#ffedabef')
    }),
  )
  // Soft-edged tongues of fire sit in the bronze bowls and above each wick.
  const flame = texture(
    paint(128, 192, (c, w, h) => {
      function tongue(x, y, wide, tall, bend, core) {
        c.beginPath()
        c.moveTo(x, y)
        c.bezierCurveTo(
          x - wide,
          y - tall * 0.15,
          x + wide * 0.19 + bend,
          y - tall * 0.68,
          x + bend,
          y - tall,
        )
        c.bezierCurveTo(x + wide * 0.15 + bend, y - tall * 0.63, x + wide, y - tall * 0.18, x, y)
        const grad = c.createLinearGradient(0, y - tall, 0, y)
        grad.addColorStop(0, core ? '#fffd9f' : '#ff641300')
        grad.addColorStop(0.45, core ? '#fffde5' : '#ff9d2a')
        grad.addColorStop(0.84, core ? '#fff9cd' : '#ffdf5c')
        grad.addColorStop(1, '#ec721900')
        c.fillStyle = grad
        c.fill()
      }
      if (!library) {
        tongue(36, 191, 48, 125, -23, false)
        tongue(90, 192, 50, 103, 22, false)
      }
      tongue(64, 192, 64, 191, 10, false)
      tongue(61, 188, 41, 118, -1, true)
    }),
  )
  const flameMat = new T.SpriteMaterial({ map: flame, transparent: true, depthWrite: false })
  const corona = new T.SpriteMaterial({
    map: flare,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  for (const [index, pos] of sparks.entries()) {
    const s = new T.Sprite(corona)
    s.position.copy(pos)
    s.scale.setScalar(library ? 0.97 : 2.6)
    const fire = new T.Sprite(flameMat)
    fire.position.copy(pos)
    const size = library ? 0.26 : 0.76
    fire.scale.set(size * 0.67, size, 1)
    scene.add(fire)
    if (!library || !cpu || index % 2 === 0) scene.add(s)
  }
  return {
    cpu,
    resize(w, h, moving) {
      const ratio = Math.min(
        devicePixelRatio,
        cpu ? (moving ? 740 : 1620) / w : 2350 / w,
        cpu ? (moving ? 525 : 1320) / h : 1800 / h,
      )
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
    },
    render(camera) {
      renderer.render(scene, camera)
    },
    dispose() {
      for (const m of materials.values()) {
        m.map?.dispose()
        m.dispose()
      }
      scene.children.forEach((m) => {
        if (m.isMesh) m.geometry.dispose()
      })
      flame.dispose()
      flameMat.dispose()
      flare.dispose()
      corona.dispose()
      renderer.dispose()
    },
  }
}
