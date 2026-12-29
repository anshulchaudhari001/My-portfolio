import * as T from 'three'

// A closed braid, a rippled torus and a three-lobed orbit.
class Path extends T.Curve<T.Vector3> {
  constructor(private form: number) {
    super()
  }
  getPoint(t: number) {
    const a = t * Math.PI * 2,
      { sin, cos } = Math
    if (this.form === 0)
      return new T.Vector3(sin(a) + 2 * sin(2 * a), cos(a) - 2 * cos(2 * a), -1.17 * sin(3 * a))
    const r = this.form === 1 ? 2.2 : 2.26 + 0.55 * cos(3 * a)
    return new T.Vector3(
      r * cos(a),
      r * sin(a),
      this.form === 1 ? 1.25 * sin(3 * a) : 1.13 * sin(2 * a),
    )
  }
}
const vertexShader = `
varying vec3 n,p; varying vec2 st;
void main(){
 n=normalMatrix*normal;st=uv;
 vec4 view=modelViewMatrix*vec4(position,1.);
 p=view.xyz;gl_Position=projectionMatrix*view;
}`
const fragmentShader = `
varying vec3 n,p; varying vec2 st;
float band(float x,float width){return exp(-abs(x)/width);}
void main(){
 vec3 N=normalize(n);
 vec3 V=normalize(-p);
 vec3 R=reflect(-V,N);
 float f=pow(1.-abs(dot(N,V)),2.);
 float y=R.y+.28*sin(5.*R.x+2.*R.z)+.12*p.x;
 float l=R.x+.33*R.z+.14*p.y;
 float light=clamp(.46+.52*N.y-.26*N.x,0.,1.);
 vec3 c=vec3(.008,.016,.09)+vec3(.004,.065,.72)*light*light;
 c+=vec3(.0,.08,.58)*band(l+.3,.31);
 c*=.24+.76*smoothstep(-.55,.45,y);
 c+=vec3(.03,.22,1.)*(band(y+.38,.14)+.57*band(l-.53,.17));
 c+=vec3(.17,.42,1.)*(band(y-.59,.19)+band(l+.81,.12));
 c+=vec3(.74,.9,1.)*(band(y-.64,.055)+.78*band(l+.8,.039)+.64*band(y+.34,.018));
 c+=vec3(.05,.22,.92)*f+vec3(.48,.72,1.)*pow(f,6.);
 float lines=st.y*130.+st.x*16.;
 float groove=sin(lines*6.283)*max(0.,1.-fwidth(lines)*2.);
 c+=vec3(.07,.14,.34)*groove*(.15+.85*light);
 c*=.73+.27*smoothstep(-1.5,1.5,p.z+15.7);
 gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(1.12,1.37,1.28)),1.);
}`
export function mount(canvas: HTMLCanvasElement, form: number, pointer: { x: number; y: number }) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: location.search === '?poster',
  })
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 40)
  camera.position.z = 15.7
  const scene = new T.Scene()
  const small = innerWidth < 761
  const geo = new T.TubeGeometry(
    new Path(form),
    small ? 210 : 420,
    form === 0 ? 0.87 : 0.96,
    small ? 48 : 96,
    true,
  )
  geo.center()
  const mat = new T.ShaderMaterial({ vertexShader, fragmentShader })
  const obj = new T.Mesh(geo, mat)
  scene.add(obj)
  let compact = false
  function resize() {
    const size = compact
      ? 100
      : Math.min(
          canvas.clientWidth * (innerWidth < 700 ? 1 : Math.min(devicePixelRatio, 1.6)),
          1100,
        )
    renderer.setSize(size, size, false)
  }
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  let frame = 0,
    x = 0,
    y = 0
  const start = performance.now()
  let lastFrame = 0
  function draw() {
    const now = performance.now()
    if (lastFrame && now - lastFrame < (small || compact ? 30 : 15)) {
      frame = requestAnimationFrame(draw)
      return
    }
    lastFrame = now
    const tiny =
      scrollY > Math.max(705, Math.min(980, innerHeight * 0.96)) * 0.8 &&
      innerWidth >= 961 &&
      innerHeight >= 660
    if (tiny !== compact) {
      compact = tiny
      resize()
    }
    const a = location.search === '?poster' ? 0 : (performance.now() - start) * 0.00042
    x += (pointer.x - x) * 0.045
    y += (pointer.y - y) * 0.045
    obj.rotation.set(
      0.26 + 0.21 * Math.sin(a) + y * 0.38,
      -0.29 + 0.3 * Math.sin(0.75 * a) + x * 0.48,
      0.36 + 0.19 * Math.sin(a * 0.6),
    )
    renderer.render(scene, camera)
    if (location.search !== '?poster') frame = requestAnimationFrame(draw)
  }
  draw()
  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    geo.dispose()
    mat.dispose()
    renderer.dispose()
  }
}
