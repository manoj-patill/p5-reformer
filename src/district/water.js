import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const turn = 2 * Math.PI

// Both pools share one draw. The four basin parameters are the centre,
// radius and distance of the falling water from the centre.
function basins(scene, uniforms) {
  const parts = []
  function basin(x, y, z, r, impact) {
    const g = r ? new T.CircleGeometry(r, 72) : new T.PlaneGeometry(4.19, 12.43)
    g.rotateX(-Math.PI / 2).translate(x, y, z)
    const count = g.attributes.position.count
    const settings = new T.Float32BufferAttribute(new Float32Array(count * 4), 4)
    for (let i = 0; i < count; i++) settings.setXYZW(i, x, z, r, impact)
    g.setAttribute('basin', settings)
    parts.push(g)
  }
  basin(0, 1.017, 17, 3.84, 2.91)
  basin(0, 2.213, 17, 2.165, 1.72)
  basin(0, 3.294, 17, 1.14, 0.57)
  basin(45, 0.558, 11, 0, 1.34)
  for (const z of [7, 11, 15]) basin(45, 1.72, z, 0.865, 0.43)
  const water = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      attribute vec4 basin;
      varying vec4 shape, screen;
      varying vec3 point;
      void main(){
        point=position;
        shape=basin;
        screen=projectionMatrix*viewMatrix*vec4(position,1.);
        gl_Position=screen;
      }`,
    fragmentShader: `
      uniform sampler2D reflected;
      uniform float time;
      varying vec4 shape, screen;
      varying vec3 point;
      void main(){
        vec2 p=point.xz-shape.xy;
        vec2 local=p;
        float edge = shape.z-length(p);
        if(shape.z<.01){
          local.y-=clamp(floor(p.y/4.+.5),-1.,1.)*4.;
          edge=min(2.09-abs(p.x),6.21-abs(p.y));
        }
        float r=length(local);
        float t=time;
        float d=r-shape.w;
        vec2 flow = vec2(
          sin(dot(p,vec2(3.9,-7.3))+t*2.6) + .58*cos(p.x*15.1-t*4.3),
          cos(dot(p,vec2(7.2,4.3))-t*2.9) + .66*sin(p.y*19.3+t*3.4));
        vec2 q=p+flow*.042;
        float rings=sin(31.*abs(d)-t*8.+flow.x)*exp(-2.45*abs(d));
        vec2 wave=flow*.64+sin(28.*q.yx+t*3.)*.36+rings*local/max(r,.01);
        vec3 n=normalize(vec3(wave.x*.104,1.,wave.y*.104));
        vec3 v=normalize(cameraPosition-point);
        float grazing=1.-clamp(dot(n,v),0.,1.);
        vec2 uv=screen.xy/screen.w*.5+.5;
        vec3 env=texture2D(reflected,clamp(uv+wave*.043,0.,1.)).rgb;
        // Refracted stone tesserae and a moving network of caustic light.
        vec2 tile=abs(fract((p+.061*wave)*6.)-.5);
        float grout=smoothstep(.431,.482,max(tile.x,tile.y));
        vec2 a=12.*q+.75*wave;
        float rays=abs(sin(a.x+.7*cos(a.y))+sin(a.y+t*.61)+.61*sin(a.y-a.x+t*.9));
        float caustic=pow(1.-min(1.,rays*.92),5.);
        vec3 bottom=mix(vec3(.008,.125,.135),vec3(.026,.45,.40),.54+.2*flow.y);
        bottom*=.97-.18*grout;
        bottom+=vec3(.17,.39,.27)*caustic;
        bottom*=.59+.41*smoothstep(.0,.56,edge);
        vec3 reflectedSky=mix(env,vec3(.29,.69,.91),.39);
        vec3 col=mix(bottom,reflectedSky,.16+.65*pow(grazing,2.6));
        float crest=smoothstep(.87,1.28,abs(wave.x*.45+wave.y*.61));
        float foam=exp(-11.*abs(d+.044*wave.y))*(.42+.33*sin(a.x*2.+t)+crest);
        float light=pow(max(0.,dot(reflect(-v,n),normalize(vec3(-.84,.76,.51)))),36.);
        col+=vec3(1.,.95,.8)*(light*1.95+.38*crest+.12*max(0.,rings));
        col=mix(col,vec3(.88,1.,.93),clamp(foam+exp(-45.*edge)*.57,0.,1.));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new T.Mesh(mergeGeometries(parts), water))
  parts.forEach((g) => g.dispose())
}

// Water leaves each lip with horizontal velocity, then accelerates downwards.
// Build thin elliptical ribbons broad at the rim and narrower as they fall.
export function fountains(scene, reflected) {
  const uniforms = { reflected, time: { value: 0 } }
  basins(scene, uniforms)
  const positions = [],
    uv = [],
    indices = [],
    normals = [],
    splashes = []
  function fall(x, z, high, low, inner, outer, count, width, lift) {
    const sides = 6,
      steps = 13
    for (let i = 0; i < count; i++) {
      const angle = ((i + 0.41) * turn) / count
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      const span = outer - inner + 0.045 * Math.sin(i * 7.9)
      const spread = width * (1 + 0.24 * Math.cos(i * 11.2))
      const start = positions.length / 3
      for (let row = 0; row <= steps; row++) {
        const f = row / steps
        const radius = inner + span * f
        const y = high + lift * f - (lift + high - low + 0.024) * f * f
        for (let side = 0; side < sides; side++) {
          const a = (turn * side) / sides
          const across = Math.sin(a) * spread * (1 - 0.48 * f)
          const along = Math.cos(a) * 0.023
          positions.push(
            x + dx * (radius + along) + dz * across,
            y,
            z + dz * (radius + along) - dx * across,
          )
          normals.push(Math.sin(angle + a), 0, Math.cos(angle + a))
          uv.push(f, Math.sin(a) + i * 4.13)
          if (row === steps) continue
          const j = start + row * sides + side,
            k = start + row * sides + ((side + 1) % sides)
          indices.push(j, k, j + sides, k, k + sides, j + sides)
        }
      }
      for (let j = 0; j < 11; j++) {
        splashes.push(x + dx * outer, low, z + dz * outer, i * 7.85 + j * 1.79)
      }
    }
  }
  fall(0, 17, 2.22, 1.017, 2.15, 2.91, 29, 0.133, 0.22)
  fall(0, 17, 3.31, 2.21, 1.12, 1.72, 19, 0.106, 0.18)
  fall(0, 17, 3.98, 3.294, 0.12, 0.57, 11, 0.036, 1.32)
  for (const z of [7, 11, 15]) {
    fall(45, z, 1.73, 0.558, 0.85, 1.34, 13, 0.104, 0.18)
    fall(45, z, 1.76, 1.72, 0.07, 0.43, 9, 0.026, 2.48)
  }
  const falls = new T.BufferGeometry()
  falls.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  falls.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  falls.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  falls.setIndex(indices)
  const sheet = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `
      uniform float time;
      varying vec2 v;
      varying float rim;
      void main() {
        v=uv;
        vec3 p=position+normal*.013*uv.x*sin(47.*uv.x+uv.y*6.-time*14.);
        rim=abs(dot(normal,normalize(cameraPosition-p)));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float time;
      varying vec2 v;
      varying float rim;
      void main(){
        float a = v.x*23.-time*14.+v.y*7.;
        float b = sin(a)*.45+cos(2.7*a+v.y*12.)*.3+sin(v.y*28.+a*.24)*.23;
        float shine = smoothstep(.16,.75,b+.54*(1.-rim));
        vec3 col = mix(vec3(.135,.42,.46),vec3(.97,1.,.96),shine+.14);
        gl_FragColor=vec4(col,.30+.46*shine+.09*v.x);
        #include <colorspace_fragment>
      }`,
  })
  const streams = new T.Mesh(falls, sheet)
  streams.renderOrder = 4
  scene.add(streams)
  const mist = new T.BufferGeometry()
  const drops = new T.InterleavedBuffer(new Float32Array(splashes), 4)
  mist.setAttribute('position', new T.InterleavedBufferAttribute(drops, 3, 0))
  mist.setAttribute('seed', new T.InterleavedBufferAttribute(drops, 1, 3))
  const glitter = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    transparent: true,
    vertexShader: `
      attribute float seed;
      uniform float time;
      varying float opacity;
      void main() {
        float t=fract(seed+time*(1.7+.58*sin(seed*11.)));
        vec3 p=position;
        p.xz+=vec2(sin(seed*8.79),cos(seed*8.79))*(.035+.27*t);
        p.y+=(.22+.16*sin(seed*3.))*4.*t*(1.-t);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        gl_PointSize=clamp(23./gl_Position.w,1.,7.)*(1.-t*.48);
        opacity=(1.-t)*.96;
      }`,
    fragmentShader: `
      varying float opacity;
      void main(){
        float fade=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(.94,1.,.99,opacity*fade);
      }`,
  })
  const spray = new T.Points(mist, glitter)
  spray.renderOrder = 5
  scene.add(spray)
  return (t) => {
    uniforms.time.value = t
  }
}
