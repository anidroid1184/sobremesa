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
  const a = $('#aviso'); a.replaceChildren(el('span', {}, t), accion ? el('button', { onclick: () => { fn(); a.classList.remove('ver'); } }, accion) : el('span')); a.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove('ver'), accion ? 7000 : 2800);
}
// Estado compartido por la carta y el panel. t es el café abierto; sin él se ve la portada de Sobremesa.
export const S = { tiendas: [], t: null, cliente: false, cat: 'todo', lista: [], vista: 'portada', mesa: {}, E: null, det: null, fn: {} };
export { alergenos, precio };
