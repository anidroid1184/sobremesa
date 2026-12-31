// Toda la vajilla y la comida se modela con código: no hay archivos 3D ni fotos.
import * as T from '../lib/three.module.min.js';
import { CAPAS, VASOS, TOQUES, PLATOS } from './datos.js';
import { COCINA } from './cocina.js';

const { PI, sin, cos, min, max, abs, sqrt, floor } = Math, TAU = PI * 2;
export const V = (x, y, z) => new T.Vector3(x, y, z);
const mez = (a, b, t) => a + (b - a) * t;
export const azar = s => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
export const col = c => new T.Color(c);

// ---------- materiales ----------
export const loza = c => new T.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .7, clearcoatRoughness: .15, side: T.DoubleSide });
export const mate = (c, r = .7, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, ...o });
export const brillo = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, ...o });
export const vertices = (r = .75) => new T.MeshStandardMaterial({ vertexColors: true, roughness: r, side: T.DoubleSide });
const vidrio = () => new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .09, roughness: .03, clearcoat: 1, envMapIntensity: 2.4, side: T.DoubleSide, depthWrite: false });

export function malla(g, m, x = 0, y = 0, z = 0, sombra = true) {
  const o = new T.Mesh(g, m); o.position.set(x, y, z);
  o.castShadow = sombra; o.receiveShadow = true; return o;
}
export function grupo(...h) { const g = new T.Group(); h.forEach(x => g.add(x)); return g; }

// Superficie f(u,v,vector,color) -> malla de triángulos
export function superficie(f, nu, nv, conColor) {
  const p = [], c = [], ix = [], v = V(), k = new T.Color();
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    f(i / nu, j / nv, v, k); p.push(v.x, v.y, v.z); if (conColor) c.push(k.r, k.g, k.b);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; ix.push(a, d, b, b, d, e);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  if (conColor) g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setIndex(ix); g.computeVertexNormals(); return g;
}
export function caja(w, h, d, r = .06, s = 4) {
  const g = new T.BoxGeometry(w, h, d, s, s, s), p = g.attributes.position, n = g.attributes.normal, v = V(), q = V();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    q.set(T.MathUtils.clamp(v.x, -w / 2 + r, w / 2 - r), T.MathUtils.clamp(v.y, -h / 2 + r, h / 2 - r), T.MathUtils.clamp(v.z, -d / 2 + r, d / 2 - r));
    v.sub(q).normalize(); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
  }
  return g;
}
export const curva = pts => new T.SplineCurve(pts.map(p => new T.Vector2(...p)));
export const torno = (pts, n = 72) => new T.LatheGeometry(pts, n);
export function disco(r, h, b = .1, n = 56) { // cilindro de bordes redondos
  const q = [new T.Vector2(.0001, 0)];
  for (let i = 0; i <= 6; i++) { const a = -PI / 2 + i / 6 * PI / 2; q.push(new T.Vector2(r - b + cos(a) * b, b + sin(a) * b)); }
  for (let i = 0; i <= 6; i++) { const a = i / 6 * PI / 2; q.push(new T.Vector2(r - b + cos(a) * b, h - b + sin(a) * b)); }
  q.push(new T.Vector2(.0001, h)); return torno(q, n);
}

// ---------- arte latte ----------
export function dibujarArte(cx, s, cafe, leche) {
  cx.fillStyle = cafe; cx.fillRect(0, 0, s, s);
  const cora = (k, c) => {
    const y = s * .8; cx.fillStyle = c; cx.beginPath(); cx.moveTo(s / 2, y);
    cx.bezierCurveTo(s / 2 - .52 * s * k, y - .36 * s * k, s / 2 - .4 * s * k, y - .86 * s * k, s / 2, y - .62 * s * k);
    cx.bezierCurveTo(s / 2 + .4 * s * k, y - .86 * s * k, s / 2 + .52 * s * k, y - .36 * s * k, s / 2, y); cx.fill();
  };
  [[1.02, 1], [.9, 0], [.8, 1], [.68, 0], [.58, 1], [.45, 0], [.36, 1]].forEach(([k, w]) => cora(k, w ? leche : cafe));
}
const _arte = {};
function texArte(cafe = '#9a5426') {
  if (_arte[cafe]) return _arte[cafe];
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.filter = 'blur(1.5px)'; dibujarArte(x, 512, cafe, '#fff1dc');
  const t = _arte[cafe] = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { fija: true }; return t;
}

// ---------- vajilla ----------
const FORMAS = {
  taza:   { r: 1.18, y: 1.24, pl: 1.8, fuera: [[.52, .06], [.6, .1], [.92, .42], [1.12, .85], [1.18, 1.24]], dentro: [[0, .16], [.5, .19], [.86, .5], [1.05, .88], [1.12, 1.24]], asa: [1.03, .74, .34, .3] },
  tacita: { r: .82, y: 1.05, pl: 1.36, fuera: [[.42, .06], [.5, .1], [.7, .4], [.79, .75], [.82, 1.05]], dentro: [[0, .16], [.42, .19], [.64, .46], [.73, .78], [.76, 1.05]], asa: [.745, .62, .25, .25] },
  tarro:  { r: .98, y: 2, fuera: [[.8, 0], [.93, .1], [.98, .5], [.98, 1.4], [.98, 2]], dentro: [[0, .12], [.8, .15], [.9, .5], [.91, 1.4], [.91, 2]], asa: [.945, 1.02, .5, 0] },
  vaso:   { r: .92, y: 2.7, vid: 1, fuera: [[.68, 0], [.75, .06], [.8, .8], [.86, 1.8], [.92, 2.7]], dentro: [[0, .17], [.68, .19], [.75, .8], [.81, 1.8], [.87, 2.7]] },
  rocas:  { r: .98, y: 1.5, vid: 1, fuera: [[.82, 0], [.88, .06], [.93, .7], [.98, 1.5]], dentro: [[0, .2], [.8, .22], [.87, .7], [.93, 1.5]] },
  botella:{ r: .8, y: 2.85, vid: 1, tope: 2.05, fuera: [[.72, 0], [.78, .07], [.8, .7], [.8, 1.5], [.66, 1.95], [.36, 2.3], [.33, 2.85]], dentro: [[0, .1], [.7, .12], [.74, .7], [.74, 1.5], [.6, 1.93], [.31, 2.3], [.28, 2.85]] },
  llevar: { r: 1, y: 2.35, fuera: [[.7, 0], [.73, .04], [.86, 1.2], [1, 2.35]], dentro: [[0, .08], [.68, .1], [.81, 1.2], [.95, 2.35]] },
  coctel: { r: 1.2, y: 2.3, vid: 1, recto: 1, fuera: [[.75, 0], [.7, .05], [.1, .14], [.07, .3], [.07, 1.05], [1.2, 2.3]], dentro: [[0, 1.13], [.06, 1.17], [1.15, 2.3]] },
  chemex: { r: 1, y: 2.75, vid: 1, tope: 1.02, fuera: [[.86, 0], [.98, .1], [.95, .6], [.42, 1.45], [.5, 1.75], [1, 2.75]], dentro: [[0, .1], [.85, .12], [.9, .6], [.37, 1.45], [.45, 1.75], [.95, 2.75]] },
  copa:   { r: .84, y: 2.7, vid: 1, fuera: [[.7, 0], [.66, .06], [.16, .14], [.13, .4], [.35, .75], [.78, 1.25], [.88, 1.9], [.84, 2.7]], dentro: [[0, .8], [.3, .84], [.72, 1.28], [.83, 1.9], [.79, 2.7]] }
};
export function vajilla(k, c) {
  const f = FORMAS[k], pts = q => f.recto ? q.map(p => new T.Vector2(...p)) : curva(q).getPoints(36), fu = pts(f.fuera), de = pts(f.dentro);
  const borde = [new T.Vector2((f.r + de.at(-1).x) / 2, f.y + .035)];
  const g = new T.Group(), m = f.vid ? vidrio() : loza(c);
  const cuerpo = malla(torno([new T.Vector2(.0001, fu[0].y), ...fu, ...borde, ...[...de].reverse().map(p => new T.Vector2(max(p.x, .0001), p.y))]), m, 0, 0, 0, !f.vid);
  cuerpo.renderOrder = f.vid ? 5 : 0; g.add(cuerpo);
  if (f.vid) { // un aro nítido en la boca y otro en el fondo hacen leer el vidrio
    const aro = new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .55, roughness: .05 });
    const a = malla(new T.TorusGeometry((f.r + de.at(-1).x) / 2, .025, 8, 72), aro, 0, f.y + .01, 0, false); a.rotation.x = PI / 2; a.renderOrder = 6; g.add(a);
  }
  if (f.asa) { const [x, y, r, inc] = f.asa, a = malla(new T.TorusGeometry(r, .085, 14, 40, PI), m, x, y); a.rotation.z = -PI * .5 - inc; g.add(a); }
  if (k === 'llevar') g.add(malla(torno([[.785, .62], [.8, .62], [.925, 1.62], [.905, 1.62]].map(p => new T.Vector2(...p))), mate('#c79a68', .95)));
  if (k === 'chemex') { g.add(malla(torno([[.44, 1.22], [.58, 1.22], [.5, 1.46], [.62, 1.78], [.48, 1.78]].map(p => new T.Vector2(...p))), mate('#a8672f', .7))); const n = malla(new T.SphereGeometry(.09, 16, 12), mate('#5b3315'), 0, 1.46, .55); g.add(n); }
  let alza = 0;
  if (f.pl) {
    const p = curva([[0, .03], [f.pl * .42, .03], [f.pl * .8, .13], [f.pl, .25]]).getPoints(24), q = [...p].reverse().map(v => new T.Vector2(max(v.x - .01, .0001), v.y + .05));
    alza = .06; g.children.forEach(o => o.position.y += alza);
    g.add(malla(torno([...p, ...q]), m));
  }
  const ri = y => { y -= alza; for (let i = 1; i < de.length; i++) if (y <= de[i].y) { const a = de[i - 1], b = de[i]; return mez(a.x, b.x, max(0, (y - a.y) / (b.y - a.y || 1))); } return de.at(-1).x; };
  return { g, ri, piso: de[0].y + alza + .015, boca: f.y + alza, r: f.pl || f.r + (f.asa ? .35 : 0), rb: f.r, vid: !!f.vid, tope: f.tope, k };
}
function plato(r = 1.9, c = '#ffffff') {
  const p = curva([[0, .02], [r * .55, .02], [r * .78, .1], [r, .2]]).getPoints(26), q = [...p].reverse().map(v => new T.Vector2(max(v.x - .01, .0001), v.y + .06));
  return malla(torno([...p, ...q]), loza(c));
}

function liquido(k, ya, yb, ri, sig, conArte) {
  const L = CAPAS[k], h = yb - ya, a = L.a ?? 1, N = 16, A = col(L.c), B = sig ? col(CAPAS[sig].c) : A;
  const m = (o = {}) => new T.MeshPhysicalMaterial({ roughness: .3, clearcoat: .35, clearcoatRoughness: .1, envMapIntensity: .55, transparent: a < 1, opacity: a, ...o });
  // El borde superior se funde con la capa siguiente
  const lado = superficie((u, v, p, c) => { const y = ya + h * v, r = max(.01, ri(y) - .012), t = u * TAU; p.set(sin(t) * r, h * v, cos(t) * r); c.copy(A).lerp(B, .55 * T.MathUtils.smoothstep(v, .72, 1)); }, 60, N, true);
  const g = new T.Group(), s = malla(lado, m({ vertexColors: true, side: T.DoubleSide })); g.add(s);
  const tapa = (y, arr) => {
    const r = max(.01, ri(ya + y) - .012), o = malla(new T.CircleGeometry(r, 60), arr && conArte ? m({ map: texArte(conArte) }) : m({ color: arr ? A : L.c }));
    o.rotation.x = arr ? -PI / 2 : PI / 2; o.position.y = y; g.add(o); if (a < 1) o.renderOrder = 2;
  };
  tapa(h, true); tapa(0, false); if (a < 1) s.renderOrder = 2;
  return g;
}

// ---------- toques finales ----------
const _granoG = (() => { let g; return () => g ??= (() => {
  const s = new T.SphereGeometry(1, 20, 14), p = s.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0) y = y * .75 - .5 * Math.exp(-((x + .12 * sin(z * 3)) ** 2) * 60); p.setXYZ(i, x * .72, y * .5, z); }
  s.computeVertexNormals(); s.userData = { fija: true }; return s; })(); })();
export const grano = (e = .17) => { const o = malla(_granoG(), brillo('#4a210f', { roughness: .4 })); o.scale.setScalar(e); return o; };
export function hoja(e = .4, c = '#3f9a3a') {
  const g = superficie((u, v, p) => { const w = sin(PI * v ** .8) * .42, x = (u - .5) * 2; p.set(x * w, .16 * abs(x) * w + .12 * sin(v * PI) + .02 * sin(v * 40) * (1 - abs(x)), v); }, 8, 24);
  const o = malla(g, mate(c, .55, { side: T.DoubleSide })); o.scale.setScalar(e); return o;
}
export const arandano = (e = .15) => grupo(malla(new T.SphereGeometry(e, 20, 14), mate('#33407e', .5)), malla(new T.TorusGeometry(e * .32, e * .13, 6, 5), mate('#1d2550', .6), 0, e * .95, 0)).rotateX(.3);
export function frambuesa(e = .19) {
  const g = new T.Group(), s = new T.SphereGeometry(e * .3, 10, 8), m = brillo('#d81e4a', { roughness: .4 });
  for (let j = 0; j < 5; j++) for (let i = 0, n = [6, 8, 8, 6, 3][j]; i < n; i++) { const a = i / n * TAU + j * .4, r = e * [.62, .78, .7, .48, .18][j]; g.add(malla(s, m, cos(a) * r, e * (j * .32 - .3), sin(a) * r)); }
  return g;
}
export function motas(n, r, yf, c, e, sem = 7) { // polvos y chispas, en una sola llamada de dibujo
  const colores = [].concat(c), R = azar(sem), o = new T.InstancedMesh(colores.length > 1 ? new T.CapsuleGeometry(.024, .1, 3, 8) : new T.TetrahedronGeometry(1), mate('#ffffff', .6), n), d = new T.Object3D();
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, q = sqrt(R()) * r, x = cos(a) * q, z = sin(a) * q; d.position.set(x, yf(x, z), z); d.rotation.set(colores.length > 1 ? PI / 2 : R() * 6, R() * 6, R() * 6);
    d.scale.setScalar(colores.length > 1 ? 1 : e * (.5 + R())); d.updateMatrix(); o.setMatrixAt(i, d.matrix); o.setColorAt(i, col(colores[i % colores.length]));
  }
  o.frustumCulled = false; return o;
}
const _rod = {};
function texRodaja(c, pulpa) {
  if (_rod[c]) return _rod[c];
  const e = document.createElement('canvas'); e.width = e.height = 256; const x = e.getContext('2d'); x.translate(128, 128);
  x.fillStyle = c; x.beginPath(); x.arc(0, 0, 128, 0, 7); x.fill(); x.fillStyle = '#fff6da'; x.beginPath(); x.arc(0, 0, 114, 0, 7); x.fill();
  x.fillStyle = pulpa; for (let i = 0; i < 9; i++) { x.save(); x.rotate(i / 9 * TAU); x.beginPath(); x.moveTo(0, -12); x.lineTo(-30, -92); x.quadraticCurveTo(0, -116, 30, -92); x.closePath(); x.fill(); x.restore(); }
  const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.userData = { fija: true }; return _rod[c] = t;
}
export function rodaja(c, pulpa) {
  const cara = brillo('#fff', { map: texRodaja(c, pulpa) }); return malla(new T.CylinderGeometry(.5, .5, .09, 48), [mate(c, .5), cara, cara]);
}
function crema(r) {
  const h = r * 1.5;
  return malla(superficie((u, v, p) => { const t = u * TAU, R = r * (1 - v) ** .72 * (1 + .1 * abs(sin(v * PI * 3.6))) * (1 + .13 * cos(6 * (t + v * 3.4))); p.set(sin(t) * R, h * v ** .9, cos(t) * R); }, 96, 60), mate('#fffaf0', .5, { side: T.DoubleSide }));
}
function toque(k, r, alto, ctx) {
  const R = azar(k.length * 97 + 11), g = new T.Group(), pon = (o, a, q, y = 0) => { o.position.set(cos(a) * q, y, sin(a) * q); g.add(o); return o; };
  const y = (x, z) => alto ? alto(x, z) : 0, eh = min(1.1, max(.4, r / .8));
  switch (k) {
    case 'crema': g.add(crema(r * .98)); break;
    case 'hielo': for (let i = 0; i < 4; i++) { const o = pon(malla(caja(.52 * eh, .52 * eh, .52 * eh, .08 * eh), new T.MeshPhysicalMaterial({ color: '#f2fbff', transparent: true, opacity: .55, roughness: .08, clearcoat: 1, envMapIntensity: 1.8 })), i * 1.6 + .4, r * .47, .08 + .07 * (i % 2)); o.rotation.set(.3 * i, i * .9, .25); o.renderOrder = 3; } break;
    case 'malvavisco': for (let i = 0; i < 6; i++) { const o = pon(malla(disco(.21, .3, .08, 24), mate(i % 3 ? '#fffaf4' : '#ffc4d2', .8)), i ? i * TAU / 5 : 0, i ? r * .55 : 0, i ? 0 : .14); o.rotation.set(R() - .5, R() * 3, R() - .5); } break;
    case 'hilo': { const pts = []; for (let i = 0; i <= 70; i++) { const t = i / 70, a = t * TAU * 3.2, q = r * (ctx.crema ? .97 * (1 - t) ** .8 : .8 * (1 - t * .8)); pts.push(V(cos(a) * q, ctx.crema ? r * 1.5 * t ** .93 + .03 : .02, sin(a) * q)); } g.add(malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 200, .035, 8), brillo('#b85d10'))); break; }
    case 'pitillo': { const L = 3.3, c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#e5301f'; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.lineTo(64, 32); x.lineTo(32, 0); x.fill(); x.beginPath(); x.moveTo(0, 32); x.lineTo(32, 64); x.lineTo(0, 64); x.fill();
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 9); g.add(malla(new T.CylinderGeometry(.075, .075, L, 18, 1, true), mate('#fff', .5, { map: t, side: T.DoubleSide }), 0, L / 2, 0)); break; }
    case 'naranja': g.add(rodaja('#ff8a00', '#ffb02e')); break;
    case 'limon': g.add(rodaja('#8cc63f', '#d9ec7c')); break;
    case 'rama': for (const s of [-1, 1]) { const o = malla(new T.CylinderGeometry(.085, .085, 2.1, 14, 1, true), mate('#8a4a20', .85, { side: T.DoubleSide }), s * .08, 1.05, 0); g.add(o); } break;
    case 'polvo': case 'cacao': case 'azucar': { const c = { polvo: '#a5521a', cacao: '#3f1a0d', azucar: '#ffffff' }[k]; const cre = ctx.crema && r * 1.45; g.add(motas(k === 'azucar' ? 420 : 170, r * (cre ? .6 : .8), (x, z) => cre ? cre * (1 - Math.hypot(x, z) / r) + .06 : y(x, z) + .012, c, .02)); break; }
    case 'chispas': g.add(motas(130, r, (x, z) => y(x, z) + .02, ['#ffffff', '#ffd84d', '#3d6ae8', '#e5301f', '#36b37e'], 1)); break;
    case 'coco': case 'pistacho': { const cre = ctx.crema && r * 1.45; g.add(motas(k === 'coco' ? 150 : 110, r * (cre ? .6 : .85), (x, z) => (cre ? cre * (1 - Math.hypot(x, z) / r) + .05 : y(x, z)) + .015, k === 'coco' ? '#ffffff' : '#9bb552', k === 'coco' ? .032 : .042, 19)); break; }
    case 'gotas': for (let i = 0; i < 16; i++) { const a = i * 2.4, q = r * .88 * sqrt((i + .4) / 16), o = pon(malla(new T.ConeGeometry(.075, .12, 14), brillo('#35160b')), a, q); o.position.y = y(o.position.x, o.position.z) + .05 + (ctx.crema ? r * 1.4 * (1 - q / r) : 0); } break;
    case 'palillo': { g.add(malla(new T.CylinderGeometry(.025, .025, 1.5, 8), mate('#d9b27a'), 0, .3, 0), malla(new T.SphereGeometry(.2, 20, 14), brillo('#7d8f2e', { roughness: .35 }), 0, .5, 0), malla(new T.SphereGeometry(.07, 12, 8), brillo('#d8332a'), .19, .5, .02)); const e = malla(new T.SphereGeometry(.06, 12, 8), mate('#e5301f'), 0, 1.08, 0); g.add(e); g.position.set(0, y(0, 0), 0); break; }
    case 'fresa': { const s = malla(superficie((u, v, p) => { const t = u * TAU, q = .3 * sqrt(max(0, sin(PI * v ** .72))) * (1 - .15 * v); p.set(sin(t) * q, .3 - v * .68, cos(t) * q); }, 28, 20), brillo('#e0243b', { roughness: .35, side: T.DoubleSide })); g.add(s); for (let i = 0; i < 26; i++) { const v = .15 + .75 * (i / 26), t = i * 2.4, q = .3 * sqrt(sin(PI * v ** .72)) * (1 - .15 * v); const e = malla(new T.SphereGeometry(.014, 6, 5), mate('#ffd98a'), sin(t) * q, .3 - v * .68, cos(t) * q, false); g.add(e); } for (let i = 0; i < 5; i++) { const h = hoja(.24); h.position.y = .29; h.rotation.set(-.1, i * TAU / 5, 0, 'YXZ'); g.add(h); } break; }
    case 'barquillo': { const o = malla(new T.CylinderGeometry(.13, .13, 2.2, 20, 1, true), mate('#d99a4e', .8, { side: T.DoubleSide }), 0, 1.1, 0); g.add(o); for (let i = 0; i < 9; i++) { const a = malla(new T.TorusGeometry(.133, .014, 6, 24), mate('#7a3f17'), 0, .2 + i * .24, 0, false); a.rotation.set(PI / 2 + .35, 0, 0); g.add(a); } break; }
    case 'granos': for (let i = 0; i < 3; i++) { const o = pon(grano(.13), i * TAU / 3 + .4, r * .2); o.position.y = y(o.position.x, o.position.z) + .05 + (ctx.crema ? r * 1.1 : 0); o.rotation.y = i * 2; } break;
    case 'menta': for (let i = 0; i < 4; i++) { const o = hoja(.42); const X = ctx.mx ?? 0, Z = ctx.mz ?? 0; o.position.set(X, y(X, Z) + .06 + (ctx.crema ? r * 1.4 : 0), Z); o.rotation.set(-.55, i * TAU / 4 + .4, 0, 'YXZ'); g.add(o); } break;
    case 'bayas': for (let i = 0; i < 7; i++) { const o = i % 2 ? arandano() : frambuesa(), a = i * 2.4 + 1, q = r * .62 * sqrt((i + .3) / 7); pon(o, a, q); o.position.y = y(o.position.x, o.position.z) + .12 + (ctx.crema ? r * .9 : 0); } break;
    case 'almendra': for (let i = 0; i < 20; i++) { const a = R() * TAU, q = sqrt(R()) * r * .9, o = malla(new T.SphereGeometry(.17, 12, 8), mate(i % 3 ? '#f7dfb4' : '#e4b878', .7)); o.scale.set(1, .13, .62); pon(o, a, q); o.position.y = y(o.position.x, o.position.z) + .035; o.rotation.set((R() - .5) * .9, R() * 6, (R() - .5) * .9); } break;
  }
  return g;
}

// ---------- platos ----------
const ARCO = 1.75, gordo = s => .6 * max(0, 1 - s ** 1.9) ** .8 + .09;
function panCroissant() {
  const dor = col('#e8a044'), osc = col('#8f4312'), cla = col('#ffd68c');
  const g = superficie((u, v, p, c) => {
    const s = u * 2 - 1, a = s * ARCO, k = abs(s) * 4.6 + .5, fr = k - floor(k), rr = gordo(abs(s)), t = v * TAU, R = 1.1;
    const q = rr * (1 + .2 * (1 - fr) ** 1.4 - .1), n = cos(t) * q, y = sin(t) * q * .92;
    p.set(sin(a) * (R + n), max(y, -rr * .62) + .47, cos(a) * (R + n) - .5);
    c.copy(cla).lerp(dor, min(1, (1 - fr) * 1.8)).lerp(osc, max(0, sin(t)) * .5 * (1 - fr) + .13 * sin(t * 9 + u * 60) ** 2);
  }, 200, 40, true);
  return malla(g, vertices(.42));
}
export function escurrido(perfil, largo, mat, grueso = .07) { // salsa que cae por un borde con goteo irregular
  return malla(superficie((u, v, p) => { const t = u * TAU, L = largo(t), s = v * L, [r, y, nr, ny] = perfil(s), h = grueso * sqrt(max(0, 1 - v ** 8)); p.set(sin(t) * (r + nr * h), y + ny * h, cos(t) * (r + nr * h)); }, 120, 36), mat);
}
export const formaPan = e => { const s = new T.Shape(); s.moveTo(-.95 * e, -.95 * e); s.quadraticCurveTo(0, -1.05 * e, .95 * e, -.95 * e); s.bezierCurveTo(1.05 * e, -.3 * e, .95 * e, .1 * e, 1.05 * e, .35 * e); s.bezierCurveTo(1.5 * e, 1.15 * e, .55 * e, 1.3 * e, 0, 1.25 * e); s.bezierCurveTo(-.55 * e, 1.3 * e, -1.5 * e, 1.15 * e, -1.05 * e, .35 * e); s.bezierCurveTo(-.95 * e, .1 * e, -1.05 * e, -.3 * e, -.95 * e, -.95 * e); return s; };
export function lonja(s, h, m, b = .06) { const g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 24 }); g.rotateX(-PI / 2); g.translate(0, b, 0); return malla(g, m); }

function hacerPlato(it) {
  const P = [], pieza = (o, n, d, caja) => { P.push({ o, n, d }); return o; };
  const base = plato(it.base === 'pancakes' ? 2 : 1.85, it.loza), g0 = .08; pieza(base, null);
  let r = 1, y = () => .5, ctx = {}, en = V();
  const pon = (o, h = 0) => { o.position.y += g0 + h; return o; };
  switch (it.base) {
    case 'croissant': {
      pieza(pon(panCroissant()), 'Croissant', 'Masa hojaldrada con mantequilla');
      r = .95; y = (x, z) => { const Z = z + .5, d = Math.hypot(x, Z) - 1.1, a = abs(Math.atan2(x, Z)) / ARCO, rr = gordo(min(1, a)); return g0 + .47 + .92 * sqrt(max(0, rr * rr - d * d)) * 1.03; };
      ctx.arco = true; break; }
    case 'cheesecake': {
      const cu = (R, x0) => { const s = new T.Shape(), a = .36; s.moveTo(x0, 0); s.lineTo(x0 + cos(a) * R, sin(a) * R); s.absarc(x0, 0, R, a, -a, true); s.lineTo(x0, 0); return s; };
      pieza(pon(lonja(cu(2.75, -1.55), .28, mate('#a8642c', .95), .03)), 'Base de galleta', 'Con mantequilla');
      pieza(pon(lonja(cu(2.72, -1.53), .92, mate('#fff0cf', .55), .05), .28), 'Queso crema', 'Horneado lento');
      const j = pon(lonja(cu(2.6, -1.46), .15, brillo(it.salsa), .06), 1.2); pieza(j, 'Mermelada', 'La cubierta');
      P.slice(1).forEach(q => q.o.rotation.y = .55); r = .62; y = () => g0 + 1.35; en.set(.42, 0, -.26); ctx = { mx: -.55, mz: .3 }; break; }
    case 'pancakes': {
      const A = col('#f6d596'), B = col('#b9691f'), h = .3;
      for (let i = 0; i < 3; i++) {
        const R = 1.3 - i * .05, G = disco(R, h, .13), p = G.attributes.position, c = [], k = new T.Color();
        for (let j = 0; j < p.count; j++) { const q = Math.hypot(p.getX(j), p.getZ(j)); k.copy(A).lerp(B, T.MathUtils.smoothstep(abs(p.getY(j) / h - .5), .3, .5) * (q > R - .06 ? .5 : 1)); c.push(k.r, k.g, k.b); }
        G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = pon(malla(G, vertices(.8)), i * (h - .01)); o.position.x = [0, .05, -.03][i]; o.position.z = [0, -.04, .02][i]; pieza(o, i == 1 ? 'Tres pancakes' : null, 'Hechos en plancha');
      }
      const t = 3 * (h - .01), R = 1.2;
      const s = pon(escurrido(s => s < R - .1 ? [s, 0, 0, 1] : [min(R, R - .1 + (s - R + .1)) + .01, -max(0, s - R + .02), .8, .4], a => 1.12 + .38 * max(0, sin(a * 3 + .6)) ** 2 + .28 * max(0, sin(a * 5 + 2)) ** 3, brillo(it.salsa, { transparent: true, opacity: .93, side: T.DoubleSide })), t); pieza(s, 'Sirope', 'Tibio, recién vertido');
      const m = pon(malla(caja(.42, .17, .42, .05), brillo('#ffe27a', { roughness: .4 })), t + .13); m.position.x = -.45; m.rotation.y = .5; pieza(m, 'Mantequilla', 'Una nuez');
      r = .85; y = () => g0 + t + .05; en.set(.3, 0, .1); break; }
    case 'dona': {
      const t = .52, R = 1.03, esc = .84;
      const G = new T.TorusGeometry(R, t, 32, 80); G.rotateX(PI / 2); G.scale(1, esc, 1); pieza(pon(malla(G, mate('#d98d3f', .75)), t * esc), 'Masa', 'Frita y esponjosa');
      const gl = superficie((u, v, p) => { const a = u * TAU, i = -.25 - .2 * sin(a * 6), f = PI + .1 + .22 * sin(a * 5 + 1) + .12 * sin(a * 9), q = mez(f, i, v), k = t + .055 * sqrt(max(0, 1 - abs(v * 2 - 1) ** 10)); p.set(sin(a) * (R + cos(q) * k), sin(q) * k * esc, cos(a) * (R + cos(q) * k)); }, 140, 30);
      pieza(pon(malla(gl, brillo(it.salsa, { side: T.DoubleSide })), t * esc), 'Glaseado', 'Todavía brillante');
      r = 1.36; y = (x, z) => { const d = Math.hypot(x, z) - R; return g0 + t * esc + esc * sqrt(max(0, (t + .05) ** 2 - d * d)); }; ctx = { dona: R, mx: 0, mz: R }; break; }
    case 'tostada': {
      const giro = o => { o.rotation.y = .35; return o; };
      pieza(giro(pon(lonja(formaPan(1.02), .32, [mate('#eac07c', .9), mate('#a55b22', .8)], .05))), 'Pan de masa madre', 'Tostado por los dos lados');
      const a = lonja(formaPan(.88), .2, mate(it.salsa, .6), .08), p = a.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .1) p.setY(i, p.getY(i) + .05 * sin(p.getX(i) * 9) * cos(p.getZ(i) * 8 + p.getX(i) * 4)); a.geometry.computeVertexNormals();
      pieza(giro(pon(a, .32)), 'Untable', 'Machacado a mano');
      const cl = malla(superficie((u, v, q) => { const t = u * TAU, R = .72 * (1 + .1 * sin(t * 3 + 1) + .07 * sin(t * 5)); q.set(sin(t) * R * v, .13 * sqrt(max(0, 1 - v ** 5)), cos(t) * R * v); }, 60, 16), brillo('#fffdf6', { roughness: .35, side: T.DoubleSide }));
      const ye = malla(new T.SphereGeometry(.3, 32, 16, 0, TAU, 0, PI / 2), brillo('#ffab0a'), .03, .11, 0); ye.scale.y = .75; const hu = pon(grupo(cl, ye), .55); hu.position.x = .08; pieza(hu, 'Huevo', 'De yema blanda');
      r = .85; y = () => g0 + .57; ctx = { mx: -.5, mz: .6 }; break; }
    case 'galleta': {
      const G = disco(1.35, .34, .16, 90), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z); if (p.getY(i) > .1) p.setY(i, p.getY(i) + .06 * sin(x * 5 + 1) * cos(z * 6) + .07 * (1 - q / 1.35)); p.setX(i, x * (1 + .03 * sin(z * 5))); } G.computeVertexNormals();
      pieza(pon(malla(G, mate('#cf8b43', .9))), 'Galleta', 'Crujiente afuera, suave adentro');
      const R = azar(23), ch = new T.Group(); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = 1.12 * sqrt((i + .4) / 15), o = malla(caja(.24, .18, .22, .05), brillo('#3a170b', { roughness: .4 }), cos(a) * q, .36, sin(a) * q); o.rotation.set(R() * .7, R() * 6, R() * .7); ch.add(o); } pieza(pon(ch), 'Trozos de chocolate', 'Medio derretidos');
      r = 1.1; y = () => g0 + .4; break; }
  }
  if (COCINA[it.base]) { const q = COCINA[it.base](it, pieza, pon, base); r = q.r; y = (x, z) => g0 + q.y(x, z); ctx = q.ctx || {}; if (q.en) en.set(...q.en); }
  for (const k of it.tops) {
    if (TOQUES[k]?.d === 'bebida') continue;
    let o;
    if (ctx.dona || ctx.arco) { // se reparten sobre el anillo o el arco, no sobre un disco
      const q = toque(k, r, y, ctx); q.traverse(m => {
        if (m.isInstancedMesh) { const M = new T.Matrix4(), R = azar(5), e = V(); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); aro(R, e); M.setPosition(e); m.setMatrixAt(i, M); } }
        else if (m.parent === q && k !== 'menta') { aro(azar(q.children.indexOf(m) * 31 + 17), m.position); m.position.y += .03; }
      }); o = q;
    } else { o = toque(k, r, y, ctx); o.position.add(en); }
    pieza(o, TOQUES[k].n, '');
  }
  if (ctx.arco) P.slice(1).forEach(q => q.o.rotation.y = 2.55);
  function aro(R, v) { R(); R(); const a = ctx.dona ? R() * TAU : (R() * 2 - 1) * 1.15, w = ctx.dona ? .42 : .38 * (1 - abs(a) / 1.7), q = (ctx.dona || 1.1) + (R() * 2 - 1) * w, x = sin(a) * q, z = cos(a) * q - (ctx.dona ? 0 : .5); v.set(x, y(x, z) + .012, z); }
  return P;
}

function hacerBebida(it) {
  const j = vajilla(it.v, it.loza), P = [{ o: j.g, n: null }], tot = it.capas.reduce((s, c) => s + c[1], 0);
  const cre = it.tops.includes('crema'), lleno = j.tope ?? j.boca - (cre ? .1 : j.vid ? .32 : .16);
  const hay = k => it.capas.some(c => c[0] === k), tono = hay('matcha') ? '#6f9427' : hay('tepapa') ? '#8f6cc4' : hay('chai') ? '#a5622c' : hay('espresso') || hay('tinto') ? '#9a5426' : '#6b3018';
  let y = j.piso; const H = lleno - y;
  if (it.tops.includes('boba')) { const g = new T.Group(), R = azar(41), m = brillo('#24100b'), s = new T.SphereGeometry(.105, 16, 12); for (let i = 0; i < 26; i++) { const Y = y + .1 + (i % 3) * .17, q = max(.05, j.ri(Y) - .1), a = i * 2.4 + R(); g.add(malla(s, m, cos(a) * q, Y, sin(a) * q)); } P.push({ o: g, n: TOQUES.boba.n, d: '', fondo: 1 }); }
  it.capas.forEach(([k, n], i) => {
    const h = H * n / tot, g = liquido(k, y, y + h, j.ri, it.capas[i + 1]?.[0], it.tops.includes('arte') && i === it.capas.length - 1 && tono);
    g.position.y = y; P.push({ o: g, n: CAPAS[k].n, d: `${Math.round(VASOS[it.v].ml * n / tot / 5) * 5} ml`, liq: true, h, c: CAPAS[k].c }); y += h;
  });
  const r = j.ri(lleno) - .05;
  for (const k of it.tops) {
    if (k === 'arte' || k === 'boba' || TOQUES[k]?.d === 'plato') continue;
    const o = toque(k, r, null, { crema: cre, mx: .1, mz: .15 }); let lado = 0;
    o.position.y = lleno;
    if (k === 'pitillo' || k === 'rama' || k === 'barquillo') { o.position.set(-r * .35, j.vid ? j.piso + .05 : lleno - .9, -r * .35); o.rotation.set(-.09, 0, k === 'rama' ? .3 : .16); lado = 1; }
    if (k === 'fresa') { o.position.set(-j.rb * .8, j.boca + .02, .32); o.rotation.z = .5; lado = -1; }
    if (k === 'naranja' || k === 'limon') { const s = k === 'limon' ? 1 : -1; o.rotation.set(PI / 2, 0, 0); o.rotation.z = s * .5; o.position.set(s * j.rb * .82, j.boca + .12, .3); lado = -1; }
    P.push({ o, n: TOQUES[k].n, d: '', lado });
  }
  if (it.v === 'llevar' && !cre && !it.tops.includes('arte')) { const w = mate('#fffaf3', .45, { side: T.DoubleSide }), t = grupo(malla(torno([[.0001, .16], [.78, .16], [.84, .3], [.94, .3], [.97, .14], [1.05, .1], [1.06, -.06], [1, -.06]].map(p => new T.Vector2(...p))), w), malla(caja(.26, .03, .1, .012), mate('#3b1a14'), 0, .3, .82)); t.position.y = j.boca; P.push({ o: t, n: 'Tapa', d: 'Lista para llevar' }); }
  if (it.v === 'botella' && !it.tops.length) { const t = malla(disco(.36, .24, .05, 32), mate('#c98f55', .9)); t.position.y = j.boca - .04; P.push({ o: t, n: 'Corcho', d: '' }); }
  return P;
}

// Devuelve un grupo con piezas ordenadas de abajo hacia arriba, listo para servirse y para abrirse
export function construir(it) {
  const P = it.tipo === 'plato' ? hacerPlato(it) : hacerBebida(it), g = new T.Group(), cj = new T.Box3(), t = V();
  let cur = 0, sep = it.tipo === 'plato' ? .42 : .3;
  P.forEach((p, i) => {
    g.add(p.o); p.o.updateMatrixWorld(true); cj.setFromObject(p.o); p.y0 = p.o.position.y; p.x0 = p.o.position.x; p.lo = cj.min.y; p.hi = cj.max.y; p.r = max(.4, (cj.max.x - cj.min.x) / 2); p.mid = cj.getCenter(V());
    p.off = 0; p.p = 1;
    if (!i) cur = p.hi;
    else if (!p.lado) { p.off = cur + sep - p.lo; cur = p.hi + p.off; }
  });
  cj.setFromObject(g); cj.getSize(t);
  g.userData = { P, w: max(-cj.min.x, cj.max.x, -cj.min.z, cj.max.z) * 2, h: cj.max.y, hx: max(cur, cj.max.y), suelta: P.some(p => p.lado), caliente: it.tipo === 'bebida' && it.cat === 'caliente', boca: P[0].hi };
  return g;
}
export function posar(g, ex) {
  for (const p of g.userData.P) {
    p.o.position.y = p.y0 + p.off * ex; p.o.position.x = p.x0 + (p.lado ? (p.lado > 0 ? -1.5 : 1.3) * ex : 0);
    if (p === g.userData.P[0]) continue;
    p.o.visible = p.p > .001;
    if (p.liq) p.o.scale.y = max(p.p, .001); else p.o.position.y += (1 - p.p) * 3.2;
  }
}
export function botar(g) { g.traverse(o => { if (o.isMesh) { if (!o.geometry.userData?.fija) o.geometry.dispose(); [].concat(o.material).forEach(m => { if (m.map && !m.map.userData?.fija) m.map.dispose(); m.dispose(); }); } }); g.removeFromParent(); }
