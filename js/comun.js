import { alergenos, precio } from './datos.js';
export const $ = s => document.querySelector(s);
export const el = (tag, at = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const k in at) k.startsWith('on') ? e.addEventListener(k.slice(2), at[k]) : k === 'style' ? Object.entries(at[k]).forEach(([a, b]) => e.style.setProperty(a, b)) : k in e && k !== 'list' ? e[k] = at[k] : e.setAttribute(k, at[k]);
  e.append(...hijos.flat().filter(x => x != null && x !== '')); return e;
};
export const oscuro = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), L = .2126 * r + .7152 * g + .0722 * b; return 1.05 / (L + .05) > (L + .05) / .062; };
export const tintaDe = c => oscuro(c) ? '#fff' : '#2b1210';
export function avisar(t, accion, fn) {
  const a = $('#aviso'); a.replaceChildren(el('span', {}, t), accion ? el('button', { onclick: () => { fn(); a.classList.remove('ver'); } }, accion) : el('span')); if (a.showPopover) { a.popover = 'manual'; if (a.matches(':popover-open')) a.hidePopover(); a.showPopover(); } a.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove('ver'), accion ? 7000 : 2800);
}
// Estado compartido por la carta y el panel. t es el café abierto; sin él se ve la portada de Sobremesa.
export const S = { tiendas: [], t: null, cliente: false, cat: 'todo', lista: [], vista: 'portada', mesa: {}, E: null, det: null, fn: {} };
export { alergenos, precio };

// Fondos: un color plano con un dibujo encima, hecho con degradados de CSS
export function motivo(m, c) {
  const k = oscuro(c) ? '255,255,255' : '43,18,16', a = x => `rgba(${k},${x})`;
  return {
    rayos: `repeating-conic-gradient(from 0deg at 50% 56%, ${a(.09)} 0 10deg, transparent 10deg 20deg)`,
    puntos: `radial-gradient(circle, ${a(.15)} 22%, transparent 23.5%) 0 0/34px 34px`,
    cuadros: `linear-gradient(${a(.1)} 50%, transparent 0) 0 0/64px 64px, linear-gradient(90deg, ${a(.1)} 50%, transparent 0) 0 0/64px 64px`,
    rayas: `repeating-linear-gradient(115deg, ${a(.09)} 0 26px, transparent 26px 56px)`,
    ondas: `radial-gradient(circle at 50% 100%, transparent 38%, ${a(.12)} 39% 50%, transparent 51%) 0 0/60px 30px, radial-gradient(circle at 50% 100%, transparent 38%, ${a(.12)} 39% 50%, transparent 51%) 30px 15px/60px 30px`,
    terrazo: `radial-gradient(ellipse 9px 5px at 20% 30%, ${a(.2)} 95%, transparent) 0 0/90px 90px, radial-gradient(ellipse 5px 10px at 70% 60%, ${a(.16)} 95%, transparent) 0 0/120px 110px, radial-gradient(circle 6px at 45% 85%, ${a(.13)} 95%, transparent) 0 0/74px 98px`
  }[m] || '';
}
export const fondoDe = i => { const g = motivo(i.m, i.c); return g ? `${g}, linear-gradient(${i.c}, ${i.c})` : i.c; };
