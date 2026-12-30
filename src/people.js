import * as T from 'three'
import { citizens } from './citizens'
import { promenade } from './district/promenade'

function balcony() {
  const people = []
  for (const [i, [depth, starts]] of [
    [1025, [0.041, 0.172, 0.193, 0.398, 0.566, 0.787, 0.859]],
    [923, [0.096, 0.23, 0.528, 0.542, 0.76, 0.943]],
    [806, [0.193, 0.273, 0.297, 0.567, 0.779, 0.883]],
    [754, [0.058, 0.369, 0.669, 0.953]],
    [510, [0.098, 0.118, 0.24, 0.721, 0.864]],
  ].entries()) {
    for (const [j, start] of starts.entries()) {
      const dir = i % 2 === 0 ? 1 : -1
      const span = depth * 1.73,
        speed = 1.05 + 0.08 * Math.cos(i)
      people.push({
        speed,
        at: (t) => [
          dir * (((start + (t * speed * 12) / span) % 1) - 0.5) * span,
          -depth + Math.sin(j * 23) * 6,
          (dir * Math.PI) / 2 + 0.06 * Math.sin(j * 5),
        ],
      })
    }
  }
  return people
}

export function crowd(scene, software, street = false) {
  const models = citizens(scene)
  const people = street ? promenade() : balcony()
  const ground = street ? 0 : -144,
    unit = street ? 1 : 12
  const actors = people.map((p, i) => {
    const scale = 0.934 + 0.095 * Math.sin(i * 1.409 + 0.74) ** 2
    const step = 0.61 + 0.068 * Math.cos(i * 4.31)
    const cadence = p.speed / (2 * scale * step)
    return { ...p, pose: models.actor(i), scale, step, cadence }
  })
  const shadow = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec2 p;
      void main(){
        p=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      void main(){
        float d=length(p);
        gl_FragColor=vec4(.21,.12,.15,.47*(1.-smoothstep(.36,1.,d)));
      }`,
    }),
    actors.length * 2,
  )
  shadow.frustumCulled = false
  shadow.renderOrder = 2
  scene.add(shadow)
  const shade = new T.Object3D()
  function update(time, camera) {
    let n = 0
    actors.forEach(({ at, pose, scale, step, cadence }, i) => {
      const [x, z, yaw] = at(time)
      const d = street ? Math.hypot(x - camera.position.x, z - camera.position.z) : 100
      const size = unit * scale
      const cycle = cadence ? (time * cadence + i * 0.433) % 1 : 0.25
      const visible = d > 0.67
      pose(x, ground, z, yaw, size, cycle, time, cadence ? step : 0, d < (software ? 10 : 16), visible)
      if (!visible) return
      shade.rotation.y = 0.54
      shade.scale.set(2.55 * size, 1, 0.56 * size)
      shade.position.set(x + 0.79 * size, ground + 0.016 * unit, z - 0.48 * size)
      shade.updateMatrix()
      shadow.setMatrixAt(n++, shade.matrix)
      shade.position.set(x, ground + 0.017 * unit, z)
      shade.scale.set(0.74 * size, 1, 0.67 * size)
      shade.updateMatrix()
      shadow.setMatrixAt(n++, shade.matrix)
    })
    shadow.count = n
    shadow.instanceMatrix.needsUpdate = true
  }
  update.dispose = models.dispose
  return update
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
