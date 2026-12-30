// One world unit equals one metre. The same measurements drive navigation,
// the street model, the pedestrian routes and the map.
export const spawn = { x: -7, z: 39, yaw: 0.135, pitch: 0.15 }
export const venues = [
  { id: 'opinions', name: 'Opinions', x: -28, z: -15, w: 18, d: 21, door: -3 },
  { id: 'un-reform', name: 'UN Reforms', x: 0, z: -15, w: 22, d: 22, door: -2.5 },
  { id: 'youth', name: 'Youth', x: 29, z: -14, r: 13.4, door: 0.18 },
]
export const sights = [
  { name: 'Fountain', x: -6, z: 23, yaw: 0.785, pitch: -0.021 },
  { name: 'Market', x: -40, z: 21, yaw: -0.82, pitch: 0.09 },
  { name: 'Triumphal Arch', x: 0, z: -45.65, yaw: Math.PI, pitch: 0.355 },
  { name: 'Cypress Garden', x: 45, z: 20.45, yaw: 0, pitch: -0.102 },
]
export const beds = [
  [-15, 1],
  [15, 1],
  [-15, -24],
  [15, -24],
  [-36, 13],
  [-36, 31],
  [36, 26],
  [45, -33],
  [-43, -33],
  [-22, 36],
  [21, 36],
  [-16, -39],
  [16, -39],
]
export const trees = [
  [40, 6],
  [50, 6],
  [40, 14],
  [50, 14],
  [40, 22],
  [50, 22],
  [40, 30],
  [50, 30],
]
export const stalls = [-22, -12, -2, 8, 18, 28]
export const limits = { left: -54, right: 54, north: -46, south: 45 }
const blocks = [
  ...venues,
  { x: 0, z: 17, r: 4.1 },
  ...[-5, 5].map((x) => ({ x, z: -35, w: 4, d: 4 })),
  ...beds.map(([x, z]) => ({ x, z, r: 1.28 })),
  ...trees.map(([x, z]) => ({ x, z, r: 0.99 })),
  ...stalls.map((z) => ({ x: -49, z, w: 5, d: 7.6 })),
  { x: 45, z: 11, w: 4.8, d: 13 },
  { x: 0, z: 45, w: 23, d: 5 },
  ...[-37, -28, -19, 19, 28, 37].map((x) => ({ x, z: -39, r: 0.92 })),
]
const margin = 0.59
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export function clear({ x, z }) {
  if (x < limits.left || x > limits.right || z < limits.north || z > limits.south) return false
  for (const b of blocks) {
    const a = Math.abs(x - b.x),
      d = Math.abs(z - b.z)
    if (b.r ? a * a + d * d < (b.r + margin) ** 2 : a < b.w / 2 + margin && d < b.d / 2 + margin)
      return false
  }
  return true
}
export function stride(p, dx, dz) {
  // Small substeps keep the walker from tunnelling through columns on slow frames.
  const n = Math.ceil(Math.hypot(dx, dz) / 0.18)
  for (let i = 0; i < n; i++) {
    if (clear({ x: p.x + dx / n, z: p.z })) p.x += dx / n
    if (clear({ x: p.x, z: p.z + dz / n })) p.z += dz / n
  }
}
// Exact segment intersection with the padded footprints. This also catches a
// path that barely clips a corner when the destination is far across the square.
function sightline(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    len = dx * dx + dz * dz
  if (len === 0) return true
  for (const ob of blocks) {
    const x = ob.x - a.x,
      z = ob.z - a.z
    if (ob.r) {
      const u = clamp((x * dx + z * dz) / len, 0, 1)
      if ((x - dx * u) ** 2 + (z - dz * u) ** 2 < (ob.r + margin) ** 2) return false
    } else {
      const w = ob.w / 2 + margin,
        d = ob.d / 2 + margin
      if ((dx === 0 && Math.abs(x) >= w) || (dz === 0 && Math.abs(z) >= d)) continue
      const left = dx ? (x - w) / dx : 0,
        right = dx ? (x + w) / dx : 1
      const top = dz ? (z - d) / dz : 0,
        bottom = dz ? (z + d) / dz : 1
      const enter = Math.max(0, Math.min(left, right), Math.min(top, bottom))
      const exit = Math.min(1, Math.max(left, right), Math.max(top, bottom))
      if (enter < exit) return false
    }
  }
  return true
}
let graph
// A visibility graph gives click-to-walk paths the same obstacle limits as
// keyboard travel. Visible corners and tangents are cached after the first walk.
function corners() {
  const points = []
  for (const b of blocks) {
    if (b.r) {
      const n = b.r > 2 ? 16 : 6
      const r = (b.r + margin + 0.12) / Math.cos(Math.PI / n)
      for (let i = 0; i < n; i++)
        points.push({
          x: b.x + r * Math.cos((i * Math.PI * 2) / n),
          z: b.z + r * Math.sin((i * Math.PI * 2) / n),
        })
    } else
      for (const sx of [-1, 1])
        for (const sz of [-1, 1])
          points.push({ x: b.x + sx * (b.w / 2 + 0.79), z: b.z + sz * (b.d / 2 + 0.79) })
  }
  const nodes = points.filter(clear)
  const links = nodes.map(() => [])
  for (let i = 0; i < nodes.length; i++)
    for (let j = 0; j < i; j++) {
      if (distance(nodes[i], nodes[j]) < 35 && sightline(nodes[i], nodes[j])) {
        links[i].push(j)
        links[j].push(i)
      }
    }
  return { nodes, links }
}
export function route(a, b) {
  if (!clear(b)) return []
  if (sightline(a, b)) return [b]
  graph ??= corners()
  const nodes = graph.nodes.concat([a, b]),
    start = nodes.length - 2,
    end = start + 1
  const costs = nodes.map(() => Infinity),
    previous = [],
    queue = new Set([start])
  costs[start] = 0
  while (queue.size) {
    let next = null,
      min = Infinity
    for (const i of queue) {
      const score = costs[i] + distance(nodes[i], b)
      if (score < min) {
        next = i
        min = score
      }
    }
    if (next === end) {
      const steps = []
      for (let i = end; i !== start; i = previous[i]) steps.unshift(nodes[i])
      return steps
    }
    queue.delete(next)
    const neighbors =
      next === start ? graph.nodes.flatMap((n, i) => (sightline(a, n) ? [i] : [])) : graph.links[next]
    const available = sightline(nodes[next], b) ? [...neighbors, end] : neighbors
    for (const i of available) {
      const cost = costs[next] + distance(nodes[next], nodes[i])
      if (cost < costs[i]) {
        costs[i] = cost
        previous[i] = next
        queue.add(i)
      }
    }
  }
  return []
}
export function districtName({ x, z }) {
  if (z < -29) return 'Via Triumphalis'
  if (x <= -39) return 'The Market'
  if (x > 36 && z > 1) return 'Cypress Garden'
  if (z < 4) return x < -15 ? 'Library Steps' : x > 15 ? 'Arena Walk' : 'Senate Steps'
  return 'Roman Forum'
}
