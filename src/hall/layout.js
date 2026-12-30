// All views, including the HTML placards, use the same world units and camera.
export const TAU = 2 * Math.PI
export const EYE = 3.23
export const BAY = 5
export const HEIGHT = 8.55
export const FRAME = { w: 3.44, h: 4.61, y: 3.68, inset: 0.22 }
export const halls = {
  'un-reform': { name: 'The Senate', count: 14, wall: 0, ink: '#792036', accent: '#efc67e' },
  opinions: { name: 'The Library', count: 12, wall: 1, ink: '#683325', accent: '#ffcf87' },
  youth: { name: 'The Arena', count: 10, wall: 2, ink: '#165157', accent: '#ffdfa1' },
}
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const capacityFor = (page) => halls[page].count - 3
export function layoutFor(page, stories, wing) {
  const style = halls[page]
  const step = TAU / style.count
  const radius = BAY / 2 / Math.tan(step / 2)
  const capacity = capacityFor(page)
  const wings = Math.max(1, Math.ceil(stories.length / capacity))
  const bays = Array.from({ length: style.count }, (_, i) => {
    const slot = i > style.count / 2 ? i - style.count : i
    const angle = slot * step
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
    return { i, slot, angle, index, story, exit, direction, art }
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
  ]
}
// Share decoding between the flight through the doors and the room itself.
let prepared
export function loadStone(page) {
  if (prepared?.page !== page) {
    const entries = imagesFor(page).map(async (id) => {
      const pic = new Image()
      pic.src = '/hall/' + id + '.webp'
      await pic.decode()
      return [id, pic]
    })
    prepared = { page, images: Promise.all(entries) }
  }
  return prepared.images.then(Object.fromEntries)
}
