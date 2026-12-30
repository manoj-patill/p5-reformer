import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { crowd, flock } from './people.js'

// Coordinates from the balcony survey. All surfaces are textured from the same
// viewpoint so the image stays continuous where the paving meets the buildings.
const W = 1672,
  H = 941,
  F = 1100
const position = (x, y, d) => new T.Vector3(((x - W / 2) * d) / F, ((H / 2 - y) * d) / F, -d)
const gateways = [
  [837, 487, 49, 128, 1100],
  [310, 496, 54, 115, 1100],
  [1406, 548, 53, 91, 1069],
  [1287, 558, 37, 73, 1069],
  [1483, 547, 51, 93, 1069],
  [1343, 552, 44, 82, 1069],
]
const clamp = (x) => Math.min(1, Math.max(0, x))
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

export function buildForum(canvas, plate, reduced) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!gl) throw new Error('No WebGL')
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug && /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: false })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera((2 * Math.atan(H / 2 / F) * 180) / Math.PI, W / H, 1, 3000)
  const sun = new T.DirectionalLight(0xffe4bb, 3.2)
  sun.position.set(-1.5, 1, 0.46)
  scene.add(sun, new T.HemisphereLight(0xfff5eb, 0xf4b192, 1.7))
  const texture = new T.Texture(plate)
  texture.colorSpace = T.SRGBColorSpace
  texture.needsUpdate = true
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { plate: { value: texture }, t: { value: 0 } },
    vertexShader: `
      varying vec3 point;
      void main(){
        point=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 point;
      uniform sampler2D plate;
      uniform float t;
      vec2 plateUV(vec2 p){return vec2(p.x/1672.,1.-p.y/941.);}
      void main(){
        vec2 p=vec2(836.,470.5)+vec2(point.x,-point.y)*1100./-point.z;
        float d=-point.z;
        // Extend paving under the fountain, the lamp and the desk.
        if(t>0. && d>240. && d<1120.){
          if(p.y>816.)p.y=816.-mod(p.y-816.,57.);
          if(p.y>768. && p.x<530.)p.y=1536.-p.y;
          if(p.y>701. && p.x>1347.)p.x=2694.-p.x;
          if(p.y>648. && p.x<228.)p.x=456.-p.x;
          if(p.x>610.&&p.x<1065.&&p.y>613.&&p.y<738.)
            p.x=1082.+abs(p.x-836.);
          if(p.x>776.&&p.x<900.&&p.y>555.&&p.y<=613.)
            p.x=930.+abs(p.x-836.)*.5;
        }
        vec2 base=vec2(836.,470.5)+vec2(point.x,-point.y)*1100./-point.z;
        vec3 col=mix(texture2D(plate,plateUV(base)).rgb,texture2D(plate,plateUV(p)).rgb,t);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  })
  function mesh(vertices, indices, mat = material) {
    const geo = new T.BufferGeometry().setFromPoints(vertices)
    geo.setIndex(indices)
    const obj = new T.Mesh(geo, mat)
    scene.add(obj)
    return obj
  }
  function panel(x1, y1, x2, y2, d1, d2 = d1, mat) {
    return mesh(
      [position(x1, y1, d1), position(x2, y1, d1), position(x2, y2, d2), position(x1, y2, d2)],
      [0, 1, 2, 0, 2, 3],
      mat,
    )
  }
  function relief(points, d, mat) {
    const vertices = points.map(([x, y, z = d]) => position(x, y, z))
    const triangles = T.ShapeUtils.triangulateShape(
      points.map(([x, y]) => new T.Vector2(x, y)),
      [],
    ).flat()
    return mesh(vertices, triangles, mat)
  }
  // Skyline and arcade. The steps and the square meet at a common ground level.
  panel(-80, -100, 1750, 554, 1103)
  for (let i = 0; i < 12; i++) {
    const y = 554 + 5 * i,
      depth = 1103 - i * 2
    panel(122, y, 1110, y + 3.8, depth)
    panel(122, y + 3.8, 1110, y + 5, depth, depth - 2)
  }
  panel(-80, 554, 124, 614, 1103, 1079)
  panel(1108, 554, 1752, 614, 1103, 1079)
  const floorDepth = (y) => (144 * F) / (y - H / 2)
  panel(-100, 614, 1772, 1050, floorDepth(614), floorDepth(1050))
  // Project the porticoes onto their cornices and the rounded faces of the columns.
  for (const [x1, x2, top, cap, end, cols] of [
    [129, 494, 193, 303, 554, [163, 212, 267, 354, 410, 460]],
    [588, 1087, 192, 311, 550, [622, 680, 742, 792, 881, 934, 995, 1046]],
  ]) {
    relief(
      [
        [x1, cap - 30],
        [(x1 + x2) / 2, top],
        [x2, cap - 30],
        [x2 - 7, cap + 14],
        [x1 + 7, cap + 14],
      ],
      1062,
    )
    for (const x of cols) {
      const r = 12
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 8,
          b = ((i + 1) * Math.PI) / 8
        const row = (angle, y) => position(x + r * Math.cos(angle), y, 1075 - r * Math.sin(angle))
        mesh([row(a, cap), row(b, cap), row(b, end), row(a, end)], [0, 1, 2, 0, 2, 3])
      }
      panel(x - 17, cap + 10, x + 17, cap + 33, 1060)
      panel(x - 17, end - 11, x + 17, end, 1060)
    }
  }
  for (let i = 0; i < 21; i++) {
    const a = i / 21,
      b = (i + 1) / 21
    const edge = (s, y) => position(1198 + 410 * s, y, 1101 - 44 * Math.sin(s * 2.59))
    mesh(
      [edge(a, 255 - 120 * Math.sqrt(a)), edge(b, 255 - 120 * Math.sqrt(b)), edge(b, 493), edge(a, 493)],
      [0, 1, 2, 0, 2, 3],
    )
  }
  const groundObjects = [...scene.children].filter((m) => m.isMesh)
  const ground = new T.Mesh(mergeGeometries(groundObjects.map((m) => m.geometry)), material)
  groundObjects.forEach((m) => {
    scene.remove(m)
    m.geometry.dispose()
  })
  scene.add(ground)
  const foreground = material.clone()
  foreground.uniforms.plate.value = texture
  // Freestanding basin, figures and pedestal.
  relief(
    [
      [625, 668],
      [681, 655],
      [689, 636],
      [717, 623],
      [716, 609],
      [729, 606],
      [741, 626],
      [746, 651],
      [771, 646],
      [780, 591],
      [816, 586],
      [823, 565],
      [813, 558],
      [829, 555],
      [837, 535],
      [846, 556],
      [859, 557],
      [849, 566],
      [858, 586],
      [893, 590],
      [905, 648],
      [930, 649],
      [942, 607],
      [955, 607],
      [955, 625],
      [983, 653],
      [1045, 665],
      [1051, 695],
      [1064, 710],
      [1033, 724],
      [966, 733],
      [810, 739],
      [687, 733],
      [614, 714],
      [613, 698],
      [626, 688],
    ],
    607,
    foreground,
  )
  // Columns and drapes at the edges of the office. The tablet, quill and lamp
  // stand well in front of the balcony and leave the frame as the viewer moves.
  relief(
    [
      [-35, -35],
      [185, -35],
      [142, 51],
      [79, 136],
      [76, 593],
      [99, 612],
      [103, 708],
      [132, 754],
      [131, 875],
      [-35, 875],
    ],
    173,
    foreground,
  )
  relief(
    [
      [1510, -35],
      [1720, -35],
      [1720, 869],
      [1544, 869],
      [1547, 770],
      [1584, 716],
      [1580, 618],
      [1611, 594],
      [1602, 124],
      [1550, 67],
    ],
    173,
    foreground,
  )
  panel(-100, 827, 1772, 970, 88, 54, foreground)
  relief(
    [
      [105, 662],
      [148, 672],
      [180, 696],
      [198, 720],
      [212, 751],
      [221, 799],
      [239, 800],
      [246, 824],
      [261, 832],
      [259, 870],
      [151, 872],
      [159, 839],
      [182, 826],
      [189, 804],
      [208, 799],
      [201, 781],
      [148, 742],
      [117, 687],
    ],
    75,
    foreground,
  )
  relief(
    [
      [274, 788],
      [399, 770],
      [513, 779],
      [508, 811],
      [529, 815],
      [524, 856],
      [275, 878],
    ],
    82,
    foreground,
  )
  relief(
    [
      [1345, 758],
      [1367, 750],
      [1373, 718],
      [1380, 751],
      [1414, 746],
      [1462, 742],
      [1491, 747],
      [1496, 712],
      [1519, 702],
      [1541, 705],
      [1558, 721],
      [1560, 763],
      [1520, 809],
      [1492, 819],
      [1498, 841],
      [1489, 858],
      [1387, 858],
      [1397, 820],
      [1383, 800],
    ],
    81,
    foreground,
  )
  relief(
    [
      [1072, 839],
      [1086, 808],
      [1143, 821],
      [1157, 818],
      [1257, 846],
      [1253, 857],
      [1099, 864],
    ],
    77,
    foreground,
  )
  // The door leaves are hinged on their outer edges in world space.
  const roomTexture = new T.Texture(plate)
  roomTexture.colorSpace = T.SRGBColorSpace
  const inside = new T.ShaderMaterial({
    uniforms: { room: { value: roomTexture }, angle: { value: 1 } },
    vertexShader: `
      varying vec4 projected;
      void main(){
        projected=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position=projected;
      }`,
    fragmentShader: `
      varying vec4 projected;
      uniform float angle;
      uniform sampler2D room;
      void main(){
        vec2 uv=projected.xy/projected.w*.5*angle+.5;
        gl_FragColor=texture2D(room,uv);
        #include <colorspace_fragment>
      }`,
  })
  const doors = gateways.map(([x, y, w, h, d]) => {
    w *= d / F
    h *= d / F
    const opening = new T.Mesh(new T.PlaneGeometry(w + 1, h + 1), inside)
    opening.position.copy(position(x, y, d - 2))
    scene.add(opening)
    const leaves = [-1, 1].map((sign) => {
      const g = new T.PlaneGeometry(w / 2 + 0.14, h)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          (x + ((sign - 1) * w) / 4 + ((uv.getX(i) - 0.5) * w) / 2) / W,
          1 - (y + (0.5 - uv.getY(i)) * h) / H,
        )
      g.translate((-sign * w) / 4, 0, 0)
      const leaf = new T.Mesh(g, new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide }))
      leaf.position.copy(position(x + (sign * w * F) / d / 2, y, d - 4))
      scene.add(leaf)
      return leaf
    })
    return { opening, leaves }
  })
  const architecture = scene.children.filter((o) => o.isMesh && o.material !== foreground)
  scene.children.filter((o) => o.material === foreground).forEach((m) => (m.renderOrder = -1))
  const walkers = crowd(scene, software),
    birds = flock(scene)
  // Falling glints are anchored to the three carved lips in the balcony
  // perspective. A fixed launch point keeps each stream together in flight.
  const dropGeo = new T.BufferGeometry()
  const streams = []
  for (const [radius, y, fall, n] of [
    [19, 560, 29, 11],
    [58, 591, 55, 26],
    [94, 649, 22, 47],
  ]) {
    for (let j = 0; j < n; j++) {
      const a = ((j + 0.4) * Math.PI) / n
      for (let k = 0; k < 14; k++) {
        streams.push(radius, y, fall, a, k / 14 + Math.sin(j * 3.3), j * 19 + k * 2.33)
      }
    }
  }
  const attributes = new T.InterleavedBuffer(new Float32Array(streams), 6)
  dropGeo.setAttribute('position', new T.InterleavedBufferAttribute(attributes, 3, 0))
  dropGeo.setAttribute('stream', new T.InterleavedBufferAttribute(attributes, 3, 3))
  const timer = { value: 0 }
  const drops = new T.Points(
    dropGeo,
    new T.ShaderMaterial({
      uniforms: { time: timer },
      transparent: true,
      depthWrite: false,
      vertexShader: `
      attribute vec3 stream;
      uniform float time;
      varying float opacity;
      void main(){
        float a=stream.x;
        float u=fract(time*(1.32+.21*sin(43.*a))+stream.y);
        float r=position.x + (3.+4.*sin(a*7.))*u+1.4*sin(stream.z)*u;
        float y=position.y+position.x*sin(a)*.056+position.z*u*u;
        float depth=602.-sin(a)*.16*r;
        vec3 p=vec3((1.+cos(a)*r)*depth/1100.,(470.5-y)*depth/1100.,-depth);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp((1.75+sin(stream.z)+u)*600./gl_Position.w,1.,6.);
        opacity=(.56+.27*sin(12.*time+stream.z))*(.76+.24*u);
      }`,
      fragmentShader: `
      varying float opacity;
      void main(){
        float sparkle=1.-smoothstep(.06,.5,length((gl_PointCoord-.5)*vec2(1.5,1.)));
        gl_FragColor=vec4(.94,1.,.98,opacity*sparkle);
      }`,
    }),
  )
  drops.frustumCulled = false
  scene.add(drops)
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    const ratio = software
      ? Math.min((travel ? 660 : 1100) / w, 1)
      : Math.min(devicePixelRatio, 2200 / w, 1400 / h)
    if (w && h) renderer.setSize(Math.ceil(w * ratio), Math.ceil(h * ratio), false)
    last = 0
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  let raf,
    tx = 0,
    ty = 0,
    px = 0,
    py = 0,
    visible = true,
    last = 0,
    time = 0,
    travel
  resize()
  const watch = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
  })
  watch.observe(canvas)
  function frame(now) {
    raf = requestAnimationFrame(frame)
    if (
      !travel &&
      (!visible ||
        document.hidden ||
        now - last < (software ? 62 : 32) ||
        (reduced.matches && last && canvas.width))
    )
      return
    time += Math.min(0.1, (now - last) / 1000)
    last = now
    const t = reduced.matches ? 0 : time
    walkers(t)
    birds(t)
    timer.value = t
    px += (tx - px) * 0.065
    py += (ty - py) * 0.065
    const idle = reduced.matches || software ? 0 : 0.15
    architecture.forEach((m) => (m.visible = !software || !!travel))
    doors.forEach((d) => (d.opening.visible = false))
    foreground.colorWrite = !software || !!travel

    camera.position.set(
      (px * 1.65 + Math.sin(t * 0.32) * 0.32) * idle,
      (py * 1.07 + 0.19 * Math.cos(t * 0.57)) * idle,
      0,
    )
    if (travel) {
      const f = clamp((now - travel.start) / 1600)
      const [x, y, , , d] = gateways[travel.gate]
      const p = smooth(f * 1.1)
      material.uniforms.t.value = smooth(f * 9)
      const end = position(x, y, d - 6)
      camera.position.lerp(end, p)
      const track = p + (1 - p) * smooth((p - 0.12) / 0.6)
      camera.position.x += T.MathUtils.clamp(end.x * track, -p * 805, p * 805) - end.x * p
      camera.position.y = end.y * track + Math.sin(p * Math.PI) * 38 * (1 - smooth((p - 0.52) / 0.4))
      inside.uniforms.angle.value = 0.68 + 0.32 * smooth((f - 0.65) / 0.21)
      const swing = smooth((f - 0.38) * 3.4)
      const { opening, leaves } = doors[travel.gate]
      opening.visible = f > 0.35 && roomTexture.image !== plate
      leaves.forEach((m, i) => (m.rotation.y = (i === 0 ? 1 : -1) * -swing * 1.52))
      if (f === 1) travel.done()
    }
    renderer.render(scene, camera)
  }
  doors.forEach((d) => (d.opening.visible = false))
  frame(performance.now())
  canvas.style.opacity = 1
  return {
    look(x, y) {
      tx = x
      ty = y
    },
    enter(gate, image, done) {
      travel = { gate, start: performance.now(), done }
      image
        .decode()
        .then(() => {
          roomTexture.image = image
          roomTexture.needsUpdate = true
        })
        .catch(() => {})
      resize()
    },
    cancel() {
      travel = null
      material.uniforms.t.value = 0
      doors.forEach((d) => d.leaves.forEach((m) => (m.rotation.y = 0)))
      resize()
    },
    dispose() {
      walkers.dispose()
      cancelAnimationFrame(raf)
      observer.disconnect()
      watch.disconnect()
      scene.traverse((m) => {
        m.geometry?.dispose()
        m.skeleton?.dispose()
        m.material?.dispose()
        if (m.isInstancedMesh) m.dispose()
      })
      roomTexture.dispose()
      texture.dispose()
      renderer.dispose()
    },
  }
}
