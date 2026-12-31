// Fotos de producto: cada modelo se retrata una vez, a medida que hace falta, y queda en memoria.
import * as T from '../lib/three.module.min.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { construir, botar } from './modelos.js';
let gl, es, cam, activo = false; const L = 256, listas = new Map(), cola = [], pedidos = new WeakMap();
export const huella = it => { const { id, n, d, p, c, hist, ficha, cat, m, et, ...r } = it; return JSON.stringify(r) + (it.cat === 'caliente'); };
function preparar() {
  gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); gl.setSize(L, L, false); gl.toneMapping = T.NeutralToneMapping;
  es = new T.Scene(); const pm = new T.PMREMGenerator(gl); es.environment = pm.fromScene(new RoomEnvironment(), .03).texture; es.environmentIntensity = .7;
  const s = new T.DirectionalLight('#fff4e4', 2.7); s.position.set(-4, 8, 5); es.add(s); cam = new T.PerspectiveCamera(24, 1, .1, 60);
}
function retratar(it) {
  if (!gl) preparar(); const g = construir(it), u = g.userData; g.rotation.y = .45; es.add(g);
  const p = .42, t = Math.tan(12 * Math.PI / 180), h = u.h * Math.cos(p) + u.w * Math.sin(p), d = Math.max(h, u.w * 1.02) / (2 * t) + u.w * .3;
  cam.position.set(0, u.h / 2 + Math.sin(p) * d, Math.cos(p) * d); cam.lookAt(0, u.h / 2, 0); gl.render(es, cam);
  const c = document.createElement('canvas'); c.width = c.height = L; c.getContext('2d').drawImage(gl.domElement, 0, 0); botar(g); return c.toDataURL('image/webp', .86);
}
function turno() {
  const e = cola.shift(); if (!e) { activo = false; return; }
  const [img, it, k] = e; if (img.isConnected || img.dataset.fija) { try { if (!listas.has(k)) listas.set(k, retratar(it)); img.src = listas.get(k); img.classList.add('lista'); } catch (x) { console.error(x); } }
  setTimeout(turno, 16);
}
const ojo = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; ojo.unobserve(e.target); const p = pedidos.get(e.target); if (p) { cola.push(p); if (!activo) { activo = true; requestAnimationFrame(turno); } } }), { rootMargin: '150px' });
export function retrato(it, px = 900) { // foto grande para el afiche del QR
  if (!gl) preparar(); gl.setSize(px, px, false); const g = construir(it), u = g.userData; g.rotation.y = .45; es.add(g);
  const t = Math.tan(12 * Math.PI / 180), p = .36, d = Math.max(u.h * Math.cos(p) + u.w * Math.sin(p), u.w) / (2 * t) + u.w * .3; cam.position.set(0, u.h / 2 + Math.sin(p) * d, Math.cos(p) * d); cam.lookAt(0, u.h / 2, 0); gl.render(es, cam);
  const c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(gl.domElement, 0, 0); botar(g); gl.setSize(L, L, false); return c;
}
export const yaLista = it => listas.get(huella(it));
export function foto(it, alt = '') {
  const img = new Image(L, L), k = huella(it); img.alt = alt; img.className = 'foto'; img.draggable = false;
  if (listas.has(k)) { img.src = listas.get(k); img.classList.add('lista'); return img; }
  img.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  pedidos.set(img, [img, JSON.parse(JSON.stringify(it)), k]); ojo.observe(img); return img;
}
