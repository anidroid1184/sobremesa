// Segunda tanda de platos: sándwiches que se arman por capas, panadería, dulces y desayunos.
import * as T from '../lib/three.module.min.js';
import { PANES, RELLENOS } from './datos.js';
import { V, malla, grupo, mate, brillo, loza, vertices, superficie, caja, disco, torno, lonja, formaPan, escurrido, motas, azar, col, curva } from './modelos.js';

const { PI, sin, cos, max, min, abs, sqrt, hypot } = Math, TAU = PI * 2, DS = { side: T.DoubleSide };
const sm = T.MathUtils.smoothstep;
const mancha = (r, h, sem = 1, a = .1) => superficie((u, v, p) => { const t = u * TAU, R = r * (1 + a * sin(t * 3 + sem) + a * .7 * sin(t * 5 + sem * 2)); p.set(sin(t) * R * v, h * sqrt(max(0, 1 - v ** 6)), cos(t) * R * v); }, 64, 14);

let _tom;
function cortes(clase) { // caras de tomate y pepino dibujadas en un lienzo
  _tom ??= {}; if (_tom[clase]) return _tom[clase];
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); const to = clase === 'tomate';
  const d = (r, k) => { x.fillStyle = k; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); };
  if (to) { d(128, '#c81f17'); d(118, '#ec5540'); for (let i = 0; i < 6; i++) { x.save(); x.rotate(i / 6 * TAU); x.fillStyle = '#d42c1c'; x.beginPath(); x.ellipse(0, 68, 26, 36, 0, 0, 7); x.fill(); x.fillStyle = '#ffd98c'; for (let j = 0; j < 5; j++) { x.beginPath(); x.ellipse(-12 + j * 6, 58 + (j % 2) * 20, 4, 7, 0, 0, 7); x.fill(); } x.restore(); } }
  else { d(128, '#2f6b2a'); d(119, '#c9e59a'); d(74, '#e4f3bf'); for (let i = 0; i < 14; i++) { x.save(); x.rotate(i / 14 * TAU); x.fillStyle = '#f7f6d2'; x.beginPath(); x.ellipse(0, 50, 5, 12, 0, 0, 7); x.fill(); x.restore(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.userData = { fija: true }; return _tom[clase] = t;
}
const rueda = (k, r, h) => { const f = brillo('#fff', { map: cortes(k), roughness: .35 }), o = malla(new T.CylinderGeometry(r, r, h, 40), [mate(k === 'tomate' ? '#c81f17' : '#2f6b2a', .4), f, f]); return o; };
const esparce = (n, q, f) => { const g = new T.Group(); for (let i = 0; i < n; i++) { const o = f(i), a = i / n * TAU + .5; o.position.x += cos(a) * q; o.position.z += sin(a) * q; g.add(o); } return g; };
function tira(w, l, onda, cols, h = .05) { // tocineta, salmón
  const A = cols.map(col); return malla(superficie((u, v, p, c) => { const s = u * 2 - 1; p.set(s * l / 2, h + onda * sin(u * 14 + v), (v - .5) * w + .05 * sin(u * 9)); const k = ((v * (A.length - 1) * 1.6 + .25 * sin(u * 12)) % (A.length - 1) + A.length - 1) % (A.length - 1), i = Math.floor(k); c.copy(A[i]).lerp(A[i + 1], sm(k - i, .35, .65)); }, 50, 18, true), vertices(.45));
}
const RELL = {
  lechuga: () => [malla(superficie((u, v, p, c) => { const t = u * TAU, R = 1.42 * v * (1 + .05 * sin(t * 4)), k = v ** 3; p.set(sin(t) * R, .05 + k * (.1 * sin(t * 13) + .05 * sin(t * 23)) - .05 * v, cos(t) * R); c.set('#e6f2a8').lerp(col('#5fae2c'), sm(v, .3, 1)); }, 150, 18, true), vertices(.5)), .11],
  tomate: () => [esparce(4, .58, i => { const o = rueda('tomate', .56, .1); o.position.y = .05 + (i % 2) * .05; o.rotation.set(.05, i, .04); return o; }), .17],
  pepino: () => [esparce(7, .82, i => { const o = rueda('pepino', .36, .07); o.position.y = .04 + (i % 2) * .05; o.rotation.y = i; return o; }), .13],
  cebolla: () => [esparce(5, .55, i => { const g = new T.Group(); [.46, .33].forEach((r, j) => { const t = malla(new T.TorusGeometry(r, .04, 8, 40), brillo(j ? '#f1d6ea' : '#a83a86', { roughness: .4 })); t.rotation.x = PI / 2; g.add(t); }); g.position.y = .045 + (i % 2) * .03; return g; }), .1],
  aguacate: () => [(() => { const g = new T.Group(); for (let i = 0; i < 7; i++) { const o = malla(superficie((u, v, p, c) => { const t = u * TAU; p.set(sin(t) * .3 * v, .1 * sqrt(max(0, 1 - v ** 6)), cos(t) * 1.02 * v); c.set('#f4ee9a').lerp(col('#7fb234'), sm(v, .45, 1)); }, 40, 12, true), vertices(.45), -.93 + i * .31, .02, 0); o.rotation.set(0, (i - 3) * .06, -.22); g.add(o); } return g; })(), .15],
  queso: () => [malla(superficie((u, v, p) => { const x = (u - .5) * 2.5, z = (v - .5) * 2.5, q = max(0, hypot(x, z) - 1.12); p.set((x - z) * .74, .05 - q * q * 1.1 - q * .18, (x + z) * .74); }, 30, 30), brillo('#ffbf2e', { roughness: .4, clearcoat: .3, ...DS })), .07],
  mozzarella: () => [esparce(3, .55, i => { const o = malla(disco(.62, .2, .08, 40), brillo('#fffdf4', { roughness: .4 })); o.position.y = .02 * i; return o; }), .22],
  quesocrema: () => [malla(mancha(1.18, .14, 2), brillo('#fffaf0', { roughness: .5, clearcoat: .2, ...DS })), .12],
  jamon: () => [(() => { const g = new T.Group(); for (let j = 0; j < 3; j++) { const o = malla(superficie((u, v, p, c) => { const t = u * TAU, R = 1.26 * v * (1 + .04 * sin(t * 3 + j)); p.set(sin(t) * R, .05 + .05 * v * sin(t * (5 + j) + j * 2) + .02 * sin(v * 14), cos(t) * R); c.set('#f7a7a4').lerp(col('#e07f83'), sm(v, .86, 1)); }, 90, 18, true), vertices(.4), (j - 1) * .06, j * .055, (j % 2) * .08); g.add(o); } return g; })(), .23],
  pollo: () => [(() => { const g = new T.Group(), R = azar(8); for (let i = 0; i < 6; i++) { const o = malla(caja(.36, .24, 1.7 + R() * .5, .1, 6), mate(i % 2 ? '#e9c690' : '#dcae70', .75), -.95 + i * .38, .13, (R() - .5) * .15); o.rotation.set(0, (R() - .5) * .18, (R() - .5) * .3); g.add(o); } return g; })(), .27],
  carne: () => [malla((() => { const G = disco(1.27, .34, .15, 90), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .025 * sin(x * 17) * cos(z * 15 + y * 9); p.setXYZ(i, x * k, y * k, z * k); } G.computeVertexNormals(); return G; })(), mate('#5d2f1b', .85)), .34],
  tocineta: () => [(() => { const g = new T.Group(); [-.62, 0, .62].forEach((z, i) => { const o = tira(.46, 2.75, .05, ['#8c2418', '#f3c9a0', '#a8301f', '#f0bd90'], .06); o.position.z = z; o.rotation.y = (i - 1) * .06; g.add(o); }); return g; })(), .14],
  salmon: () => [(() => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const o = tira(.78, 2.3, .07, ['#ff8a5c', '#ffc3a1', '#ff7d4d', '#ffb892', '#ff8a5c'], .08 + (i % 2) * .05); o.position.z = -.66 + i * .44; o.rotation.y = (i % 2 ? .16 : -.1); g.add(o); } return g; })(), .2],
  huevo: () => [grupo(malla(mancha(1.2, .1, 1, .08), brillo('#fffdf6', { roughness: .35, ...DS })), (() => { const y = malla(new T.SphereGeometry(.38, 32, 16, 0, TAU, 0, PI / 2), brillo('#ffab0a'), .1, .08, .35); y.scale.y = .5; return y; })()), .2],
  pesto: () => [malla(mancha(1.16, .09, 3), brillo('#5f8a23', { roughness: .55, ...DS })), .07],
  mostaza: () => [malla(mancha(1.16, .08, 5), brillo('#e8b01c', { roughness: .4, ...DS })), .06]
};
const dorado = (G, a, b, f) => { const p = G.attributes.position, c = [], k = new T.Color(), A = col(a), B = col(b); for (let i = 0; i < p.count; i++) { k.copy(A).lerp(B, min(1, max(0, f(p.getX(i), p.getY(i), p.getZ(i))))); c.push(k.r, k.g, k.b); } G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return G; };
const ajonjoli = (r, yf, n = 70) => { const o = motas(n, r, yf, '#fff1cf', .034, 13); return o; };
const PAN = {
  molde() { const m = () => { const o = lonja(formaPan(.98), .24, [mate('#efc888', .9), mate('#b5682a', .8)], .05); o.rotation.y = 0; return o; }; return [m(), .24, m(), .24]; },
  brioche() {
    const b = malla(dorado(disco(1.28, .34, .14), '#f4cf8c', '#c5742a', (x, y) => 1 - y / .3), vertices(.6));
    const G = torno([[.0001, .02], [1.1, .02], [1.26, .06], [1.33, .22], [1.27, .45], [1, .74], [.6, .9], [.0001, .96]].map(p => new T.Vector2(...p)).reduce((a, p, i, q) => i ? a : curva(q.map(v => [v.x, v.y])).getPoints(50).map(v => (v.x = max(.0001, v.x), v)), 0), 72);
    const t = grupo(malla(dorado(G, '#f0b257', '#a9551a', (x, y) => sm(y, .15, .8)), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .6, clearcoatRoughness: .2, side: T.DoubleSide })), ajonjoli(.85, (x, z) => .97 - .34 * (x * x + z * z))); return [b, .34, t, .95];
  },
  bagel() {
    const mitad = (arriba) => { const f = superficie((u, v, p, c) => { const t = u * TAU, a = v * PI, q = .84 - cos(a) * .47, y = sin(a) * .42; p.set(sin(t) * q, arriba ? y : .42 - y, cos(t) * q); c.set('#eebb73').lerp(col('#a9571c'), sm(sin(a), .35, 1)); }, 80, 24, true), g = grupo(malla(f, vertices(.45))), corte = malla(new T.RingGeometry(.37, 1.31, 64), mate('#fbe6b8', .95, DS), 0, arriba ? .005 : .415, 0); corte.rotation.x = -PI / 2; g.add(corte); return g; };
    const t = mitad(true), s = ajonjoli(1.2, () => 0, 150), M = new T.Matrix4(), v = V(), R = azar(77); for (let i = 0; i < s.count; i++) { s.getMatrixAt(i, M); const a = R() * TAU, q = .84 + (R() - .5) * .7, y = .42 * sqrt(max(0, 1 - ((q - .84) / .47) ** 2)); M.setPosition(v.set(sin(a) * q, y + .01, cos(a) * q)); s.setMatrixAt(i, M); } t.add(s); return [mitad(false), .42, t, .42];
  },
  ciabatta() {
    const f = (() => { const s = new T.Shape(), w = 1.42, h = 1.0, r = .5; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; })();
    const m = h => lonja(f, h, [mate('#e2ad68', .9), mate('#bd7a37', .9)], .12), t = grupo(m(.44), motas(260, 1.05, (x, z) => .45, '#fff8ea', .022, 3)); return [m(.34), .34, t, .45];
  },
  arepa() { const m = s => malla(dorado((() => { const G = superficie((u, v, p) => { const a = v * PI, t = u * TAU, q = 1.3 * sin(a) ** .55; p.set(sin(t) * q, .15 - cos(a) * .15, cos(t) * q); }, 90, 50); return G; })(), '#fff0b8', '#a65a18', (x, y, z) => (abs(y - .15) > .1 ? .16 : 0) + max(0, sin(x * 5.2 + s) * cos(z * 4.7 + s) - .15) * .95 * sm(abs(y - .15), .08, .15)), vertices(.8)); return [m(1), .3, m(4), .3]; }
};

export const cuna = (R, x0, a = .36) => { const s = new T.Shape(); s.moveTo(x0, 0); s.lineTo(x0 + cos(a) * R, sin(a) * R); s.absarc(x0, 0, R, a, -a, true); s.lineTo(x0, 0); return s; };

export const COCINA = {
  sandwich(it, pieza, pon, plato) {
    const [ab, h, ar, ht] = PAN[it.pan](); let y = h; plato.scale.set(1.06, 1, 1.06);
    pieza(pon(ab), PANES[it.pan].n, 'La base');
    it.rell.forEach((k, i) => { const [o, e] = RELL[k](); o.rotation.y = i * .7; if (it.pan === 'bagel') o.scale.set(.96, 1, .96); pieza(pon(o, y), RELLENOS[k].n, ''); y += e; });
    ar.rotation.y += it.rell.length ? .06 : 0; pieza(pon(ar, y), null); const c = y + ht;
    return { r: .8, y: (x, z) => it.pan === 'brioche' ? c - .34 * (x * x + z * z) : it.pan === 'bagel' ? y + .42 * sqrt(max(0, 1 - ((hypot(x, z) - .84) / .47) ** 2)) : c };
  },
  muffin(it, pieza, pon) {
    const A = col(it.salsa).lerp(col('#f0c27a'), .25), B = A.clone().multiplyScalar(.62);
    pieza(pon(malla(superficie((u, v, p) => { const t = u * TAU, R = (.72 + .24 * v) * (1 + .035 * cos(26 * t)); p.set(sin(t) * R, .9 * v, cos(t) * R); }, 260, 6), mate('#fff4e2', .85, DS))), 'Capacillo', '');
    const f = (q) => .82 + .78 * sqrt(max(0, 1 - (q / 1.22) ** 2.4));
    pieza(pon(malla(superficie((u, v, p, c) => { const t = u * TAU; let q, y; if (v < .85) { q = 1.22 * sin(v / .85 * PI / 2); y = f(q); } else { q = 1.22 - (v - .85) / .15 * .32; y = .82 - (v - .85) * .5; } const n = .025 * sin(q * 9 + 1) * cos(t * 5); p.set(sin(t) * q, y + n, cos(t) * q); c.copy(A).lerp(B, sm(v, .3, .95) * .7 + n * 6); }, 90, 40, true), vertices(.8))), 'Muffin', 'Miga húmeda');
    return { r: .92, y: (x, z) => f(hypot(x, z)) + .01, ctx: { mx: 0, mz: 0 } };
  },
  brownie(it, pieza, pon) {
    const G = caja(2, .86, 2, .1, 16), p = G.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .3) p.setY(i, p.getY(i) + .035 * sin(p.getX(i) * 7 + 1) * cos(p.getZ(i) * 6)); G.computeVertexNormals();
    pieza(pon(malla(dorado(G, '#32140a', '#6d3a1e', (x, y) => y > .36 ? .8 : 0), vertices(.6)), .43), 'Brownie', 'Denso y húmedo por dentro');
    const q = []; for (let i = 0; i <= 80; i++) { const t = i / 80; q.push(V(-.95 + 1.9 * t, .92, .8 * sin(t * PI * 9))); } pieza(pon(malla(new T.TubeGeometry(new T.CatmullRomCurve3(q), 260, .055, 8), brillo(it.salsa))), 'Salsa', 'En hilos');
    return { r: .85, y: () => .9 };
  },
  torta(it, pieza, pon) {
    const g = [], add = (o, h, n, d) => { o.rotation.y = .55; pieza(pon(o, h), n, d); }; let y = 0; const biz = mate(it.salsa, .95), cre = mate('#fff7ea', .5);
    for (let i = 0; i < 3; i++) { add(lonja(cuna(2.68, -1.5), .4, biz, .04), y, i === 1 ? 'Bizcocho' : null, 'Tres pisos'); y += .4; if (i < 2) { add(lonja(cuna(2.7, -1.51), .13, cre, .04), y, i ? null : 'Crema', 'Entre piso y piso'); y += .13; } }
    add(lonja(cuna(2.76, -1.55), .2, cre, .07), y, 'Cobertura', 'Batida a mano'); y += .2;
    return { r: .6, y: () => y, en: [.42, 0, -.26], ctx: { mx: -.5, mz: .3 } };
  },
  waffle(it, pieza, pon) {
    const m = mate('#d18a35', .7), o = mate('#b0661f', .8), g = grupo(malla(disco(1.42, .16, .06, 64), o)); for (let i = -3; i <= 3; i++) { const l = 2 * sqrt(1.4 ** 2 - (i * .4) ** 2); g.add(malla(caja(.13, .2, l, .04, 2), m, i * .4, .2, 0), malla(caja(l, .2, .13, .04, 2), m, 0, .2, i * .4)); } const aro = malla(new T.TorusGeometry(1.37, .1, 10, 64), m, 0, .2, 0); aro.rotation.x = PI / 2; g.add(aro);
    const g2 = g.clone(); g2.rotation.y = .5; pieza(pon(g), 'Waffles', 'Dorados, crujientes en el borde'); pieza(pon(g2, .3), null);
    pieza(pon(malla(mancha(.98, .07, 4, .14), brillo(it.salsa, { transparent: true, opacity: .94, ...DS })), .58), 'Sirope', 'Tibio'); return { r: .75, y: () => .66 };
  },
  bowl(it, pieza, pon, plato) {
    plato.visible = false; const p = curva([[.55, .02], [.62, .1], [1.1, .4], [1.45, .85], [1.55, 1.3]]).getPoints(30), q = [...p].reverse().map(v => new T.Vector2(max(.0001, v.x - .08), v.y + .02));
    plato.geometry.dispose(); plato.geometry = torno([new T.Vector2(.0001, .02), ...p, ...q, new T.Vector2(.0001, .14)]); plato.visible = true;
    pieza(pon(malla(superficie((u, v, P) => { const t = u * TAU, R = 1.4 * v; P.set(sin(t) * R, 1.0 + .05 * sin(v * 9 + t) * (1 - v), cos(t) * R); }, 70, 20), brillo(it.salsa, { roughness: .4, ...DS }))), 'Base', 'Batida y bien fría');
    const R = azar(31), gr = new T.Group(); for (let i = 0; i < 70; i++) { const a = -.2 + R() * 2.3, r = .35 + R() * .85, o = malla(caja(.13, .1, .11, .035, 2), mate(['#c98a3e', '#e0b06a', '#8f5a24'][i % 3], .9), cos(a) * r, 1.06 + R() * .1, sin(a) * r); o.rotation.set(R() * 3, R() * 3, R() * 3); gr.add(o); } pieza(pon(gr), 'Granola', 'Horneada con miel');
    const b = new T.Group(); for (let i = 0; i < 6; i++) { const a = 2.7 + i * .33, o = malla(disco(.25, .09, .03, 28), mate(i % 2 ? '#fff0b5' : '#f9e59c', .6), cos(a) * .92, 1.03, sin(a) * .92); o.rotation.set(-sin(a) * .45, 0, cos(a) * .45); b.add(o); } pieza(pon(b), 'Banano', 'En rodajas');
    return { r: .5, y: () => 1.06, en: [-.1, 0, -.1], ctx: { mx: .3, mz: -.3 } };
  },
  rollo(it, pieza, pon) {
    const vu = 3.1, g = superficie((u, v, p, c) => { const a = u * vu * TAU, q = .1 + .345 * u * vu, t = v * TAU, w = .18, s = sin(t), k = cos(t); const pw = (x, e) => Math.sign(x) * abs(x) ** e, h = .42 * (1 - .15 * u); p.set(cos(a) * (q + pw(k, .8) * w), .42 + pw(s, .5) * h + .1 * (1 - u), sin(a) * (q + pw(k, .8) * w)); c.set('#e3a55a').lerp(col('#6b2f10'), max(0, abs(k) - .55) * 2 * (s > -.2 ? 1 : .2)).lerp(col('#a65c20'), u > .9 ? .3 : 0); }, 300, 24, true);
    pieza(pon(malla(g, vertices(.6))), 'Rollo de canela', 'Masa enrollada con canela');
    pieza(pon(escurrido(s => s < 1.02 ? [s, 0, 0, 1] : [1.02 + min(.24, (s - 1.02)), -max(0, s - 1.14), .8, .4], a => 1.06 + .5 * max(0, sin(a * 4 + 1)) ** 2 + .2 * sin(a * 7) ** 2, brillo(it.salsa, { transparent: true, opacity: .9, ...DS })), .9), 'Glaseado', 'Se escurre tibio');
    return { r: .85, y: () => .98 };
  },
  macarons(it, pieza, pon) {
    const mac = c => { const m = mate(c, .6), t = () => { const o = malla(torno([[.0001, 0], [.5, 0], [.6, .06], [.6, .14], [.5, .27], [.3, .33], [.0001, .35]].map(p => new T.Vector2(...p)), 40), m); return o; }, a = t(), b = t(); a.position.y = .4; b.rotation.x = PI; b.position.y = .3; const f = malla(new T.CylinderGeometry(.56, .56, .1, 40), mate('#fff4e2', .5), 0, .35, 0), g = grupo(a, b, f); for (const y of [.31, .39]) { const o = malla(new T.TorusGeometry(.57, .035, 6, 40), m, 0, y, 0); o.rotation.x = PI / 2; g.add(o); } g.children.forEach(o => o.position.y -= -.05 + .0); return g; };
    const C = col(it.salsa), h = {}; C.getHSL(h); const o2 = '#' + new T.Color().setHSL((h.h + .12) % 1, min(.75, h.s + .1), .72).getHexString(), o3 = '#' + new T.Color().setHSL((h.h + .55) % 1, .5, .75).getHexString();
    const l = [[it.salsa, -.62, 0, .36, 'Macaron'], [o2, .62, 0, .4], [o3, 0, 0, -.68], [it.salsa, 0, .74, 0, 'Relleno cremoso']]; l.forEach(([c, x, y, z, n], i) => { const m = mac(c); m.position.set(x, 0, z); if (i === 3) m.rotation.z = .1; pieza(pon(m, y), n || null, i ? 'Entre dos tapas crujientes' : 'De harina de almendra'); });
    return { r: .4, y: () => 1.5 };
  },
  pandebono(it, pieza, pon) {
    const uno = s => malla(superficie((u, v, p, c) => { const t = u * TAU, a = v * TAU, R = .5, k = .33 * (1 + .06 * sin(t * 3 + s) + .04 * sin(a * 3 + t * 5)); p.set(sin(t) * (R + cos(a) * k), .3 + sin(a) * k * .92, cos(t) * (R + cos(a) * k)); c.set('#ffe3a0').lerp(col('#c77a26'), sm(sin(a) + .25 * sin(t * 4 + s), -.1, 1.2) * .85); }, 60, 28, true), vertices(.75));
    [[-.75, 0, .4], [.75, 0, .42], [0, 0, -.8], [.02, .52, .02]].forEach(([x, y, z], i) => { const o = uno(i * 2); o.position.set(x, 0, z); if (i === 3) o.rotation.set(.12, .5, .08); pieza(pon(o, y), i === 0 ? 'Pandebono' : i === 3 ? 'Recién horneado' : null, i ? 'Se come caliente' : 'Queso, almidón de yuca y maíz'); });
    return { r: .5, y: () => 1.15 };
  }
};
