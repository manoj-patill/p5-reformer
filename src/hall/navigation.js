import * as T from 'three'
import { EYE, FRAME, clamp, wrap } from './layout'

const upLimit = 1.47
const ease = (t) => t * t * (3 - 2 * t)
const keys = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'KeyQ',
  'KeyE',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
])
const radians = Math.PI / 180

// The DOM papers and the WebGL scene share one pinhole camera. Keeping the ink
// as HTML preserves type resolution, even during adaptive GPU quality changes.
export function guide(root, room, world, options) {
  const { radius: R } = room
  const view = root.querySelector('.walk-view')
  const layer = root.querySelector('.papers')
  const compass = root.querySelector('.heading-needle')
  const marker = root.querySelector('.waypoint')
  const camera = new T.PerspectiveCamera(64, 1, 0.04, 160)
  const matrix = new T.Matrix4()
  const delta = new T.Vector3()
  const surfaces = [...layer.querySelectorAll('[data-surface]')].map((el) => {
    const slot = room.bays[Number(el.dataset.bay) || 0]
    const a = slot.angle
    const w = Number(el.dataset.width),
      h = Number(el.dataset.height)
    const inset = Number(el.dataset.inset || 0)
    const model = new T.Matrix4()
    if (['floor', 'roof'].includes(el.dataset.surface)) {
      model.makeRotationX(-Math.PI / 2).setPosition(0, Number(el.dataset.y || 0), 0)
    } else {
      model
        .makeRotationY(-a)
        .setPosition(slot.x - Math.sin(a) * inset, Number(el.dataset.y), slot.z + Math.cos(a) * inset)
    }
    model.scale(new T.Vector3(w / el.offsetWidth, -h / el.offsetHeight, 1))
    return { el, model, normal: el.dataset.surface === 'paper' ? [-Math.sin(a), Math.cos(a)] : null }
  })
  const overlay = new T.Matrix4()
  const pos = { x: 0, z: 0, yaw: 0, pitch: 0.025 }
  const down = new Set()
  const taps = new Set()
  let sizeX,
    sizeY,
    f,
    move = null,
    drag = null,
    preventClick = false,
    locked = false
  let saved,
    quality = false,
    raf,
    last = 0,
    dirty = true,
    paused = false
  const reduced = options.reduced
  const atStart = () => ({
    x: 0,
    z:
      sizeX / sizeY < 0.84
        ? Math.min(1.5, Math.max(7.05, (4.75 * f) / sizeX) - R)
        : room.wall === 1
          ? 1.8
          : room.wall === 2
            ? 1.4
            : R * 0.044,
    yaw: 0,
    pitch: room.wall === 1 ? 0.095 : room.wall === 2 ? 0.107 : 0.025,
  })
  const listeners = new AbortController()
  function listen(el, type, cb, opts = {}) {
    el.addEventListener(type, cb, { ...opts, signal: listeners.signal })
  }
  function resize() {
    if (view.clientWidth === sizeX && view.clientHeight === sizeY) return
    const initial = !sizeX
    sizeX = Math.max(view.clientWidth, 1)
    sizeY = Math.max(view.clientHeight, 1)
    const ratio = sizeX / sizeY
    // Maintain three visible exhibits on desktop and one readable exhibit on phones.
    const vertical = Math.max(60, Math.min(82, (2 * Math.atan(8.9 / (R * 0.925) / ratio)) / radians))
    camera.aspect = ratio
    camera.fov = vertical
    f = sizeY / (2 * Math.tan((vertical * radians) / 2))
    layer.style.perspective = f + 'px'
    camera.updateProjectionMatrix()
    world?.resize(sizeX, sizeY, quality)
    if (!initial) render()
  }
  function place(el, model) {
    matrix.multiplyMatrices(camera.matrixWorldInverse, model)
    const m = matrix.elements
    for (let i = 1; i < 16; i += 4) m[i] *= -1
    m[14] += f
    el.style.transform = 'matrix3d(' + m.join(',') + ') translate3d(-50%,-50%,0)'
  }
  function render() {
    camera.position.set(pos.x, EYE, pos.z)
    camera.rotation.set(pos.pitch, -pos.yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    world?.render(camera)
    for (const { el, model, normal } of surfaces) {
      if (normal) {
        // A deeply foreshortened frame disappears behind the neighboring columns.
        const dx = pos.x - model.elements[12],
          dz = pos.z - model.elements[14]
        const facing = (normal[0] * dx + normal[1] * dz) / Math.hypot(dx, dz)
        el.style.opacity = clamp((facing - 0.34) / 0.13, 0, 1)
        el.style.pointerEvents = facing < 0.4 ? 'none' : ''
      }
      place(el, model)
    }
    compass.style.transform = 'rotate(' + -pos.yaw + 'rad)'
    const nearest = room.bays.reduce((a, b) => {
      function angle(k) {
        return Math.abs(wrap(Math.atan2(k.x - pos.x, pos.z - k.z) - pos.yaw))
      }
      return angle(b) < angle(a) ? b : a
    })
    options.onFacing(nearest.i)
    pointerMark()
    view.dataset.pose = [pos.x, pos.z, pos.yaw, pos.pitch].map((n) => n.toFixed(3)).join(',')
  }
  function bounded(x, z) {
    // All three plans are convex. Sliding the camera along the closest
    // edge leaves a clear walking aisle in front of each exhibit.
    for (const b of room.bays) {
      const nx = Math.sin(b.angle),
        nz = -Math.cos(b.angle)
      const excess = (x - b.x) * nx + (z - b.z) * nz + 1.95
      if (excess > 0) {
        x -= nx * excess
        z -= nz * excess
      }
    }
    return { x, z }
  }
  function local(dx, dz) {
    return bounded(
      pos.x + dx * Math.cos(pos.yaw) + dz * Math.sin(pos.yaw),
      pos.z + dx * Math.sin(pos.yaw) - dz * Math.cos(pos.yaw),
    )
  }
  function animate(to, duration = 640) {
    down.clear()
    taps.clear()
    const end = { ...pos, ...to }
    end.yaw = pos.yaw + wrap(end.yaw - pos.yaw)
    if (reduced.matches) {
      move = null
      Object.assign(pos, end)
      render()
      return
    }
    move = { from: { ...pos }, end, time: performance.now(), duration }
    update()
  }
  function focusSlot(i, read = false) {
    const { angle, x, z } = room.bays[i]
    const distance = read ? 3.45 : Math.max(4.9, (8 * f) / sizeY, (4.55 * f) / sizeX)
    const to = bounded(x - Math.sin(angle) * distance, z + Math.cos(angle) * distance)
    animate(
      {
        ...to,
        yaw: angle,
        pitch: Math.atan2(FRAME.y - EYE, distance),
      },
      read ? 430 : 510,
    )
  }
  function update() {
    dirty = true
    if (!raf) raf = requestAnimationFrame(tick)
  }
  function tick(time) {
    raf = 0
    const dt = clamp((time - last) / 1000, 0.002, 0.14)
    last = time
    if (move) {
      const t = clamp((time - move.time) / move.duration, 0, 1)
      for (const key in pos) pos[key] = T.MathUtils.lerp(move.from[key], move.end[key], ease(t))
      if (t === 1) move = null
    }
    if (down.size) {
      taps.clear()
      const pressed = (...codes) => (codes.some((code) => down.has(code)) ? 1 : 0)
      const dx = pressed('KeyD') - pressed('KeyA')
      const dz = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown')
      const scale = (dt * 6.8) / Math.max(1, Math.hypot(dx, dz))
      pos.yaw += (pressed('ArrowRight', 'KeyE') - pressed('ArrowLeft', 'KeyQ')) * dt * 1.95
      Object.assign(pos, local(dx * scale, dz * scale))
    }
    const moving = !!(move || drag?.moved || down.size)
    if (world?.cpu && quality !== moving) {
      quality = moving
      world.resize(sizeX, sizeY, moving)
    }
    if (!paused && (dirty || moving)) render()
    dirty = false
    if (move || down.size) update()
  }
  function floorPoint(cx, cy) {
    const rect = view.getBoundingClientRect()
    delta
      .set((cx - rect.left - sizeX / 2) / f, -(cy - rect.top - sizeY / 2) / f, -1)
      .applyQuaternion(camera.quaternion)
    if (delta.y > -0.001) return null
    const x = pos.x - (EYE * delta.x) / delta.y,
      z = pos.z - (EYE * delta.z) / delta.y
    if (room.bays.some((b) => (x - b.x) * Math.sin(b.angle) - (z - b.z) * Math.cos(b.angle) > -0.35))
      return null
    return { x, z }
  }
  let mouse = null
  function pointerMark() {
    const xy = mouse || [sizeX * 0.5, sizeY * 0.8]
    const point = floorPoint(...xy)
    if (!point || drag?.moved || move || locked || down.size || (!mouse && sizeX < 900)) {
      marker.style.visibility = 'hidden'
      return
    }
    marker.style.visibility = 'visible'
    const scale = clamp(Math.hypot(pos.x - point.x, pos.z - point.z) / f, 0.005, 0.019)
    overlay.makeRotationY(-pos.yaw).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2))
    overlay.setPosition(point.x, 0.025, point.z)
    overlay.scale(new T.Vector3(scale, -scale, 1))
    place(marker, overlay)
  }
  function press(code, value) {
    if (locked || !value) {
      down.delete(code)
      update()
      return
    }
    move = null
    if (!down.size) last = performance.now() - 16
    down.add(code)
    update()
  }
  function release() {
    drag = null
    down.clear()
    taps.clear()
    view.classList.remove('grabbing')
    update()
  }
  listen(view, 'pointerdown', (e) => {
    if (locked || e.button !== 0 || !e.isPrimary) return
    preventClick = false
    move = null
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, yaw: pos.yaw, pitch: pos.pitch }
  })
  listen(view, 'pointermove', (e) => {
    if (locked) return
    if (!drag) {
      mouse = e.pointerType === 'touch' ? null : [e.clientX, e.clientY]
      pointerMark()
      return
    }
    if (e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    if (!drag.moved) {
      view.setPointerCapture(e.pointerId)
      drag.moved = true
      preventClick = true
      view.classList.add('grabbing')
    }
    const speed = 1.35 / Math.max(f, 240)
    pos.yaw = drag.yaw - dx * speed
    pos.pitch = clamp(drag.pitch + dy * speed, -1.31, upLimit)
    update()
  })
  listen(window, 'pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    view.classList.remove('grabbing')
    update()
  })
  listen(view, 'pointerleave', () => {
    mouse = null
    pointerMark()
  })
  listen(view, 'pointercancel', release)
  listen(view, 'dragstart', (e) => e.preventDefault())
  listen(
    view,
    'click',
    (e) => {
      if (locked || (preventClick && e.detail > 0)) {
        e.stopPropagation()
        e.preventDefault()
        return
      }
      if (e.target.closest('button,a')) return
      const point = floorPoint(e.clientX, e.clientY)
      if (point) {
        const to = bounded(point.x, point.z)
        const distance = Math.hypot(to.x - pos.x, to.z - pos.z)
        const step = Math.min(1, 5.25 / (distance || 1))
        animate(
          {
            x: pos.x + (to.x - pos.x) * step,
            z: pos.z + (to.z - pos.z) * step,
            pitch: clamp(pos.pitch, -0.23, 0.15),
          },
          clamp(distance * 105, 240, 535),
        )
      } else {
        // A tap on an empty bay walks up to it and faces the wall squarely.
        const a = pos.yaw + Math.atan((e.clientX - sizeX / 2) / f)
        const vx = Math.sin(a),
          vz = -Math.cos(a)
        let best = Infinity,
          index = 0
        for (const b of room.bays) {
          const nx = Math.sin(b.angle),
            nz = -Math.cos(b.angle)
          const length = ((b.x - pos.x) * nx + (b.z - pos.z) * nz) / (vx * nx + vz * nz)
          if (length > 0 && length < best) {
            best = length
            index = b.i
          }
        }
        focusSlot(index)
      }
    },
    { capture: true },
  )
  listen(
    view,
    'wheel',
    (e) => {
      if (locked || e.ctrlKey || !e.deltaY) return
      e.preventDefault()
      const d = clamp(e.deltaY * (e.deltaMode === 1 ? 0.34 : 0.018), -2.7, 2.7)
      const target = move?.wheel ? move.end : pos
      const point = bounded(target.x - d * Math.sin(pos.yaw), target.z + d * Math.cos(pos.yaw))
      animate(point, 185)
      if (move) move.wheel = true
    },
    { passive: false },
  )
  listen(window, 'keydown', (e) => {
    if (locked || e.altKey || e.metaKey || e.ctrlKey || !keys.has(e.code)) return
    e.preventDefault()
    if (!e.repeat) taps.add(e.code)
    press(e.code, true)
  })
  listen(window, 'keyup', (e) => {
    if (!down.has(e.code)) return
    press(e.code, false)
    // A very quick key press may start and end between animation frames.
    if (taps.delete(e.code)) {
      if (['KeyQ', 'ArrowLeft'].includes(e.code)) pos.yaw -= 0.14
      else if (['KeyE', 'ArrowRight'].includes(e.code)) pos.yaw += 0.14
      else
        Object.assign(
          pos,
          local(
            e.code === 'KeyA' ? -0.4 : e.code === 'KeyD' ? 0.4 : 0,
            ['KeyW', 'ArrowUp'].includes(e.code)
              ? 0.4
              : ['KeyS', 'ArrowDown'].includes(e.code)
                ? -0.4
                : 0,
          ),
        )
      update()
    }
  })
  listen(window, 'blur', release)
  const observer = new ResizeObserver(resize)
  resize()
  observer.observe(view)
  Object.assign(pos, atStart())
  if (!reduced.matches) {
    pos.z += 1.45
    if (world?.cpu) {
      quality = true
      world.resize(sizeX, sizeY, true)
    }
    animate(atStart(), 750)
  }
  render()
  return {
    focusSlot,
    press,
    step(key) {
      animate(
        local(key === 'KeyA' ? -1 : key === 'KeyD' ? 1 : 0, key === 'KeyW' ? 1 : key === 'KeyS' ? -1 : 0),
        300,
      )
    },
    reset() {
      animate(atStart())
    },
    lock(value) {
      if (locked === value) return
      locked = value
      release()
    },
    read(i) {
      if (!saved) saved = { ...pos }
      focusSlot(i, true)
    },
    pose() {
      return { ...pos }
    },
    resume(target = saved) {
      if (target) animate(target, 560)
      saved = null
    },
    dispose() {
      paused = true
      observer.disconnect()
      cancelAnimationFrame(raf)
      listeners.abort()
      world?.dispose()
    },
  }
}
