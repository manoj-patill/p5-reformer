import * as T from 'three'

const tau = 2 * Math.PI
const leather = 0x572e20,
  brass = 0xf0b75e,
  linen = 0xffefd0
// Tunic, mantle, complexion and hair. All models face local +Z.
const wardrobe = [
  [0xfff1d7, 0x9e2d29, 0xba815b, 0x35251e],
  [0xe5b663, 0x354e60, 0x9c5634, 0x291815],
  [0xfff8e7, 0x286962, 0xdba17a, 0x4f3222],
  [0x882c40, 0xe7b36f, 0x905236, 0x2b1d16],
  [0xeec89c, 0x713339, 0xd6996c, 0x65523e],
  [0x476170, 0xf4e3ba, 0x7c472f, 0x241915],
  [0xe3c7a3, 0x614064, 0xb77d52, 0x2f251e],
  [0xf7e7d3, 0x39587b, 0xc58960, 0x3a271c],
  [0xd57846, 0xf6cb88, 0xdda27b, 0x703e25],
  [0xedd6bc, 0x315449, 0x834d37, 0x261b19],
  [0xd8e0cf, 0x89312a, 0xc58355, 0x3e2518],
  [0x854530, 0xf3dba1, 0xda9e6d, 0x887259],
]

const hip = 0,
  chest = 1,
  neck = 2,
  mantle = 3
const limbs = [-1, 1].map((side, index) => {
  const leg = 4 + 5 * index
  return { side, leg, knee: leg + 1, foot: leg + 2, arm: leg + 3, elbow: leg + 4 }
})

// Horizontal contours are lofted into a single indexed, skinned mesh.
// Vertex weights blend the folds across the hips, knees, elbow and shoulder.
function tailor(style, fine) {
  const [robe, wrap, skin, hair] = wardrobe[style]
  const long = [1, 2, 3, 6, 7, 9].includes(style)
  const bun = [1, 2, 6, 9].includes(style)
  const broad = bun ? 0.91 : 1
  const positions = [],
    colors = [],
    indices = [],
    bones = [],
    weights = []
  const color = new T.Color()
  function shape(count, rows, shade, joint, sculpt) {
    const n = fine ? count : Math.max(5, Math.floor(count * 0.5))
    const start = positions.length / 3
    for (const [j, [y, rx, rz, x = 0, z = 0, tint = shade]] of rows.entries()) {
      color.setHex(tint)
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n,
          s = Math.sin(a),
          c = Math.cos(a)
        const v = { x: x + rx * s, y, z: z + rz * c, light: 1, joint, second: joint, mix: 0 }
        sculpt?.(v, s, c, a, j)
        positions.push(v.x, v.y, v.z)
        bones.push(v.joint, v.second, 0, 0)
        weights.push(1 - v.mix, v.mix, 0, 0)
        colors.push(color.r * v.light, color.g * v.light, color.b * v.light)
        if (!j) continue
        const k = start + (j - 1) * n + i,
          next = start + (j - 1) * n + ((i + 1) % n)
        indices.push(k, next, k + n, next, next + n, k + n)
      }
    }
  }
  function oval(joint, shade, x, y, z, rx, ry, rz, n = 10) {
    const rows = [-1, -0.71, 0, 0.71, 1].map((k) => {
      const r = Math.sqrt(1 - k * k)
      return [y + k * ry, rx * r, rz * r, x, z]
    })
    shape(n, rows, shade, joint)
  }
  const hem = long ? 0.193 : 0.592
  // Fluted linen tunic, contrasting woven band, and a leather girdle.
  shape(
    40,
    [
      [hem, 0.276, 0.197, 0, 0, wrap],
      [hem + 0.02, 0.277, 0.198, 0, 0, wrap],
      [hem + 0.029, 0.278, 0.197, 0, 0, brass],
      [hem + 0.04, 0.277, 0.197],
      [0.76, 0.219, 0.154],
      [0.902, 0.209, 0.14],
      [1.031, 0.165, 0.119],
      [1.065, 0.18, 0.136],
      [1.117, 0.196, 0.147],
      [1.262, 0.207, 0.148],
      [1.391, 0.239, 0.141],
      [1.442, 0.214, 0.122],
      [1.478, 0.091, 0.09],
      [1.482, 0.05, 0.04],
    ],
    robe,
    chest,
    (v, s, c, a, j) => {
      const pleat = Math.sin(10 * a + 0.95 * v.y + Math.sin(5 * a)) + 0.43 * Math.cos(15 * a - v.y)
      const amp = j < 6 ? 0.012 : 0.006
      v.x = (v.x + s * pleat * amp) * broad
      v.z += c * pleat * amp
      v.y += Math.sin(4 * a + 0.23) * (0.012 + Math.max(0, 1 - v.y) * 0.014)
      v.light = 0.917 + pleat * 0.148
      if (j <= 6) {
        const { leg, knee } = limbs[s > 0 ? 1 : 0]
        v.joint = hip
        v.second = leg
        v.mix = Math.min(1, Math.max(0, (1 - v.y) * 3.1)) * (0.68 + 0.31 * Math.abs(s))
        if (v.y < 0.44) {
          v.joint = leg
          v.second = knee
          v.mix = 0.56
        }
      }
      if (j > 10) v.y -= 0.04 * Math.abs(s)
    },
  )
  shape(
    20,
    [
      [1.018, 0.178 * broad, 0.13],
      [1.027, 0.18 * broad, 0.132],
      [1.069, 0.186 * broad, 0.143],
      [1.075, 0.179 * broad, 0.138],
    ],
    leather,
    chest,
  )
  oval(chest, brass, 0, 1.05, 0.141, 0.036, 0.028, 0.011)
  // Diagonal pleated palla over one shoulder. Dip low under the other arm.
  shape(
    32,
    [
      [1.142, 0.204, 0.155],
      [1.16, 0.211, 0.162, 0, 0, brass],
      [1.171, 0.216, 0.16],
      [1.2, 0.228, 0.173],
      [1.226, 0.218, 0.164],
      [1.244, 0.226, 0.174],
      [1.271, 0.218, 0.165],
      [1.302, 0.213, 0.164],
      [1.31, 0.209, 0.152],
    ],
    wrap,
    chest,
    (v, s, c, a, j) => {
      v.y += s * 0.163 - 0.054 * c * c + 0.009 * Math.sin(a * 4)
      v.x *= broad * (1 - 0.065 * s)
      v.light = j % 2 ? 0.95 : 0.73
    },
  )
  oval(chest, brass, 0.161 * broad, 1.379, 0.119, 0.029, 0.031, 0.015)
  // Trailing mantle behind the shoulder, with a scalloped free edge.
  const tail = long ? 0.34 : style % 3 === 0 ? 0.58 : 0.86
  shape(
    32,
    [
      [tail, 0.21, 0.035, 0.051, -0.275],
      [tail + 0.02, 0.21, 0.036, 0.05, -0.27, brass],
      [tail + 0.034, 0.21, 0.037, 0.05, -0.27],
      [0.99, 0.192, 0.045, 0.042, -0.17],
      [1.25, 0.175, 0.053, 0.056, -0.142],
      [1.419, 0.094, 0.074, 0.136, -0.091],
      [1.455, 0.054, 0.057, 0.142, -0.071],
    ],
    wrap,
    mantle,
    (v, s, c, a, j) => {
      v.z += 0.023 * Math.sin(s * 12 + v.y)
      v.light = 0.84 + 0.19 * Math.sin(s * 12 + v.y)
      if (j < 3) v.y += s * 0.059 + 0.026 * Math.sin(3 * a)
    },
  )
  shape(
    12,
    [
      [1.425, 0.092, 0.087],
      [1.549, 0.068, 0.074, 0, 0.01],
      [1.584, 0.078, 0.082],
    ],
    skin,
    neck,
  )
  // Jaw, temples and brow, with cheekbones, ears and an inset hairline.
  shape(
    20,
    [
      [1.517, 0.035, 0.048, 0, 0.061],
      [1.539, 0.077, 0.087, 0, 0.033],
      [1.593, 0.092, 0.106, 0, 0.012],
      [1.637, 0.099, 0.105, 0, 0.009],
      [1.7, 0.095, 0.102],
      [1.757, 0.065, 0.083],
      [1.77, 0.01, 0.015],
    ],
    skin,
    neck,
  )
  shape(
    22,
    [
      [1.55, 0.094, 0.102, 0, -0.018],
      [1.596, 0.109, 0.12, 0, -0.009],
      [1.659, 0.112, 0.126, 0, -0.004],
      [1.723, 0.1, 0.116],
      [1.773, 0.071, 0.094],
      [1.792, 0, 0],
    ],
    hair,
    neck,
    (v, s, c, a, j) => {
      if (j < 3) v.y += (0.17 - j * 0.046) * Math.max(0, c) + 0.01 * Math.sin(5 * a) + 0.026 * Math.abs(s)
      v.light = 1 + 0.18 * Math.sin(a * 7)
    },
  )
  if (bun) {
    oval(neck, hair, 0, 1.706, -0.117, 0.083, 0.074, 0.082)
    shape(
      18,
      [
        [1.71, 0.115, 0.131],
        [1.722, 0.114, 0.129],
      ],
      brass,
      neck,
    )
  }
  if ([0, 4, 5, 11].includes(style))
    shape(
      16,
      [
        [1.478, 0.032, 0.026, 0, 0.088],
        [1.519, 0.084, 0.066, 0, 0.064],
        [1.571, 0.094, 0.076, 0, 0.052],
      ],
      hair,
      neck,
    )
  if (fine) {
    for (let j = 0; j < 12; j++) {
      const a = (tau * j) / 12
      oval(
        neck,
        hair,
        0.084 * Math.sin(a),
        1.71 + 0.023 * Math.sin(j * 4.74),
        0.093 * Math.cos(a),
        0.034,
        0.045,
        0.034,
      )
    }
    shape(
      8,
      [
        [1.587, 0.018, 0.016, 0, 0.123],
        [1.602, 0.021, 0.021, 0, 0.125],
        [1.647, 0.011, 0.012, 0, 0.105],
      ],
      skin,
      neck,
    )
    oval(neck, 0x854637, 0, 1.567, 0.124, 0.029, 0.004, 0.005)
    for (const side of [-1, 1]) {
      oval(neck, skin, side * 0.097, 1.602, 0, 0.016, 0.031, 0.016)
      oval(neck, 0x38241b, side * 0.042, 1.622, 0.111, 0.014, 0.005, 0.003)
      oval(neck, hair, side * 0.041, 1.639, 0.112, 0.023, 0.005, 0.004)
      for (let k = 0; k < 4; k++)
        oval(
          neck,
          hair,
          side * (0.014 + 0.024 * k),
          1.716 - 0.008 * k,
          0.108 - 0.004 * k * k,
          0.036,
          0.035,
          0.031,
        )
    }
  }
  for (const { side, leg, knee, foot, arm, elbow } of limbs) {
    const x = 0.099 * side
    shape(
      12,
      [
        [0.08, 0.042, 0.044, x],
        [0.176, 0.044, 0.044, x],
        [0.314, 0.069, 0.074, x, -0.014],
        [0.421, 0.062, 0.068, x],
        [0.487, 0.067, 0.076, x],
        [0.591, 0.082, 0.088, x],
        [0.72, 0.096, 0.098, x],
        [0.862, 0.082, 0.09, x],
      ],
      skin,
      knee,
      (v) => {
        v.second = leg
        v.mix = T.MathUtils.smoothstep(v.y, 0.402, 0.56)
      },
    )
    shape(
      12,
      [
        [0.014, 0.057, 0.136, x, 0.05],
        [0.033, 0.059, 0.135, x, 0.05, leather],
        [0.045, 0.057, 0.133, x, 0.05, skin],
        [0.064, 0.052, 0.119, x, 0.04, skin],
        [0.107, 0.041, 0.053, x, 0, skin],
      ],
      leather,
      foot,
    )
    if (fine) {
      for (const y of [0.145, 0.191, 0.239])
        shape(
          12,
          [
            [y, 0.059, 0.061, x, -0.006],
            [y + 0.016, 0.06, 0.064, x, -0.006],
          ],
          leather,
          knee,
        )
      oval(foot, leather, x, 0.061, 0.09, 0.058, 0.023, 0.032)
    }
    const shoulder = 0.224 * side * broad,
      hand = 0.269 * side * broad
    shape(
      12,
      [
        [0.733, 0.028, 0.032, hand, 0.017],
        [0.774, 0.039, 0.055, hand, 0.012],
        [0.836, 0.035, 0.042, hand],
        [0.889, 0.037, 0.041, hand],
        [1.016, 0.052, 0.057, hand],
        [1.105, 0.054, 0.056, hand],
        [1.263, 0.064, 0.067, shoulder],
        [1.369, 0.068, 0.066, shoulder],
      ],
      skin,
      elbow,
      (v) => {
        v.second = arm
        v.mix = T.MathUtils.smoothstep(v.y, 1.02, 1.2)
      },
    )
    oval(elbow, skin, hand - side * 0.018, 0.801, 0.041, 0.023, 0.042, 0.023)
    if (fine)
      shape(
        10,
        [
          [0.845, 0.041, 0.048, hand],
          [0.866, 0.042, 0.048, hand],
        ],
        brass,
        elbow,
      )
    shape(
      18,
      [
        [1.202, 0.089, 0.107, hand, 0, wrap],
        [1.217, 0.091, 0.106, hand, 0, brass],
        [1.225, 0.09, 0.104, hand],
        [1.33, 0.085, 0.101, shoulder],
        [1.401, 0.072, 0.084, shoulder],
        [1.437, 0.023, 0.051, shoulder - side * 0.027],
      ],
      side === 1 ? wrap : robe,
      arm,
      (v, s, c, a) => {
        v.y += 0.014 * Math.sin(4 * a) - 0.021 * side * s
        v.light = 0.88 + 0.18 * Math.sin(6 * a)
      },
    )
    if (side === 1 && style % 4 === 1) {
      // Rolled manuscript carried by a few of the walkers.
      shape(
        12,
        [
          [0.546, 0.032, 0.032, hand, 0.056],
          [0.562, 0.033, 0.033, hand, 0.056],
          [0.667, 0.033, 0.033, hand, 0.056, wrap],
          [0.687, 0.033, 0.033, hand, 0.056, wrap],
          [0.692, 0.033, 0.033, hand, 0.056],
          [0.839, 0.033, 0.033, hand, 0.056],
          [0.84, 0, 0, hand, 0.056],
        ],
        linen,
        elbow,
      )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(bones, 4))
  geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

export function citizens(scene) {
  const patterns = new Map()
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  function uniform(style, fine) {
    const key = style * 2 + Number(fine)
    if (!patterns.has(key)) patterns.set(key, tailor(style, fine))
    return patterns.get(key)
  }
  function actor(id) {
    const style = id % wardrobe.length
    const mesh = new T.SkinnedMesh(uniform(style, false), material)
    const b = Array.from({ length: 14 }, () => new T.Bone())
    function attach(joint, parent, x, y, z = 0) {
      b[joint].position.set(x, y, z)
      parent.add(b[joint])
    }
    attach(hip, mesh, 0, 0.904)
    attach(chest, b[hip], 0, 0.104)
    attach(neck, b[chest], 0, 0.466)
    attach(mantle, b[chest], 0, 0.4, -0.094)
    for (const { side, leg, knee, foot, arm, elbow } of limbs) {
      attach(leg, b[hip], side * 0.099, 0)
      attach(knee, b[leg], 0, -0.412)
      attach(foot, b[knee], 0, -0.412)
      attach(arm, b[chest], side * 0.216, 0.365)
      attach(elbow, b[arm], side * 0.053, -0.285)
    }
    mesh.bind(new T.Skeleton(b))
    // A conservative fixed bound avoids skinning every vertex for culling.
    mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0.91, 0), 1.16)
    scene.add(mesh)
    return (x, y, z, yaw, size, cycle, time, stride, fine, visible) => {
      mesh.visible = visible
      if (!visible) return
      mesh.geometry = uniform(style, fine)
      // Bring the sandal soles to the paving after the ankle and heel rotations.
      mesh.position.set(x, y - 0.022 * size, z)
      mesh.rotation.y = yaw
      mesh.scale.setScalar(size)
      const phase = cycle * tau,
        beat = Math.sin(phase),
        reach = Math.cos(phase)
      const idle = stride === 0
      const tempo = time * (0.77 + 0.042 * (id % 7)) + id
      const breathe = Math.sin(tempo * 2.3)
      const bob = idle ? 0.003 * breathe : -0.014 - 0.026 * Math.cos(phase * 2)
      b[hip].position.set(0.021 * beat, 0.904 + bob, 0)
      b[hip].rotation.set(0.026, -0.097 * reach, 0.039 * beat)
      b[chest].rotation.set(
        0.018 + 0.015 * breathe,
        reach * 0.204 - 0.06 * Math.sin(tempo),
        -0.063 * beat,
      )
      b[neck].rotation.set(
        -0.048 + 0.042 * breathe,
        0.24 * Math.sin(tempo * 0.63) - reach * 0.092,
        0.026 * beat,
      )
      b[mantle].rotation.x = 0.042 + 0.039 * Math.sin(tempo * 2) + 0.037 * beat
      for (const { side, leg, knee, foot, arm, elbow } of limbs) {
        const f = (cycle + (side === 1 ? 0 : 0.5)) % 1
        // In stance the ankle moves backwards at walking speed. In swing
        // the toe lifts, clears the ground and settles onto the next heel.
        const swing = Math.max(0, 2 * f - 1)
        const lift = Math.sin(Math.PI * swing)
        const dz = idle
          ? side * 0.082
          : stride * (f < 0.5 ? 0.5 - 2 * f : T.MathUtils.smootherstep(swing, 0, 1) - 0.5)
        const dy = 0.809 + bob - lift * (0.107 + 0.036 * Math.cos(Math.PI * swing))
        const bend = Math.acos(Math.min(1, Math.hypot(dy, dz) / 0.824))
        const angle = -Math.atan2(dz, dy) - bend
        b[leg].rotation.set(angle, 0.06 * side, -beat * 0.025)
        b[knee].rotation.x = 2 * bend
        b[foot].rotation.x = -(angle + 2 * bend) + lift * 0.39 - 0.088 * Math.max(0, reach * side)
        const carry = side === 1 && style % 4 === 1
        const swingArm = side * reach * (idle ? 0.041 : 0.327)
        const talk = idle && side === 1 ? 0.74 + 0.45 * Math.sin(tempo * 2.86) : 0
        b[arm].rotation.set(
          0.102 + (carry ? 0.07 : swingArm) - talk * 0.22,
          -side * 0.11,
          side * (0.05 + 0.037 * Math.sin(tempo) + 0.1 * talk),
        )
        b[elbow].rotation.set(
          carry ? -1.38 : -0.274 - 0.11 * side * beat - talk,
          -side * (carry ? 0.46 : 0.16),
          -0.055 * side,
        )
      }
    }
  }
  return {
    actor,
    dispose() {
      patterns.forEach((g) => g.dispose())
      material.dispose()
    },
  }
}
