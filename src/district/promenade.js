import * as T from 'three'

// Smooth the bends while keeping the long sides of streets straight. Position
// walkers by arc length, so a corner never changes their walking cadence.
function circuit(points) {
  const path = new T.CurvePath()
  const corners = points.map(([x, z]) => new T.Vector2(x, z))
  function toward(i, step) {
    const a = corners[i],
      b = corners[(i + step + corners.length) % corners.length]
    return a.clone().lerp(b, Math.min(0.35, 2.1 / a.distanceTo(b)))
  }
  for (const [i, corner] of corners.entries()) {
    path.add(new T.QuadraticBezierCurve(toward(i, -1), corner, toward(i, 1)))
    path.add(new T.LineCurve(toward(i, 1), toward((i + 1) % corners.length, -1)))
  }
  return path
}

export function promenade() {
  const lanes = [
    // Front steps, loop around the pavement mosaic and the balcony side.
    [
      [-32, 4],
      [33, 4],
      [33, 9],
      [-32, 9],
    ],
    [
      [-29, 12],
      [-9, 12],
      [-5, 8],
      [7, 8],
      [10, 13],
      [29, 13],
      [29, 21],
      [10, 21],
      [6, 25],
      [-6, 25],
      [-10, 21],
      [-29, 21],
    ],
    [
      [-30, 26.5],
      [31, 26.5],
      [31, 33],
      [-30, 33],
    ],
    [
      [-19, 29.5],
      [17.1, 29.5],
      [17.1, 37.5],
      [11, 37.5],
      [9, 34.8],
      [-19, 34.8],
    ],
    // Market, arch, streets between the temples and the garden.
    [
      [-44, -27],
      [-40, -27],
      [-40, 28],
      [-44, 28],
    ],
    [
      [-39, -30],
      [39, -30],
      [39, -35],
      [9, -35],
      [9, -42],
      [-10, -42],
      [-10, -35],
      [-39, -35],
    ],
    [
      [-12.6, 5],
      [-12.6, -28],
      [12.46, -28],
      [12.46, 5],
    ],
    [
      [38.14, 2],
      [38.14, 34],
      [52.7, 34],
      [52.7, 2],
    ],
  ].map(circuit)
  const people = []
  function walker(lane, start, speed, offset = 0) {
    const path = lanes[lane],
      length = path.getLength()
    const v = new T.Vector2(),
      ahead = new T.Vector2()
    people.push({
      speed: Math.abs(speed),
      at(t) {
        const f = (start + (speed * t) / length) % 1
        path.getPoint((f + 1) % 1, v)
        path.getPoint((f + 2 + (Math.sign(speed) * 0.41) / length) % 1, ahead)
        const yaw = Math.atan2(ahead.x - v.x, ahead.y - v.y)
        return [v.x + offset * Math.cos(yaw), v.y - offset * Math.sin(yaw), yaw]
      },
    })
  }
  for (const [lane, starts] of [
    [0, [0.045, 0.189, 0.247, 0.359, 0.587, 0.76, 0.867]],
    [1, [0.042, 0.223, 0.296, 0.433, 0.563, 0.66, 0.75, 0.9]],
    [2, [0.061, 0.168, 0.356, 0.588, 0.774, 0.864]],
    [3, [0.12, 0.39, 0.62, 0.92]],
    [4, [0.06, 0.28, 0.439, 0.67, 0.93]],
    [5, [0.042, 0.201, 0.363, 0.649, 0.792]],
    [6, [0.107, 0.334, 0.612, 0.827]],
    [7, [0.188, 0.38, 0.566, 0.833]],
  ]) {
    for (const [i, start] of starts.entries()) {
      const dir = (i + lane) % 2 === 0 ? 1 : -1
      const speed = dir * (1.08 + 0.17 * Math.sin(lane * 7 + i * 19) + 0.055 * (lane % 3))
      walker(lane, start, speed, lane === 7 ? 0.25 : 0.44)
      if (i === 1 && lane < 5) walker(lane, start + 0.001, speed, 1.29)
    }
  }
  for (const [x, z, yaw] of [
    [-12, 17, 0.45],
    [14, 23, 0.94],
    [-42.52, 16, 0.42],
    [8, 31.6, 1.91],
  ]) {
    for (const dir of [-1, 1])
      people.push({
        speed: 0,
        at: () => [
          x - dir * 0.62 * Math.sin(yaw),
          z - dir * 0.62 * Math.cos(yaw),
          yaw + (dir === 1 ? 0 : Math.PI) - 0.1,
        ],
      })
  }
  return people
}
