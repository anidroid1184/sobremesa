// El escenario: una sola escena 3D que sirve a la portada, la carta, el editor y la mesa.
import * as T from '../lib/three.module.min.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { construir, posar, botar, vajilla, grano, hoja, arandano } from './modelos.js';
import { crearFluido } from './fluido.js';

const { PI, sin, cos, min, max, abs, tan, exp, round, hypot } = Math;
export const calma = matchMedia('(prefers-reduced-motion: reduce)');
const suave = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
const tw = new Set();
export function animar(s, fn, ease = t => 1 - (1 - t) ** 3, espera = 0) {
  return new Promise(ok => { if (calma.matches) { fn(1); return ok(); } tw.add({ t: -espera, s, fn, ease, ok }); });
}
const rebote = t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; };

export function crearEscena(lienzo) {
  const gl = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  const es = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .5, 120);
  const pm = new T.PMREMGenerator(gl); es.environment = pm.fromScene(new RoomEnvironment(), .03).texture; es.environmentIntensity = .62;
  const sol = new T.DirectionalLight('#fff4e4', 2.6); sol.position.set(-4.5, 9, 5); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: 1, far: 24 }); es.add(sol, sol.target);
  const piso = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: .24 })); piso.rotation.x = -PI / 2; piso.receiveShadow = true; es.add(piso);

  let calidad = 1, lento = 0, W = 1, H = 1, modo = 'portada', hueco = null, sucio = true, sinPiso = 1;
  const medir = () => { W = innerWidth; H = innerHeight; gl.setPixelRatio(min(devicePixelRatio, W < 800 ? 1.75 : 2) * calidad); gl.setSize(W, H, false); sucio = true; };
  addEventListener('resize', medir); medir();

  // ----- portada -----
  const portada = new T.Group(); es.add(portada);
  const flu = crearFluido(gl); let taza, sup, giroTaza = 0;
  const cafe = new T.MeshPhysicalMaterial({ map: flu.textura, roughness: .3, clearcoat: .5, clearcoatRoughness: .12, envMapIntensity: .7 });
  function pintarPortada(c) {
    if (taza) botar(taza); const j = vajilla('taza', c); taza = j.g; portada.add(taza);
    if (!sup) { const y = j.boca - .15; sup = new T.Mesh(new T.CircleGeometry(j.ri(y) - .005, 72), cafe); sup.rotation.x = -PI / 2; sup.position.y = y; sup.receiveShadow = true; portada.add(sup); [[-1.42, .5, .3], [-1.2, .85, 1.4], [1.05, 1.1, .5]].forEach(([x, z, r]) => { const g = grano(.15); g.position.set(x, .3, z); g.rotation.set(.1, r, .1); portada.add(g); }); }
    taza.rotation.y = .5;
  }

  // ----- vapor -----
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  const tv = new T.CanvasTexture(cv), vapor = Array.from({ length: 9 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tv, transparent: true, depthWrite: false, opacity: 0 })); s.userData.f = i / 9; s.renderOrder = 9; es.add(s); return s; });
  let vaho = 0;

  // ----- chorro que sirve -----
  const chorro = new T.Mesh(new T.CylinderGeometry(.055, .04, 1, 14), new T.MeshPhysicalMaterial({ roughness: .2, clearcoat: 1 })); chorro.visible = false; es.add(chorro);

  // ----- adornos flotantes -----
  const adornos = new T.Group(); es.add(adornos); let tipoAdorno = '';
  function adornar(it) {
    const t = it.tipo === 'bebida' && it.capas.some(c => /espresso|tinto|coldbrew/.test(c[0])) ? 'grano' : it.tops.includes('menta') || it.capas?.some(c => c[0] === 'matcha') ? 'hoja' : it.tops.includes('bayas') ? 'baya' : 'nada';
    if (t === tipoAdorno) return; tipoAdorno = t; while (adornos.children.length) botar(adornos.children[0]);
    if (t !== 'nada') for (let i = 0; i < 11; i++) { const e = .11 + .08 * ((i * 7) % 5) / 5, o = t === 'grano' ? grano(e) : t === 'hoja' ? hoja(e * 2.6) : arandano(e); const g = new T.Group(); g.add(o); o.traverse(m => m.castShadow = false); g.userData = { a: i * 2.4, r: 2.3 + (i * 13 % 10) / 7, y: .5 + (i * 17 % 11) / 4, f: i }; g.scale.setScalar(.01); adornos.add(g); }
  }

  // ----- carta -----
  const riel = new T.Group(); es.add(riel); riel.visible = false;
  const hechos = new Map(); let hecho = null, lista = [], pos = 0, meta = 0, vel = 0, actual = null, abierto = 0, abrir = 0, orb = 0, orbV = 0, alza = 0, arrastre = false;
  const llave = it => { const { n, d, p, c, hist, ficha, m: motivo, et, ...r } = it; return JSON.stringify(r); };
  function modelo(it, listo) {
    let m = hechos.get(it.id); const k = llave(it);
    if (m?.k === k) return m;
    const sv = m ? m.servido : false; if (m) botar(m.g);
    m = { g: construir(it), k, servido: sv, turno: (m?.turno || 0) + 1 };
    if (!sv && !listo && it.id !== hecho && !calma.matches) m.g.userData.P.forEach((p, i) => p.p = i ? 0 : 1); else m.servido = true;
    riel.add(m.g); hechos.set(it.id, m); return m;
  }
  async function servir(m) {
    if (m.servido) return; m.servido = true; const t = m.turno, P = m.g.userData.P.slice(1);
    let e = .28;
    for (const p of P) {
      if (p.liq) { const s = .34 + p.h * .32; animar(s, v => { if (m.turno !== t) return; p.p = v; if (v < 1 && m.g === actual?.g && modo !== 'mesa' && modo !== 'portada') { const y = p.y0 + p.h * v, L = 5; chorro.visible = true; chorro.material.color.set(p.c); chorro.scale.set(1 + .15 * sin(v * 40), L, 1); chorro.position.set(m.g.position.x, y + L / 2, m.g.position.z); } else chorro.visible = false; }, x => x, e); e += s; }
      else { animar(.62, v => { if (m.turno === t) p.p = v; }, rebote, e); e += .13; }
    }
  }

  // ----- mesa -----
  const mesa = new T.Group(); mesa.visible = false; es.add(mesa);
  { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#fffaf3'; x.fillRect(0, 0, 1024, 1024); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647, k = ['#e5301f', '#ff9eb5', '#3b1a14', '#ffb703', '#d9cfc4']; for (let i = 0; i < 520; i++) { x.fillStyle = k[i % 5]; x.beginPath(); const X = R() * 1024, Y = R() * 1024, r = 3 + R() * 11, a = R() * 6; for (let j = 0; j < 5; j++) x.lineTo(X + cos(a + j * 1.25) * r * (.6 + R() * .6), Y + sin(a + j * 1.25) * r * (.6 + R() * .6)); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const top = new T.MeshPhysicalMaterial({ map: t, roughness: .35, clearcoat: .5 }), d = new T.Mesh(new T.CylinderGeometry(5, 5, .3, 96), [new T.MeshPhysicalMaterial({ color: '#e5301f', roughness: .35, clearcoat: .6 }), top, top]); d.position.y = -.15; d.receiveShadow = true; mesa.add(d); }
  const servidos = new T.Group(); mesa.add(servidos);
  function ponerMesa(its) {
    [...servidos.children].forEach(botar); const n = its.length;
    its.forEach((it, i) => { const g = construir(it); let r = 0, a = 0; if (n > 1) { const dentro = n > 6 ? min(3, n - 6) : 0; if (i < dentro) { r = dentro > 1 ? 1.15 : 0; a = i / dentro * 2 * PI; } else { r = n > 6 ? 3.6 : n > 3 ? 3.1 : 2.3; a = (i - dentro) / (n - dentro) * 2 * PI + .4; } }
      const e = n > 6 ? .56 : n > 3 ? .74 : .92; g.position.set(cos(a) * r, 0, sin(a) * r); g.rotation.y = .4 + i; servidos.add(g); g.scale.setScalar(.001);
      animar(.7, v => { g.scale.setScalar(max(.001, e * min(1, v * 1.5))); g.position.y = (1 - v) * 2.4; }, rebote, .1 + i * .1); });
  }

  // ----- cámara -----
  const C = { p: 1.05, d: 10, y: .5, sx: 0, sy: 0 }, v3 = new T.Vector3(); let zam = 0, pegar = true, t0 = performance.now(), reloj = 0;
  const angulo = { portada: 1.02, carta: .36, editor: .4, panel: .4, rejilla: .36, caja: .4, inicio: .4, menu: .4, ajustes: .4, mesa: .78 };
  function encuadre(dt) {
    const r = hueco?.getBoundingClientRect(); if (!r || r.width < 10 || r.height < 10) return;
    let w, h, y, p = angulo[modo], f = tan(cam.fov * PI / 360);
    if (modo === 'portada') { w = 3.75; h = 1.3; y = .55; }
    else if (modo === 'mesa') { w = 10.3; h = 1.6; y = .3; }
    else { const u = actual?.g.userData ?? { w: 3, h: 2, hx: 4 }; const a = abrir; w = u.w + a * (W < 760 ? 2.7 : 2.1) + (u.suelta ? a * 1.5 : 0) + .25; h = u.h + (u.hx - u.h) * a; y = h / 2; p = p * (1 - a * .45); }
    const alto = h * cos(p) + w * sin(p), d = max(alto * 1.04 / (2 * f) * H / r.height, w * 1.03 / (2 * f * W / H) * W / r.width) + w * .32 * cos(p);
    const k = pegar || calma.matches ? 1e3 : 5.2; pegar = false;
    C.p = suave(C.p, p, k, dt); C.d = suave(C.d, d, k, dt); C.y = suave(C.y, y, k, dt); C.sx = suave(C.sx, r.left + r.width / 2 - W / 2, k, dt); C.sy = suave(C.sy, r.top + r.height / 2 - H / 2, k, dt);
    const D = C.d * (1 - zam * .93), P = C.p + (PI / 2 - .02 - C.p) * zam;
    cam.position.set(0, C.y + sin(P) * D + zam * .55, cos(P) * D); cam.lookAt(0, C.y + zam * .55, 0); cam.near = max(.05, D * .1); cam.far = D + 40; cam.aspect = W / H;
    cam.setViewOffset(W, H, -C.sx * (1 - zam), -C.sy * (1 - zam), W, H); cam.updateMatrixWorld();
  }

  let idx = 0, alCambiar = () => {}, alCuadro = () => {};
  function cuadro(t) {
    requestAnimationFrame(cuadro); let dt = min(.05, (t - t0) / 1000); t0 = t; if (document.hidden || dt <= 0) return; reloj += dt; if (['panel', 'rejilla', 'caja', 'inicio', 'menu', 'ajustes'].includes(modo)) return;
    lento = suave(lento, dt, 1.2, dt); if (reloj > 3 && lento > .03 && calidad > .5) { calidad -= .17; lento = .016; medir(); } // baja la resolución si el equipo no da
    for (const a of [...tw]) { a.t += dt; if (a.t < 0) continue; const k = min(1, a.t / a.s); a.fn(k >= 1 ? 1 : a.ease(k)); if (k >= 1) { tw.delete(a); a.ok(); } }
    const enCarta = modo === 'carta' || modo === 'editor';
    portada.visible = modo === 'portada'; riel.visible = enCarta && lista.length > 0; mesa.visible = modo === 'mesa'; adornos.visible = modo === 'carta'; piso.visible = modo !== 'mesa';
    if (modo === 'portada') flu.paso(dt);
    if (enCarta && lista.length) {
      if (!arrastre) { vel += ((meta - pos) * 95 - vel * 15) * dt; pos += vel * dt; if (calma.matches) { pos = meta; vel = 0; } }
      abrir = suave(abrir, abierto, calma.matches ? 1e3 : 5, dt); orb += orbV * dt; orbV *= exp(-3 * dt); if (!abierto && !arrastre) { orb = suave(orb, round(orb / (2 * PI)) * 2 * PI, 3, dt); }
      const ancho = 2 * C.d * tan(cam.fov * PI / 360) * W / H, sep = min(7.5, max(3.4, ancho * .47)), c = T.MathUtils.clamp(round(pos), 0, lista.length - 1);
      const vivos = new Set();
      lista.forEach((it, i) => {
        const q = i - pos; if (abs(q) > 1.55 || (modo === 'editor' && i !== c)) return; vivos.add(it.id);
        const m = modelo(it, modo === 'editor'); if (i === c) { if (actual !== m) { actual = m; adornar(it); idx = i; alCambiar(i); } if (abs(q) < .3) servir(m); }
        const g = m.g; g.visible = abs(q) < .02 || abrir < .5; g.position.set(q * sep, i === c ? alza : 0, 0); g.scale.setScalar(1 - min(1, abs(q)) * .42); g.rotation.y = .45 - q * 1.9 + (i === c ? orb + (calma.matches ? 0 : sin(reloj * .6) * .09 + (abierto ? reloj * .0 : 0)) : 0); posar(g, i === c ? abrir : 0);
      });
      hechos.forEach((m, id) => { if (!vivos.has(id)) m.g.visible = false; });
      adornos.children.forEach(o => { const u = o.userData, a = u.a + reloj * .05 - pos * .7, s = suave(o.scale.x, abierto ? .001 : 1, 4, dt); o.scale.setScalar(s); o.position.set(cos(a) * u.r * 1.25, u.y + .16 * sin(reloj * .8 + u.f), sin(a) * u.r - 1.4); o.rotation.set(reloj * .25 + u.f, reloj * .2 + u.f * 2, 0); });
    }
    if (modo === 'mesa' && !arrastre) giroTaza += dt * (calma.matches ? 0 : .06); mesa.rotation.y = giroTaza;
    const hum = modo === 'portada' ? .5 : enCarta && actual?.servido && actual.g.userData.caliente && !abierto ? .3 : 0; vaho = suave(vaho, calma.matches ? 0 : hum * (1 - zam), 2.5, dt);
    const by = modo === 'portada' ? 1.2 : actual?.g.userData.h ?? 1; vapor.forEach(s => { const f = (s.userData.f + reloj * .13) % 1, i = s.userData.f * 9; s.position.set(sin(i * 2.1 + f * 3) * .35 + (enCarta ? actual?.g.position.x ?? 0 : 0), by - .1 + f * 2, cos(i * 1.7) * .3); s.scale.setScalar(.5 + f * 1.3); s.material.opacity = vaho * sin(f * PI); s.visible = vaho > .01; });
    encuadre(dt); gl.render(es, cam); alCuadro(dt);
  }
  const rayo = new T.Raycaster(), pt = new T.Vector2();
  return {
    empezar() { requestAnimationFrame(cuadro); }, pintarPortada, ponerMesa, flu,
    modo(m, h) { if (modo === 'portada' && m !== 'portada' || modo === 'mesa' || m === 'mesa' || m === 'portada') pegar = true; if (m !== modo) { chorro.visible = false; } modo = m; hueco = h; if (m !== 'carta') { abierto = 0; if (m !== 'editor') abrir = 0; } },
    listo(id) { hecho = id; const m = hechos.get(id); if (m) { m.turno++; m.servido = true; m.g.userData.P.forEach(p => p.p = 1); } },
    lista(l, i) { lista = l; meta = pos = i; vel = 0; actual = null;  },
    vaciar() { hechos.forEach(m => botar(m.g)); hechos.clear(); actual = null; lista = []; },
    olvidar(id) { const m = hechos.get(id); if (m) { botar(m.g); hechos.delete(id); actual = null; } },
    ir(i) { meta = T.MathUtils.clamp(i, 0, lista.length - 1); }, get i() { return round(meta); }, get actual() { return idx; },
    abrir(v) { abierto = v ? 1 : 0; orbV = v && !calma.matches ? 1.4 : 0; }, get abierto() { return !!abierto; }, get apertura() { return abrir; },
    saltar(a = .9) { animar(.6, v => alza = sin(v * PI) * a); orbV = calma.matches ? 0 : 9; },
    arrastrar(dx, w) { arrastre = true; if (modo === 'mesa') giroTaza += dx / w * 3; else if (abierto || modo === 'editor') { orb += dx / w * 5; orbV = 0; } else pos = T.MathUtils.clamp(pos - dx / w * 1.15, -.35, lista.length - .65); },
    soltar(v) { arrastre = false; if (modo !== 'carta') return; if (abierto) { orbV = v * 4; return; } vel = -v * 1.2; meta = T.MathUtils.clamp(round(pos - T.MathUtils.clamp(v * .35, -.62, .62)), 0, lista.length - 1); },
    tocar(x, y) { pt.set(x / W * 2 - 1, 1 - y / H * 2); rayo.setFromCamera(pt, cam); const h = rayo.intersectObject(sup)[0]; return h?.uv; },
    etiquetas() { if (!actual) return []; return actual.g.userData.P.filter(p => p.n).map(p => { v3.copy(p.mid); if (!p.liq) v3.x += p.o.position.x - p.x0; v3.y = (p.lo + p.hi) / 2 + p.off * abrir; const r = p.r * .9; v3.set(p.lado ? v3.x : 0, v3.y, 0); const a = v3.clone().project(cam), b = v3.clone().add(new T.Vector3(r, 0, 0)).project(cam); return { n: p.n, d: p.d, lado: p.lado, x: (a.x + 1) * W / 2, y: (1 - a.y) * H / 2, r: (b.x - a.x) * W / 2 }; }); },
    zambullir: () => { flu.giro = 60; return animar(1.25, v => zam = v, t => t * t * (3 - 2 * t)).then(() => { flu.giro = 0; }); }, emerger() { flu.reiniciar(); zam = 0; pegar = true; },
    set alCambiar(f) { alCambiar = f; }, set alCuadro(f) { alCuadro = f; }, _g: () => ({ gl, es, cam, tw })
  };
}
