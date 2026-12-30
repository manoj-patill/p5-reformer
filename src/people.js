import * as T from 'three'

// A single batch of animated clothing, limbs and faces for the plaza.
export function crowd(scene, software, street = false) {
  const geometry = new T.SphereGeometry(1, software ? 5 : 9, software ? 4 : 8)
  const crowd = new T.InstancedMesh(geometry, new T.MeshLambertMaterial(), 600)
  crowd.frustumCulled = false
  const shadow = new T.InstancedMesh(
    geometry,
    new T.MeshBasicMaterial({ color: 0x331b24, transparent: true, opacity: 0.34, depthWrite: false }),
    20,
  )
  shadow.frustumCulled = false
  if (street) {
    for (const obj of [crowd, shadow]) {
      obj.scale.setScalar(0.084)
      obj.position.y = 144 * 0.084
    }
  }
  scene.add(crowd, shadow)
  const root = new T.Object3D(),
    piece = new T.Object3D(),
    transform = new T.Matrix4()
  let n, shade
  function part(color, x, y, z, rx, ry, rz, angle = 0, roll = 0) {
    piece.position.set(x, y, z)
    piece.rotation.set(angle, 0, roll)
    piece.scale.set(rx, ry, rz)
    piece.updateMatrix()
    transform.multiplyMatrices(root.matrix, piece.matrix)
    crowd.setMatrixAt(n, transform)
    crowd.setColorAt(n++, new T.Color(color))
  }
  const robes = [0xffedd3, 0x862d28, 0xe9be83, 0xfff7e7, 0x404c59, 0xb16a38]
  const cloaks = [0x8a241b, 0xf4d4a9, 0x405668, 0xb77b3a, 0x742924, 0xffebc9]
  const tones = [0xd19362, 0x996040, 0xc68b68, 0xe6ac78]
  function walk(x, z, dir, phase, id, scale) {
    const skin = tones[id % 4],
      hair = id % 5 === 2 ? 0x735039 : 0x3f291e
    const robe = robes[id % 6],
      cloak = cloaks[id % 6]
    const tall = id % 3 !== 0,
      stride = Math.sin(phase)
    root.position.set(x, -144, z)
    root.scale.setScalar(scale)
    root.rotation.y = dir
    root.updateMatrix()
    const rise = 0.3 * Math.cos(phase * 2)
    // Shift the hem and feet by the stride phase. The outer cloak folds across the chest.
    part(robe, 0, 12 + rise, 0, 3.13, 5, 1.92)
    part(robe, 0, 15.5 + rise, 0, 3.36, 1.7, 1.82)
    part(skin, 0, 17.2 + rise, 0, 1.18, 1.6, 1)
    part(skin, 0, 19.35 + rise, 0.12, 1.64, 2.14, 1.72)
    part(skin, 0, 19.1 + rise, 1.67, 0.39, 0.52, 0.51)
    part(hair, 0, 20.39 + rise, -0.17, 1.83, 1.49, 1.91)
    part(hair, 0, 19.43 + rise, -1.05, 1.51, 1.43, 1.1)
    if (id % 3 === 1) part(hair, 0, 20.1 + rise, -1.92, 1.25, 1.05, 1.05)
    part(cloak, -0.2, 14.1 + rise, 0.52, 1.77, 4.46, 1.83, 0.1, -0.73)
    part(0xd69d4f, 1.98, 16.46 + rise, 1.42, 0.58, 0.55, 0.36)
    part(cloak, 1.18, 10.8 + rise, -1.21, 2.66, 6.4, 1.75, 0.18, -0.09)
    for (const side of [-1, 1]) {
      const a = stride * side
      const lift = Math.max(0, -Math.cos(phase) * side)
      part(skin, side * 1.12, 3.24 + lift, 1.95 * a - 0.3, 1, 3.2, 0.85, -a * 0.34 + lift * 0.36)
      part(0x482b21, side * 1.12, 0.54 + lift, 2.86 * a + 0.21, 0.93, 0.57, 1.64, 0.08 * lift)
      part(robe, side * 1.18, 8.07 + rise, 1.1 * a, 1.74, 4.21, 2.02, -a * 0.31)
      part(skin, side * 3.14, 12.66 + rise, -0.86 * a, 0.84, 2.9, 0.86, a * 0.33)
      part(side === 1 ? cloak : robe, side * 3.06, 14.8 + rise, -0.38 * a, 1.31, 2.02, 1.53, a * 0.3)
      part(skin, side * 3, 9.03 + rise, -1.86 * a + 0.46, 0.67, 2.03, 0.69, a * 0.25 - 0.25)
      part(skin, side * 3, 7.35 + rise, -2.1 * a + 0.94, 0.59, 0.83, 0.59)
      for (let k = 0; k < 3; k++) {
        part(
          robe,
          (k - 1) * 2,
          7.8 + rise,
          side * 1.54,
          1.45,
          tall ? 6.51 : 4.01,
          1.37,
          0.045 * stride * (k - 1),
          0.059 * (k - 1),
        )
      }
    }
    piece.rotation.set(0, -0.26, 0)
    piece.position.set(x + 11 * scale, -143.75, z + 3 * scale)
    piece.scale.set(15 * scale, 0.13, 2.86 * scale)
    piece.updateMatrix()
    shadow.setMatrixAt(shade++, piece.matrix)
  }
  // Real world routes across the paving, staggered in depth and time.
  const lanes = [
    [-790, 1, 0.29, 12, 0, 1],
    [-800, 1, 0.274, 12, 1, 0.94],
    [-931, -1, 0.225, 13, 2, 0.94],
    [-745, -1, 0.235, 11, 3, 1.03],
    [-752, -1, 0.212, 11, 4, 0.97],
    [-900, 1, 0.8, 14, 5, 1.02],
    [-551, 1, 0.142, 13, 6, 1.03],
    [-567, 1, 0.12, 13, 7, 0.95],
    [-492, -1, 0.19, 12, 8, 1.02],
    [-837, -1, 0.442, 10, 9, 1],
    [-974, 1, 0.41, 10.5, 10, 0.95],
    [-949, 1, 0.42, 10.5, 11, 1.02],
    [-683, 1, 0.68, 11, 12, 0.95],
    [-950, 1, 0.1, 13, 13, 1],
  ]
  return (time) => {
    n = 0
    shade = 0
    if (street) {
      for (const [i, [z, dir, start, speed, id, scale]] of lanes.entries()) {
        const x = dir * (((start * 1040 + time * speed) % 1040) - 520)
        const lane = [6, 7, 24, 9, 8, 25, 33, 34, 5.5, -29, -30, 28, 29, 23][i]
        walk(x, lane / 0.084, dir * 1.57, time * speed * 0.41 + id * 1.89, id, scale)
      }
    } else
      for (const [z, dir, start, speed, id, scale] of lanes) {
        const span = -z * 1.7
        const x = dir * (((start * span + time * speed) % span) - span / 2)
        walk(x, z, dir * 1.57 + 0.12 * Math.sin(id), time * speed * 0.411 + id * 1.89, id, scale)
      }
    crowd.count = n
    shadow.count = shade
    crowd.instanceMatrix.needsUpdate = true
    crowd.instanceColor.needsUpdate = true
    shadow.instanceMatrix.needsUpdate = true
  }
}

export function flock(scene) {
  // Pairs of articulated tapered wings, seen from the balcony.
  const birds = []
  const mat = new T.MeshBasicMaterial({ color: 0x392e2a, side: T.DoubleSide })
  const geometry = new T.BufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, 0, 0, 3, 1, -1, 4, 1, 1, 0, 0, 0, 4, 1, 1, 0, 0, 1.2, 3, 1, -1, 9, 0.4, 2, 4, 1, 1],
      3,
    ),
  )
  for (let i = 0; i < 10; i++) {
    const bird = new T.Group()
    const left = new T.Mesh(geometry, mat),
      right = left.clone()
    left.scale.x = -1
    bird.add(left, right)
    bird.scale.setScalar(0.48 + 0.25 * Math.sin(i * 13) ** 2)
    scene.add(bird)
    birds.push({ bird, left, right })
  }
  return (t) => {
    birds.forEach(({ bird, left, right }, i) => {
      const side = i < 6 ? 1 : -1,
        time = t + 28
      const x = side * (((time * 29 + 535 + i * 43) % 2200) - 1100)
      bird.position.set(
        x,
        377 - 29 * Math.cos(time * 0.16 + i * 0.18) - i * 7 + Math.sin(i * 4) * 19,
        -1040 - Math.sin(i) * 101,
      )
      bird.rotation.y = side * 0.64
      bird.rotation.z = 0.19 * Math.cos(t + i * 0.5)
      const flap =
        0.15 + 0.67 * Math.cos(time * 6 + i * 2.6) * Math.max(0.06, Math.sin(i * 1.5 + t * 0.72))
      left.rotation.z = -flap
      right.rotation.z = flap
    })
  }
}
