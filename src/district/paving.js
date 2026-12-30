import * as T from 'three'

// A small pass containing just the architecture. Reflect the world across the
// paving, keeping the same screen coordinates on the plane. The shallow pools
// sample the same image with a height correction and moving surface normals.
export function reflections(renderer, scene, cpu) {
  const target = new T.WebGLRenderTarget(512, 320, {
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const mirrored = new T.PerspectiveCamera()
  mirrored.layers.set(1)
  const saved = new T.Matrix4(),
    projection = new T.Matrix4()
  const flip = new T.Matrix4().makeScale(1, -1, 1)
  const reflected = { value: target.texture }
  return {
    reflected,
    draw(camera) {
      if (saved.equals(camera.matrixWorld) && projection.equals(camera.projectionMatrix)) return
      saved.copy(camera.matrixWorld)
      projection.copy(camera.projectionMatrix)
      mirrored.projectionMatrix.copy(projection)
      mirrored.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
      // Supply the view explicitly to keep Three from stripping the reflection.
      mirrored.matrixAutoUpdate = mirrored.matrixWorldAutoUpdate = false
      mirrored.matrixWorld.multiplyMatrices(flip, saved)
      mirrored.matrixWorldInverse.copy(mirrored.matrixWorld).invert()
      const size = cpu ? 320 : 640
      target.setSize(
        Math.round(size * Math.min(1, camera.aspect)),
        Math.round(size * Math.min(1, 1 / camera.aspect)),
      )
      renderer.setRenderTarget(target)
      renderer.render(scene, mirrored)
      renderer.setRenderTarget(null)
    },
    dispose() {
      target.dispose()
    },
  }
}

// An inset meander of porphyry and honey marble with a double line of brass.
export function meander(ctx, w, h) {
  ctx.fillStyle = '#f0d6a8'
  ctx.fillRect(0, 0, w, h)
  for (const y of [0, 7, 14, 108, 116, 125]) {
    ctx.fillStyle = y === 7 || y === 116 ? '#d39849' : '#7b3d29'
    ctx.fillRect(0, y, w, y === 14 || y === 108 ? 6 : 3)
  }
  ctx.strokeStyle = '#86452e'
  ctx.lineWidth = 10
  ctx.beginPath()
  for (let x = -104; x <= w; x += 104) {
    ctx.moveTo(x, 34)
    ctx.lineTo(x + 72, 34)
    ctx.lineTo(x + 72, 74)
    ctx.lineTo(x + 52, 74)
    ctx.lineTo(x + 52, 54)
    ctx.lineTo(x + 32, 54)
    ctx.lineTo(x + 32, 94)
    ctx.lineTo(x + 104, 94)
    ctx.lineTo(x + 104, 34)
  }
  ctx.stroke()
}

export function paving(scene, maps, reflected) {
  const uniforms = { reflected }
  for (const [k, map] of Object.entries(maps)) uniforms[k] = { value: map }
  const stone = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
    varying vec3 world;
    varying vec4 screen;
    void main(){
      world = (modelMatrix * vec4(position,1.)).xyz;
      screen = projectionMatrix * viewMatrix * vec4(world,1.);
      gl_Position=screen;
    }`,
    fragmentShader: `
    uniform sampler2D pavers, border, medallion, shade, reflected;
    varying vec3 world;
    varying vec4 screen;
    void main(){
      vec2 p=world.xz;
      // A four-tile repeat, with large-scale colour variation across courses.
      vec3 stone = texture2D(pavers,p/5.6).rgb;
      vec3 mottling = texture2D(pavers,p.yx/27.0).rgb;
      vec3 base = stone * (.82 + .24*mottling) * vec3(1.,.988,.97);
      float joint=min(abs(abs(p.x)-18.),abs(abs(p.x)-39.));
      float crossway=min(abs(p.y-4.),abs(abs(p.y)-31.));
      vec2 strip = joint < crossway ? vec2(p.y,joint) : vec2(p.x,crossway);
      // Use signed offsets to preserve the complete Greek key on each band.
      float offset=joint<crossway ? abs(p.x)-(abs(p.x)>28.5?39.:18.) :
                    p.y-(p.y < -13.5?-31.:(p.y>17.5?31.:4.));
      vec3 key = texture2D(border, vec2(strip.x/2.86,offset/.88+.5)).rgb;
      vec2 delta = p-vec2(0.,17.);
      vec2 seal = p-vec2(p.x<-14.?-28.:(p.x>14.?29.:0.),4.);
      float radius=length(delta);
      vec2 motif=radius<7.1?delta/14.:seal/4.4;
      vec3 mosaic=texture2D(medallion,motif+.5).rgb;
      float dist=length(cameraPosition-world);
      float edge=min(.18,.002*dist);
      base=mix(base,key*(.56+.65*stone),1.-smoothstep(.42-edge,.44+edge,strip.y));
      base=mix(base,mosaic*(.71+.38*stone),1.-smoothstep(.494,.5+edge*.1,length(motif)));
      vec4 occ=texture2D(shade,vec2(.5)+p/vec2(120.,-104.));
      base = mix(base, occ.rgb, occ.a * .84);
      vec3 eye=normalize(cameraPosition-world);
      float gloss = clamp(stone.g*1.45-.32,0.,1.);
      vec2 uv=screen.xy/screen.w*.5+.5;
      vec3 mirrored = texture2D(reflected,uv+vec2(stone.r-.7,mottling.r-.67)*.023,2.).rgb;
      float fresnel = pow(1.-max(0.,eye.y),2.);
      float polish = (.064+.38*fresnel)*gloss;
      base=mix(base,mirrored,polish);
      float sun=pow(max(0.,dot(eye,normalize(vec3(.84,.46,-.51)))),18.);
      base+=vec3(.58,.47,.33)*sun*gloss*(1.-occ.a);
      gl_FragColor=vec4(mix(base,vec3(.99,.75,.52),1.-exp(-.000029*dist*dist)),1.);
      #include <colorspace_fragment>
    }`,
  })
  const floor = new T.Mesh(new T.PlaneGeometry(120, 104), stone)
  floor.rotation.x = -Math.PI / 2
  floor.layers.enable(2)
  scene.add(floor)
}
