import { PerspectiveCamera } from 'three'
import { angle, clamp, clear, distance, districtName, route, spawn, stride, venues } from './plan'

const ease = (t) => t * t * (3 - 2 * t)
const codes = [
  'KeyA',
  'KeyS',
  'KeyW',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyQ',
  'KeyE',
  'ShiftLeft',
  'ShiftRight',
]
const front = (v) => ({ x: v.x, z: v.door + 4.8 })
export function walk(root, world, start, callbacks, reduced) {
  const view = root.querySelector('.walk-view')
  const hud = root.querySelector('.heading-needle')
  const pointer = root.querySelector('.map-pointer')
  const camera = new PerspectiveCamera(64, 1, 0.04, 240)
  const pos = { ...start }
  const keys = new Map(),
    abort = new AbortController()
  const listen = (el, k, fn, opt = {}) => el.addEventListener(k, fn, { ...opt, signal: abort.signal })
  let width,
    height,
    frame,
    last = performance.now(),
    lastDraw = 0,
    drag = null,
    paused = false,
    walking = null,
    dirty = true,
    moving = false,
    entering = null
  let animationTime = 0
  function resize() {
    width = Math.max(1, view.clientWidth)
    height = Math.max(1, view.clientHeight)
    camera.aspect = width / height
    camera.fov = clamp(85 - 14 * camera.aspect, 59, 82)
    camera.updateProjectionMatrix()
    world.resize(width, height, moving)
    dirty = true
  }
  function render(time, active) {
    if (world.cpu && active !== moving) {
      moving = active
      world.resize(width, height, moving)
    }
    // Once inside the doorway, the street camera climbs the actual temple
    // steps. Keep the return point outside the collision boundary.
    const t = entering && !reduced.matches ? ease(clamp((time - entering.start) / 890, 0, 1)) : 0
    const arena = entering?.id === 'youth'
    const dz = arena ? 5.41 : 11.13
    const rise = arena ? 0 : 1.66 * ease(clamp((t * dz - 5.5) / 2.72, 0, 1))
    camera.position.set(pos.x, 2.12 + rise, pos.z - dz * t)
    camera.rotation.set(pos.pitch * (1 - 0.6 * t), -pos.yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    // Do not skip entire steps if a tab was hidden or a slow device missed frames.
    if (lastDraw && !reduced.matches) animationTime += clamp((time - lastDraw) / 1000, 0, 0.155)
    world.draw(camera, reduced.matches ? 0 : animationTime, walking?.goal)
    hud.style.transform = 'rotate(' + -pos.yaw + 'rad)'
    pointer?.setAttribute(
      'transform',
      'translate(' + pos.x + ' ' + pos.z + ') rotate(' + (pos.yaw * 180) / Math.PI + ')',
    )
    view.dataset.pose = [pos.x, pos.z, pos.yaw, pos.pitch].map((n) => n.toFixed(3)).join(',')
    const door = venues.find(
      (v) => Math.hypot(pos.x - v.x, pos.z - v.door) < 8 && Math.abs(angle(pos.yaw)) < 1.34,
    )
    callbacks.position(districtName(pos), door?.id || '')
    dirty = false
    lastDraw = time
  }
  function stop() {
    walking = null
    keys.clear()
    callbacks.destination('')
    dirty = true
  }
  function enter(id) {
    if (entering) return
    entering = { id, start: performance.now() }
    stop()
    callbacks.enter(id, { ...pos })
  }
  function visit(v) {
    if (entering) return
    const venue = v.id ? v : null
    const goal = venue ? front(venue) : v
    const path = route(pos, goal)
    if (!path.length) return
    stop()
    if (reduced.matches) {
      Object.assign(pos, {
        x: goal.x,
        z: goal.z,
        yaw: venue ? 0 : (goal.yaw ?? pos.yaw),
        pitch: venue ? 0.18 : (goal.pitch ?? pos.pitch),
      })
      if (venue) enter(venue.id)
      return
    }
    const length = path.reduce((total, p, i) => total + distance(p, i ? path[i - 1] : pos), 0)
    last = performance.now()
    walking = { path, goal, venue, speed: clamp(length / 2.35, 10, 26), align: 0 }
    callbacks.destination(v.name || '')
  }
  function advance(dt) {
    const trip = walking
    dirty = true
    let remaining = dt * trip.speed
    while (trip.path.length && remaining > 0) {
      const end = trip.path[0],
        d = distance(pos, end)
      const dir = Math.atan2(end.x - pos.x, pos.z - end.z)
      if (d > 0.5) {
        pos.yaw += angle(dir - pos.yaw) * Math.min(1, dt * 6)
        pos.pitch += (0.074 - pos.pitch) * Math.min(1, dt * 4)
      }
      const fraction = Math.min(1, remaining / Math.max(0.00001, d))
      pos.x += (end.x - pos.x) * fraction
      pos.z += (end.z - pos.z) * fraction
      remaining -= d
      if (fraction === 1) trip.path.shift()
    }
    if (trip.path.length) return
    if (!trip.venue && trip.goal.yaw == null) {
      stop()
      return
    }
    if (!trip.align) trip.from = { ...pos }
    trip.align += dt
    const f = ease(Math.min(1, trip.align / 0.36))
    pos.yaw = trip.from.yaw + angle((trip.goal.yaw ?? 0) - trip.from.yaw) * f
    pos.pitch = trip.from.pitch + ((trip.goal.pitch ?? 0.22) - trip.from.pitch) * f
    if (f === 1) {
      if (trip.venue) enter(trip.venue.id)
      else stop()
    }
  }
  function delta(dx, dz, turn) {
    pos.yaw += turn
    stride(
      pos,
      Math.cos(pos.yaw) * dx + Math.sin(pos.yaw) * dz,
      Math.sin(pos.yaw) * dx - Math.cos(pos.yaw) * dz,
    )
    dirty = true
  }
  function move(dt) {
    const held = (...arr) => (arr.some((c) => keys.has(c)) ? 1 : 0)
    const dx = held('KeyD') - held('KeyA'),
      dz = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown')
    const turn = held('ArrowRight', 'KeyE') - held('ArrowLeft', 'KeyQ')
    const rate = ((held('ShiftLeft', 'ShiftRight') ? 18 : 10) * dt) / Math.max(1, Math.hypot(dx, dz))
    delta(dx * rate, dz * rate, turn * 2.05 * dt)
    keys.forEach((_, k) => keys.set(k, true))
  }
  function tick(time) {
    frame = requestAnimationFrame(tick)
    const dt = clamp((time - last) * 0.001, 0, walking ? 0.85 : 0.285)
    last = time
    if (paused || document.hidden) return
    if (walking) advance(dt)
    if (keys.size) move(dt)
    const active = !!(walking || keys.size || drag?.moved || entering)
    if (dirty || active || moving || (!reduced.matches && time - lastDraw > (world.cpu ? 110 : 25)))
      render(time, active)
  }
  function press(code, held, shortTap = false) {
    if (paused || entering) return
    if (held) {
      if (walking) stop()
      if (!keys.size) last = performance.now() - 16
      if (!keys.has(code)) keys.set(code, false)
    } else {
      if (!shortTap && keys.get(code) === false) move(0.1)
      keys.delete(code)
      dirty = true
    }
  }
  function pick(e) {
    const rect = view.getBoundingClientRect()
    const hit = world.pick(camera, {
      x: (2 * (e.clientX - rect.left)) / width - 1,
      y: 1 - (2 * (e.clientY - rect.top)) / height,
    })
    if (!hit) return
    if (hit.venue) visit(venues.find((v) => v.id === hit.venue))
    else {
      const n = Math.ceil(distance(pos, hit) / 0.33)
      for (let i = Math.min(1, 115 / (distance(pos, hit) || 1)); i > 0; i -= 1 / n) {
        const goal = { x: pos.x + (hit.x - pos.x) * i, z: pos.z + (hit.z - pos.z) * i }
        if (clear(goal)) {
          visit(goal)
          break
        }
      }
    }
  }
  listen(view, 'pointerdown', (e) => {
    if (paused || entering || !e.isPrimary || e.button !== 0) return
    if (walking) stop()
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw: pos.yaw, pitch: pos.pitch }
    view.setPointerCapture(e.pointerId)
  })
  listen(view, 'pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    view.classList.add('grabbing')
    pos.yaw = drag.yaw - (2.33 * dx) / Math.max(520, height)
    pos.pitch = clamp(drag.pitch + (1.75 * dy) / Math.max(520, height), -1.24, 1.4)
    dirty = true
  })
  function release() {
    drag = null
    view.classList.remove('grabbing')
    dirty = true
  }
  listen(view, 'pointerup', (e) => {
    if (drag?.id !== e.pointerId) return
    if (!drag.moved) pick(e)
    release()
  })
  listen(view, 'pointercancel', release)
  listen(
    view,
    'wheel',
    (e) => {
      if (paused || entering || e.ctrlKey) return
      e.preventDefault()
      stop()
      delta(0, clamp(-e.deltaY * (e.deltaMode === 1 ? 0.54 : 0.026), -3.2, 3.2), 0)
    },
    { passive: false },
  )
  listen(window, 'keydown', (e) => {
    if (paused || entering || e.ctrlKey || e.metaKey || e.altKey) return
    if (e.code === 'Escape') stop()
    if (!codes.includes(e.code)) return
    e.preventDefault()
    if (!e.repeat) press(e.code, true)
  })
  listen(window, 'keyup', (e) => press(e.code, false))
  listen(window, 'blur', () => {
    keys.clear()
    release()
  })
  const watch = new ResizeObserver(resize)
  resize()
  watch.observe(view)
  render(last, false)
  frame = requestAnimationFrame(tick)
  return {
    visit,
    press,
    stop,
    step(code) {
      keys.set(code, false)
      move(0.15)
      keys.clear()
    },
    reset() {
      stop()
      Object.assign(pos, spawn)
    },
    pause(b) {
      paused = b
      keys.clear()
      release()
    },
    dispose() {
      abort.abort()
      watch.disconnect()
      cancelAnimationFrame(frame)
      world.dispose()
    },
  }
}
