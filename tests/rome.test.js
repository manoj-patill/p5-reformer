import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene, Vector3 } from 'three'
import { citizens } from '../src/citizens.js'
import { clear, distance, route, spawn, sights, venues, stride, limits } from '../src/district/plan.js'
import { promenade } from '../src/district/promenade.js'
import { layoutFor } from '../src/hall/layout.js'

test('the senate is circular, the arena is an oval, and the library has straight side aisles', () => {
  const rooms = ['un-reform', 'youth', 'opinions'].map((page) => layoutFor(page, [], 0).bays)
  const [senate, arena, library] = rooms
  const radii = (bays) => new Set(bays.map((b) => Math.hypot(b.ax, b.az).toFixed(2)))
  assert.equal(radii(senate).size, 1)
  assert.ok(radii(arena).size > 2)
  assert.equal(library.filter((b) => b.angle === Math.PI / 2).length, 4)
  for (const walls of rooms)
    for (const wall of walls) {
      assert.ok(wall.width > 3.44)
      assert.ok(wall.x * Math.sin(wall.angle) - wall.z * Math.cos(wall.angle) > 0)
    }
})

test('all entrances and both sides of every landmark are connected on foot', () => {
  const stops = [spawn, ...sights]
  for (const v of venues) {
    assert.equal(clear(v), false)
    const dx = (v.r || v.w / 2) + 2
    const dz = (v.r || v.d / 2) + 2
    stops.push(
      { x: v.x, z: v.door + 4.8 },
      { x: v.x - dx, z: v.z },
      { x: v.x + dx, z: v.z },
      { x: v.x, z: v.z - dz },
    )
  }
  for (const a of stops) {
    assert.ok(clear(a))
    for (const b of stops) {
      const path = route(a, b)
      assert.deepEqual(path.at(-1), b)
      let from = a
      for (const to of path) {
        const steps = Math.max(1, Math.ceil(distance(from, to) / 0.22))
        for (let k = 1; k < steps; k++) {
          assert.ok(
            clear({
              x: from.x + ((to.x - from.x) * k) / steps,
              z: from.z + ((to.z - from.z) * k) / steps,
            }),
          )
        }
        from = to
      }
    }
  }
})

test('movement is bounded by the pool and buildings, and can slide along walls', () => {
  const p = { x: 0, z: 25 }
  stride(p, 0, -43)
  assert.ok(p.z > 21 && clear(p))
  const e = { x: 5, z: 2 }
  stride(e, 0, -27)
  assert.ok(e.z > -4)
  stride(e, 5, -2)
  assert.ok(e.x > 9 && clear(e))
  stride(e, 0, 100)
  assert.ok(e.z <= limits.south)
  assert.deepEqual(route(spawn, venues[1]), [])
})

test('pedestrians clear the fountain, planters and buildings along their circuits', () => {
  const residents = promenade()
  assert.ok(residents.filter((p) => p.speed > 0).length >= 40)
  for (const { at, speed } of residents) {
    for (let t = 0; t < 260; t += speed ? 0.25 : 260) {
      const [x, z, yaw] = at(t)
      assert.ok(Number.isFinite(yaw))
      assert.ok(clear({ x, z }), 'Obstructed at ' + [x, z])
      const [u, v] = at(t + 0.1)
      assert.ok(Math.hypot(u - x, v - z) < 0.3, 'Abrupt jump on the circuit')
    }
  }
})

test('the supporting foot stays on the paving throughout the walking cycle', () => {
  const scene = new Scene()
  const models = citizens(scene)
  const walker = models.actor(0)
  const mesh = scene.children[0]
  const point = new Vector3()
  for (let i = 0; i < 32; i++) {
    walker(0, 0, 0, 0, 1, i / 32, i / 32, 0.65, true, true)
    scene.updateMatrixWorld()
    let floor = Infinity
    for (let j = 0; j < mesh.geometry.attributes.position.count; j++) {
      mesh.getVertexPosition(j, point).applyMatrix4(mesh.matrixWorld)
      floor = Math.min(floor, point.y)
    }
    assert.ok(Math.abs(floor) < 0.015, 'Foot clearance ' + floor)
  }
  mesh.skeleton.dispose()
  models.dispose()
})
