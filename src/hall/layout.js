// All views, including the HTML placards, use the same world units and camera.
export const TAU = 2 * Math.PI
export const EYE = 3.23
export const BAY = 5
export const HEIGHT = 8.55
export const FRAME = { w: 3.44, h: 4.61, y: 3.68, inset: 0.22 }
export const halls = {
  'un-reform': { name: 'The Senate', count: 14, wall: 0, ink: '#792036', accent: '#efc67e' },
  opinions: { name: 'The Library', count: 14, wall: 1, ink: '#683325', accent: '#ffcf87' },
  youth: { name: 'The Arena', count: 14, wall: 2, ink: '#165157', accent: '#ffdfa1' },
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const capacityFor = (page) => halls[page].count - 3
// A clockwise plan in world coordinates. Each picture is mounted parallel
// to its actual wall segment, irrespective of the shape of the room.
function floorPlan(page, style) {
  if (page === 'opinions') {
    const half = [
      [-2.7, -12],
      [2.7, -12],
      [6.75, -8],
      [6.75, -4],
      [6.75, 0],
      [6.75, 4],
      [6.75, 8],
    ]
    return half.concat(half.map(([x, z]) => [-x, -z]))
  }
  const step = TAU / style.count
  const r = BAY / 2 / Math.sin(step / 2)
  const [w, d] = page === 'youth' ? [12.8, 10.25] : [r, r]
  return Array.from({ length: style.count }, (_, i) => [
    w * Math.sin(step * (i - 0.5)),
    -d * Math.cos(step * (i - 0.5)),
  ])
}
export function layoutFor(page, stories, wing) {
  const style = halls[page]
  const step = TAU / style.count
  const vertices = floorPlan(page, style)
  const radius = -vertices[0][1]
  const capacity = capacityFor(page)
  const wings = Math.max(1, Math.ceil(stories.length / capacity))
  const bays = Array.from({ length: style.count }, (_, i) => {
    const slot = i > style.count / 2 ? i - style.count : i
    const [ax, az] = vertices[i],
      [bx, bz] = vertices[(i + 1) % style.count]
    const angle = Math.atan2(bz - az, bx - ax)
    const x = (ax + bx) / 2,
      z = (az + bz) / 2,
      width = Math.hypot(bx - ax, bz - az)
    // The latest story always faces the entrance, with the next pair either side.
    const rank = Math.abs(slot) * 2 - (slot > 0 ? 1 : 0)
    const index = rank + capacity * wing
    const story = rank < capacity ? stories[index] : null
    const exit = slot === style.count / 2
    const direction = Math.abs(slot) === style.count / 2 - 1 && wings > 1 ? Math.sign(slot) : 0
    const fromDoor = style.count / 2 - Math.abs(slot)
    const windowBay = !story && !exit && !direction && fromDoor % 2 === 1
    const view = (fromDoor % 4 === 1) === slot > 0 ? 'view-0' : 'view-2'
    const art = exit || direction ? 'view-1' : windowBay ? view : 'wall-' + style.wall
    return { i, slot, angle, x, z, width, ax, az, index, story, exit, direction, art }
  })
  return { ...style, step, radius, bays, wings, wing, capacity }
}
export function imagesFor(page) {
  return [
    'wall-' + halls[page].wall,
    'view-0',
    'view-1',
    'view-2',
    'stone-0',
    'stone-1',
    'stone-2',
    'stone-3',
    ...(page === 'opinions'
      ? ['face-3']
      : page === 'youth'
        ? ['face-0', 'face-1', 'sky']
        : ['travertine']),
  ]
}
// Share decoding between the flight through the doors and the room itself.
let prepared
export function loadStone(page) {
  if (prepared?.page !== page) {
    const entries = imagesFor(page).map(async (id) => {
      const pic = new Image()
      pic.src =
        (id === 'sky' || id === 'travertine' || id.startsWith('face-') ? '/district/' : '/hall/') +
        id +
        '.webp'
      await pic.decode()
      return [id, pic]
    })
    prepared = { page, images: Promise.all(entries) }
  }
  return prepared.images.then(Object.fromEntries)
}
