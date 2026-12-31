// Simulación de fluidos en la GPU (advección + proyección de presión) para revolver el latte con el dedo.
import * as T from '../lib/three.module.min.js';
import { dibujarArte } from './modelos.js';

const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const F = {
  mover: 'uniform sampler2D v,q;uniform float dt,d;void main(){vec2 p=u-dt*texture2D(v,u).xy;gl_FragColor=texture2D(q,p)*d;}',
  empujar: 'uniform sampler2D q;uniform vec2 p,f;uniform float r,giro,dt;void main(){vec2 c=u-.5;vec4 a=texture2D(q,u);vec2 e=u-p;a.xy+=f*exp(-dot(e,e)/r);a.xy+=giro*dt*vec2(-c.y,c.x);gl_FragColor=a;}',
  diver: 'uniform sampler2D v;uniform float t;void main(){float a=texture2D(v,u-vec2(t,0.)).x,b=texture2D(v,u+vec2(t,0.)).x,c=texture2D(v,u-vec2(0.,t)).y,d=texture2D(v,u+vec2(0.,t)).y;gl_FragColor=vec4(.5*(b-a+d-c));}',
  presion: 'uniform sampler2D q,v;uniform float t;void main(){float s=texture2D(q,u-vec2(t,0.)).x+texture2D(q,u+vec2(t,0.)).x+texture2D(q,u-vec2(0.,t)).x+texture2D(q,u+vec2(0.,t)).x;gl_FragColor=vec4((s-texture2D(v,u).x)*.25);}',
  restar: 'uniform sampler2D q,v;uniform float t;void main(){vec2 g=.5*vec2(texture2D(q,u+vec2(t,0.)).x-texture2D(q,u-vec2(t,0.)).x,texture2D(q,u+vec2(0.,t)).x-texture2D(q,u-vec2(0.,t)).x);float m=1.-smoothstep(.46,.5,length(u-.5));gl_FragColor=vec4((texture2D(v,u).xy-g)*m,0.,1.);}',
  volver: 'uniform sampler2D q,v;uniform float k;void main(){gl_FragColor=mix(texture2D(q,u),texture2D(v,u),k);}',
  pintar: `uniform sampler2D q;uniform float t;void main(){float m=texture2D(q,u).x,r=length(u-.5)*2.;
    float l=texture2D(q,u+vec2(-t,t)*1.5).x-texture2D(q,u+vec2(t,-t)*1.5).x;
    vec3 c=mix(vec3(.19,.055,.014),vec3(.42,.155,.045),smoothstep(0.,.35,m));c=mix(c,vec3(1.,.83,.63),smoothstep(.25,.85,m));
    c*=1.-.35*smoothstep(.86,1.,r);c+=l*.13;gl_FragColor=vec4(max(c,0.),1.);}`
};
export function crearFluido(gl, N = 128, D = 512) {
  const op = { type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
  const par = n => ({ a: new T.WebGLRenderTarget(n, n, op), b: new T.WebGLRenderTarget(n, n, op) });
  const vel = par(N), pre = par(N), tin = par(D), div = new T.WebGLRenderTarget(N, N, op), sal = new T.WebGLRenderTarget(D, D, op);
  const M = {}; for (const k in F) M[k] = new T.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;' + F[k], uniforms: Object.fromEntries([...F[k].matchAll(/uniform (\w+) ([\w,]+);/g)].flatMap(m => m[2].split(',').map(n => [n, { value: m[1] === 'vec2' ? new T.Vector2() : m[1] === 'float' ? 0 : null }]))), depthTest: false, depthWrite: false });
  const cam = new T.Camera(), qd = new T.Mesh(new T.PlaneGeometry(2, 2)), es = new T.Scene().add(qd); qd.frustumCulled = false;
  const paso = (k, u, dst) => { for (const n in u) M[k].uniforms[n].value = u[n]; qd.material = M[k]; gl.setRenderTarget(dst); gl.render(es, cam); };
  const doble = (k, u, p) => { paso(k, { ...u, q: p.a.texture }, p.b); [p.a, p.b] = [p.b, p.a]; };
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.filter = 'blur(2px)'; dibujarArte(x, 512, '#000', '#fff');
  const arte = new T.CanvasTexture(c);
  let quieto = 9, golpes = [];
  const api = {
    textura: sal.texture, giro: 0,
    reiniciar() { doble('volver', { v: arte, k: 1 }, tin); [vel.a, pre.a].forEach(t => { gl.setRenderTarget(t); gl.clear(); }); gl.setRenderTarget(null); quieto = 9; },
    revolver(px, py, fx, fy) { golpes.push([px, py, fx, fy]); quieto = 0; },
    paso(dt) {
      dt = min(dt, .033); quieto += dt;
      doble('mover', { v: vel.a.texture, dt, d: Math.exp(-dt * .9) }, vel);
      if (!golpes.length) golpes.push([.5, .5, 0, 0]);
      golpes.splice(0, 6).forEach(([a, b, f, g], i) => doble('empujar', { p: new T.Vector2(a, b), f: new T.Vector2(f, g), r: .0035, giro: i ? 0 : api.giro, dt }, vel));
      paso('diver', { v: vel.a.texture, t: 1 / N }, div);
      for (let i = 0; i < 14; i++) doble('presion', { v: div.texture, t: 1 / N }, pre);
      paso('restar', { q: pre.a.texture, v: vel.a.texture, t: 1 / N }, vel.b);[vel.a, vel.b] = [vel.b, vel.a];
      doble('mover', { v: vel.a.texture, dt, d: 1 }, tin);
      if (quieto > 5) doble('volver', { v: arte, k: min(1, dt * .9) }, tin); // el dibujo reaparece solo
      paso('pintar', { q: tin.a.texture, t: 1 / D }, sal); gl.setRenderTarget(null);
    }
  };
  const { min } = Math;
  doble('volver', { v: arte, k: 1 }, tin);
  // Los dos búferes de presión y velocidad arrancan en cero
  gl.setClearColor(0, 0); [vel.a, vel.b, pre.a, pre.b].forEach(t => { gl.setRenderTarget(t); gl.clear(); }); gl.setRenderTarget(null);
  return api;
}
