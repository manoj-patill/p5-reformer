import * as T from 'three'

// On software WebGL, preserve the stonework and depth while the camera rests.
// Reuse the depth buffer so people still pass behind pillars and fountain rims.
export function backdrop(renderer, scene) {
  const cache = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    magFilter: T.NearestFilter,
    minFilter: T.NearestFilter,
  })
  const saved = new T.Matrix4(),
    projection = new T.Matrix4()
  const size = new T.Vector2()
  const panel = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthFunc: T.AlwaysDepth,
      uniforms: { picture: { value: cache.texture }, depth: { value: cache.depthTexture } },
      vertexShader: `
      void main(){
        gl_Position=vec4(position.xy,0.,1.);
      }`,
      fragmentShader: `
      uniform sampler2D picture,depth;
      void main(){
        ivec2 p=ivec2(gl_FragCoord.xy);
        gl_FragDepth=texelFetch(depth,p,0).r;
        gl_FragColor=texelFetch(picture,p,0);
        #include <colorspace_fragment>
      }`,
    }),
  )
  panel.renderOrder = -100
  panel.frustumCulled = false
  panel.layers.set(3)
  scene.add(panel)
  return {
    draw(camera) {
      renderer.getDrawingBufferSize(size)
      if (
        cache.width !== size.x ||
        cache.height !== size.y ||
        !saved.equals(camera.matrixWorld) ||
        !projection.equals(camera.projectionMatrix)
      ) {
        cache.setSize(size.x, size.y)
        saved.copy(camera.matrixWorld)
        projection.copy(camera.projectionMatrix)
        camera.layers.set(2)
        renderer.setRenderTarget(cache)
        renderer.render(scene, camera)
        renderer.setRenderTarget(null)
      }
      camera.layers.set(3)
      renderer.render(scene, camera)
      camera.layers.set(0)
    },
    dispose() {
      cache.dispose()
    },
  }
}
