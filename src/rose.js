function sculpt(canvas) {
  const T = window.THREE
  const gl =
    T &&
    canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    })
  if (!gl) return null
  const renderer = new T.WebGLRenderer({
    canvas,
    context: gl,
    alpha: true,
    antialias: false,
  })
  let failed = false
  renderer.debug.onShaderError = (ctx, pr, vs, fs) => {
    failed = true
    console.warn(ctx.getShaderInfoLog(vs), ctx.getShaderInfoLog(fs))
  }
  const view = new T.Scene(),
    camera = new T.OrthographicCamera(-1.66, 1.66, 1.66, -1.66, 0.1, 25)
  camera.position.z = 8
  const group = new T.Group()
  view.add(group)

  // Curved corolla with a recessed centre and relief sampled from the macro texture.
  const tex = new T.Texture(roseFallback)
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  const ready = () => {
    tex.needsUpdate = true
  }
  if (roseFallback.complete) ready()
  else
    roseFallback.addEventListener(
      'load',
      () => {
        ready()
        rosePose(visible)
      },
      { once: true },
    )
  const geo = new T.PlaneGeometry(2.7, 2.7, 120, 120)
  const params = { flowerMap: { value: tex }, turn: { value: 0 } }
  const mat = new T.ShaderMaterial({
    transparent: true,
    side: T.FrontSide,
    uniforms: params,
    vertexShader: `
  uniform sampler2D flowerMap;
  varying vec2 coords;
  varying vec3 point;
  void main(){
   coords=uv;
   vec3 p=position;
   float r=length(p.xy);
   float fold=textureLod(flowerMap,uv,3.0).r;
   p.z=.23-.265*r*r-.10*exp(-17.*r*r)+.11*fold;
   point=(modelViewMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*vec4(point,1.);
  }`,
    fragmentShader: `
  uniform sampler2D flowerMap;
  varying vec2 coords;
  varying vec3 point;
  uniform float turn;
  void main(){
   vec4 bloom=texture2D(flowerMap,coords);
   if(bloom.a<.035)discard;
   vec3 normal=normalize(cross(dFdx(point),dFdy(point)));
   float light=dot(normal,normalize(vec3(-.56,.76,.55)));
   float rim=smoothstep(.55,1.,light);
   float window=.95+.10*light+.11*rim;
   bloom.rgb*=window;
   bloom.rgb+=vec3(.055,.024,.021)*rim*bloom.r;
   gl_FragColor=bloom;
  }`,
  })
  const head = new T.Mesh(geo, mat)
  head.frustumCulled = false
  group.add(head)
  // A curled petal has a rounded lip, a narrowing base and a folded midrib.
  const driftMesh = new T.PlaneGeometry(2, 2, 24, 18)
  const petalMat = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexShader: `
  varying vec2 st;
  varying vec3 pt;
  void main(){
   float x=sin(position.x*1.545);
   float y=position.y;
   vec3 p=vec3(x*(.75+.24*y)*sqrt(max(.01,1.-.92*y*y)),y*.89-.12*x*x-.07*y*y*cos(6.*x),.35*x*x-.24*y*y+.2*x*y);
   st=position.xy;
   pt=(modelViewMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*vec4(pt,1.);
  }`,
    fragmentShader: `
  varying vec2 st;
  varying vec3 pt;
  void main(){
   vec3 n=normalize(cross(dFdx(pt),dFdy(pt)));
   if(n.z<0.)n=-n;
   float k=clamp(.40+.22*st.y+.22*dot(n,vec3(-.58,.77,.26))+.29*pow(1.-abs(n.z),2.)+.23*pow(abs(st.y),9.),0.,1.);
   vec3 rgb=mix(vec3(.30,.004,.049),vec3(.842,.052,.14),smoothstep(.0,.60,k));
   rgb=mix(rgb,vec3(1.,.36,.39),smoothstep(.43,1.0,k));
   gl_FragColor=vec4(rgb,1.);
  }`,
  })
  const drifting = Array.from({ length: 6 }, () => {
    const mesh = new T.Mesh(driftMesh, petalMat)
    view.add(mesh)
    return mesh
  })
  const extent = 2.06
  camera.left = camera.bottom = -extent
  camera.right = camera.top = extent
  camera.updateProjectionMatrix()
  let lastSize = 0,
    primed = false
  return function render(
    o,
    ax,
    ay,
    az,
    size,
    r = 1,
    p = 1,
    release = 0,
    orbit = 0,
  ) {
    if (lastSize !== size) {
      renderer.setSize(size, size, false)
      lastSize = size
    }
    params.turn.value = az

    group.rotation.set(
      0.36 * (ax + 0.32),
      0.42 * (ay + 0.085),
      az - 1.13,
      'XYZ',
    )
    group.position.y = 0.035 * Math.sin(ax) * r
    group.scale.setScalar(r * (0.64 + 0.45 * o))
    for (let i = 0; i < drifting.length; i++) {
      const mesh = drifting[i]
      // Submit one zero-size petal on the landing frame to prepare its shader
      // and vertex buffers before the first scroll.
      mesh.visible = release > 0.004 || (!primed && i === 0)
      if (!mesh.visible) continue
      const age = p * (0.91 + i * 0.036) + i * 1.73 + orbit * 0.63
      const theta =
        i * 2.4 + orbit * 0.54 + 0.76 * p + 0.26 * Math.sin(age * 2.1)
      const spread = (0.94 + 0.06 * Math.cos(age * 1.6)) * release
      const gap = 0.36 * r + spread * (1.465 - 0.115 * r)
      const sway = Math.sin(2.63 * age)
      mesh.position.set(
        Math.cos(theta) * gap,
        Math.sin(theta) * gap + sway * 0.072,
        -0.35 + 0.57 * Math.sin(age),
      )
      mesh.scale.setScalar(
        (0.154 + 0.046 * Math.sin(i * 17 + 1.2)) *
          release *
          (0.67 + 0.33 * spread),
      )
      mesh.rotation.set(1.25 * sway, age * 2.1, theta + age * 0.84)
    }
    renderer.render(view, camera)
    primed = true
    if (failed) {
      model = null
      flower.classList.add('noGL')
      touchRose.hidden = true
      rosePose(p / 1.92)
    }
  }
}
