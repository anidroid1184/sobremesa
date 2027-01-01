// La administración: una sola navegación para el día a día, la carta y los ajustes de cada café.
// Vive en #admin-<sección>, separada de la carta que ve el cliente.
import { CATS, LL, sanas, limpiarItem, copia, nid } from './datos.js';
import { foto } from './fotos.js';
import { $, el, avisar, S, precio, fondoDe } from './comun.js';

const F = S.fn, todas = s => document.querySelectorAll(s), ADM = 'sobremesa.adm';
const VISTAS = ['panel', 'inicio', 'menu', 'caja', 'ajustes', 'editor'];
const SEC = { // nombre, dibujo del icono
  inicio: ['Inicio', 'M4 11 12 4l8 7v9h-5v-6H9v6H4z'],
  mesas: ['Mesas', 'M3 9h18M6 9v10M18 9v10M6 14h12'],
  ventas: ['Ventas', 'M5 20v-8M12 20V5M19 20v-5'],
  inv: ['Inventario', 'm4 8 8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9'],
  menu: ['Menú', 'M6 4h12v16H6zM9.5 9h5M9.5 13h5'],
  cafe: ['Mi café', 'M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10h1a2.5 2.5 0 0 1 0 5h-1'],
  comp: ['Compartir', 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7'],
  ajustes: ['Ajustes', 'M4 8h8M18 8h2M4 16h2M12 16h8M12 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M6 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  todos: ['Mis cafés', 'M4 4h7v7H4zM14 4h6v7h-6zM4 14h7v6H4zM14 14h6v6h-6z']
};
const GRUPOS = [['Día a día', ['inicio', 'mesas', 'ventas', 'inv']], ['Carta', ['menu', 'cafe', 'comp']], ['Cuenta', ['ajustes', 'todos']]], BAJO = ['inicio', 'mesas', 'menu', 'ventas'];
const icono = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${d}"/>`; return s; };
const leeAdm = () => { try { return localStorage.getItem(ADM); } catch { return null; } };
const actual = () => S.t || S.tiendas.find(t => t.uid === leeAdm()) || S.tiendas[0];

// ---------- navegación ----------
F.esAdmin = v => VISTAS.includes(v) && v !== 'editor';
F.ir = (sec, o = {}) => {
  if (S.cliente) return; const t = actual(), antes = S.sec;
  if (!SEC[sec] && sec !== 'editar') sec = t ? 'inicio' : 'todos'; if (!t) sec = 'todos';
  if (sec === 'editar' && !t.items.some(i => i.id === o.id)) sec = 'menu';
  if (sec !== 'todos') { if (S.t !== t) F.usar(t); try { localStorage.setItem(ADM, t.uid); } catch { } }
  S.sec = sec; const h = '#admin-' + sec + (sec === 'editar' ? '-' + o.id : ''); if (o.push !== false && location.hash !== h) history.pushState(null, '', h);
  if (sec === 'todos') F.ver('panel');
  else if (sec === 'mesas' || sec === 'ventas' || sec === 'inv') F.abrirCaja(sec, o.mesa);
  else if (sec === 'editar') F.abrirEditor(o.id);
  else if (sec === 'cafe' || sec === 'comp') F.abrirEditor(null, sec === 'cafe' ? 'local' : 'comp');
  else if (sec === 'menu') { if (o.f) { filtro = o.f; $('#u-busca').value = ''; } else if (antes !== 'editar' && antes !== 'menu') { filtro = 'todo'; $('#u-busca').value = ''; } if (antes !== 'editar') elegidos.clear(); F.ver('menu'); F.dibMenu(); const f = antes === 'editar' && S.det && $('#u-lista').querySelector(`[data-id="${S.det}"]`); if (f) f.scrollIntoView({ block: 'center' }); else $('#menu').scrollTop = 0; }
  else { F.ver(sec); $('#' + sec).scrollTop = 0; (sec === 'inicio' ? F.dibInicio : dibAjustes)(); }
  F.pintarNav(); document.title = (SEC[sec]?.[0] || 'Editar') + (sec === 'todos' ? ' · Sobremesa' : ` · ${t.local}`);
};
F.deRuta = () => { const [, s, id] = location.hash.match(/^#admin(?:-([a-z]+)(?:-(.+))?)?$/) || []; F.ir(s || (leeAdm() ? 'inicio' : 'todos'), { id, push: false }); };
F.alVer = v => {
  const ad = VISTAS.includes(v); document.body.classList.toggle('admin', ad); if (v !== 'caja') F.alSalirCaja();
  if (!ad && location.hash.startsWith('#admin')) { history.pushState(null, '', location.pathname + location.search); document.title = 'Sobremesa'; }
};
addEventListener('popstate', () => { if (S.cliente || !S.E) return; todas('dialog[open]:not(.fija)').forEach(d => d.close()); if (location.hash.startsWith('#admin')) F.deRuta(); else if (document.body.classList.contains('admin')) F.ver('portada'); });

F.pintarNav = () => {
  if (S.cliente || !document.body.classList.contains('admin')) return; const t = S.t, c = t ? F.cuentasDe(t) : { o: 0, b: 0 }, n = { mesas: [c.o, 'ocupadas'], inv: [c.b, 'por agotarse'] }, aqui = S.sec === 'editar' ? 'menu' : S.sec;
  const boton = (k, al) => el('button', { ...(k === aqui ? { 'aria-current': 'page' } : {}), onclick: al || (() => { $('#dmas').open && $('#dmas').close(); F.ir(k); }) }, icono(SEC[k][1]), el('span', {}, SEC[k][0]), n[k]?.[0] && t ? el('b', { 'aria-label': `${n[k][0]} ${n[k][1]}` }, n[k][0]) : null);
  $('#a-nav').replaceChildren(...GRUPOS.map(([g, ks]) => el('div', { role: 'group', 'aria-label': g }, el('p', {}, g), ks.map(k => boton(k)))));
  const mas = el('button', { ...(BAJO.includes(aqui) ? {} : { 'aria-current': 'page' }), onclick: () => $('#dmas').showModal() }, icono('M4.5 12h.01M12 12h.01M19.5 12h.01'), el('span', {}, 'Más')); mas.classList.add('mas');
  $('#bajo').replaceChildren(...BAJO.map(k => boton(k)), mas);
  $('#a-mas').replaceChildren(...Object.keys(SEC).filter(k => !BAJO.includes(k)).map(k => boton(k)));
  todas('.a-tienda').forEach(s => { s.replaceChildren(el('option', { value: '' }, 'Todos mis cafés'), ...S.tiendas.map(x => el('option', { value: x.uid }, x.local))); s.value = S.sec === 'todos' ? '' : t?.uid || ''; });
  todas('[data-carta]').forEach(b => b.hidden = !t || S.sec === 'todos');
};
todas('.a-tienda').forEach(s => s.onchange = () => { const t = S.tiendas.find(x => x.uid === s.value); if (!t) return F.ir('todos'); const sec = S.sec === 'todos' ? 'inicio' : S.sec === 'editar' ? 'menu' : S.sec; if (S.vista === 'editor') F.guardarYa(); F.alSalirCaja(); F.usar(t); F.ir(sec); });
todas('[data-carta]').forEach(b => b.onclick = () => F.abrirTienda(S.t, 'carta'));
$('#a-marca').onclick = () => { S.t = null; F.ver('portada'); };

// ---------- menú: todos los productos en una tabla ----------
let filtro = 'todo'; const elegidos = new Set(), norma = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PASA = { todo: () => true, agotado: i => i.ag, sinprecio: i => !i.p, sintexto: i => !i.d }, NF = { agotado: 'Agotados', sinprecio: 'Sin precio', sintexto: 'Sin descripción' };
const visibles = () => { const q = norma($('#u-busca').value.trim()); return S.t.items.filter(i => (PASA[filtro] ? PASA[filtro](i) : i.cat === filtro) && (!q || norma(i.n + ' ' + i.d).includes(q))); };
const marca = (i, si) => { i.et = (i.et || []).filter(x => x !== 'reco'); if (si) i.et.unshift('reco'); if (!i.et.length) delete i.et; };
F.dibMenu = () => {
  const t = S.t, hay = f => t.items.filter(PASA[f] || (i => i.cat === f)).length; for (const id of elegidos) if (!t.items.some(i => i.id === id)) elegidos.delete(id);
  if (filtro !== 'todo' && !hay(filtro)) filtro = 'todo';
  $('#u-filtros').replaceChildren(...[...Object.entries(CATS), ...Object.entries(NF)].filter(([k]) => k === 'todo' || hay(k)).map(([k, n]) => el('button', { 'aria-pressed': k === filtro, onclick: () => { filtro = k; F.dibMenu(); } }, n, el('small', {}, hay(k)))));
  const vis = visibles(), todos = vis.length && vis.every(i => elegidos.has(i.id));
  $('#u-cab').hidden = !vis.length; $('#u-cab').replaceChildren(el('label', { className: 'elige' }, el('input', { type: 'checkbox', checked: todos, 'aria-label': 'Elegir todos los que se ven', onchange: e => { vis.forEach(i => e.target.checked ? elegidos.add(i.id) : elegidos.delete(i.id)); F.dibMenu(); } }), el('span', {}, 'Elegir todos')), ...['Producto', 'Precio', 'Disponible', 'Recomendado'].map(x => el('span', {}, x)));
  $('#u-lista').replaceChildren(...vis.map(i => fila(t, i)));
  $('#u-nada').hidden = vis.length > 0; $('#u-nada').textContent = t.items.length ? 'Ningún producto coincide con la búsqueda.' : 'Esta carta está vacía. Agrega productos del catálogo o crea los tuyos.';
  dibLote();
};
function fila(t, i) {
  const f = el('div', { className: 'tfila' + (i.ag ? ' sinhay' : '') + (elegidos.has(i.id) ? ' elegida' : ''), 'data-id': i.id });
  const repinta = () => { const n = fila(t, i), a = document.activeElement?.getAttribute('role') === 'switch' ? '.sw' : '.est'; f.replaceWith(n); n.querySelector(a)?.focus({ preventScroll: true }); };
  const reco = !!i.et?.includes('reco'), estrella = icono('m12 4 2.5 5.2 5.7.8-4.1 4 1 5.7L12 17l-5.1 2.7 1-5.7-4.1-4 5.7-.8z');
  f.append(el('label', { className: 'elige' }, el('input', { type: 'checkbox', checked: elegidos.has(i.id), 'aria-label': 'Elegir ' + i.n, onchange: e => { e.target.checked ? elegidos.add(i.id) : elegidos.delete(i.id); f.classList.toggle('elegida', e.target.checked); dibLote(); const c = $('#u-cab input'); c.checked = visibles().every(x => elegidos.has(x.id)); } })),
    el('button', { className: 'tnom', 'aria-label': 'Editar ' + i.n, onclick: () => F.ir('editar', { id: i.id }) }, el('i', { style: { background: fondoDe(i) } }, foto(i)), el('span', {}, el('b', {}, i.n || 'Sin nombre'), el('small', {}, i.d || CATS[i.cat]))),
    el('label', { className: 'tprecio' }, el('span', {}, t.moneda), el('input', { type: 'number', min: 0, step: 'any', inputMode: 'decimal', 'aria-label': 'Precio de ' + i.n, value: i.p || '', placeholder: 'Sin precio', oninput: e => { i.p = Math.max(0, +e.target.value || 0); F.rehacer(); }, onkeydown: e => { if (e.key !== 'Enter') return; const s = f.nextElementSibling?.querySelector('.tprecio input'); s ? (s.focus(), s.select()) : e.target.blur(); } })),
    el('button', { className: 'sw', role: 'switch', 'aria-checked': String(!i.ag), 'aria-label': `${i.n} disponible`, onclick: () => { if (i.ag) delete i.ag; else i.ag = 1; F.salvar(); repinta(); } }, el('u')),
    el('button', { className: 'est', 'aria-pressed': String(reco), 'aria-label': `Recomendar ${i.n}`, title: 'Recomendado', onclick: () => { marca(i, !reco); F.salvar(); repinta(); } }, estrella));
  return f;
}
// Todo cambio en grupo se puede deshacer
function enGrupo(txt, fn) { const t = S.t, antes = copia(t.items), n = elegidos.size; if (fn(t.items.filter(i => elegidos.has(i.id)), t) === false) return; F.salvar(); F.dibMenu(); avisar(txt(n), 'Deshacer', () => { t.items = antes; F.salvar(); if (S.t === t && S.vista === 'menu') F.dibMenu(); }); }
const cp = (n, a) => `${n} ${n === 1 ? 'producto' : 'productos'} ${a}${n === 1 ? '' : 's'}`;
function mover(d) { // cada elegido cambia de lugar con el vecino que se ve, para que también sirva dentro de una categoría
  const a = S.t.items, v = visibles(); if (d > 0) v.reverse(); let antes = null;
  for (const i of v) { if (elegidos.has(i.id)) { if (antes) { const x = a.indexOf(antes), y = a.indexOf(i);[a[x], a[y]] = [a[y], a[x]]; } } else antes = i; }
  F.salvar(); F.dibMenu();
}
function dibLote() {
  const n = elegidos.size, L = $('#u-lote'), otros = S.tiendas.filter(t => t !== S.t); L.hidden = !n; if (!n) return; const b = (tx, fn) => el('button', { className: 'b chico', onclick: fn }, tx);
  L.replaceChildren(el('strong', {}, `${n} ${n === 1 ? 'elegido' : 'elegidos'}`), b('Ajustar precio', ajustarPrecio),
    b('Agotado', () => enGrupo(n => cp(n, 'agotado'), is => is.forEach(i => i.ag = 1))), b('Disponible', () => enGrupo(n => `${n} ${n === 1 ? 'producto disponible' : 'productos disponibles'}`, is => is.forEach(i => delete i.ag))),
    b('Subir', () => mover(-1)), b('Bajar', () => mover(1)),
    otros.length ? el('select', { 'aria-label': 'Copiar a otro café', onchange: e => copiarA(S.tiendas.find(t => t.uid === e.target.value)) }, el('option', { value: '' }, 'Copiar a…'), otros.map(t => el('option', { value: t.uid }, t.local))) : null,
    b('Eliminar', () => enGrupo(n => cp(n, 'eliminado'), (is, t) => { t.items = t.items.filter(i => !is.includes(i)); elegidos.clear(); })), el('button', { className: 'texto-b', onclick: () => { elegidos.clear(); F.dibMenu(); } }, 'Quitar selección'));
}
function copiarA(d) {
  if (!d) return; const is = S.t.items.filter(i => elegidos.has(i.id)), cabe = 80 - d.items.length; if (is.length > cabe) { dibLote(); return avisar(cabe > 0 ? `En ${d.local} solo caben ${cabe} más` : `${d.local} ya tiene 80 productos, el máximo`); }
  const ns = is.map(i => limpiarItem({ ...copia(i), id: nid() })); d.items.push(...ns); F.salvar(); elegidos.clear(); F.dibMenu(); avisar(`${cp(ns.length, 'copiado')} a ${d.local}`, 'Deshacer', () => { d.items = d.items.filter(i => !ns.includes(i)); F.salvar(); });
}
function ajustarPrecio() {
  const t = S.t, is = t.items.filter(i => elegidos.has(i.id) && i.p); if (!is.length) return avisar('Los elegidos no tienen precio todavía'); let pc = 10, red = Math.max(...is.map(i => i.p)) >= 1000 ? 100 : 0;
  const nuevo = p => { const v = p * (1 + pc / 100); return Math.max(0, red ? Math.round(v / red) * red : Math.round(v * 100) / 100); };
  const dib = () => { const m = el('ul', { className: 'muestra' }), pinta = () => m.replaceChildren(...is.slice(0, 4).map(i => el('li', {}, el('span', {}, i.n), el('s', {}, precio(t, i.p)), el('b', {}, precio(t, nuevo(i.p))))), is.length > 4 ? el('li', {}, `y ${is.length - 4} más`) : '');
    $('#x-cuerpo').replaceChildren(el('div', { className: 'ops' }, [-10, -5, 5, 10, 15].map(v => el('button', { 'aria-pressed': v === pc, onclick: () => { pc = v; dib(); } }, (v > 0 ? '+' : '') + v + ' %'))), el('label', { className: 'campo' }, el('span', {}, 'Otro porcentaje'), el('input', { type: 'number', value: pc, min: -90, max: 500, step: 'any', oninput: e => { pc = Math.min(500, Math.max(-90, +e.target.value || 0)); pinta(); } })),
      el('label', { className: 'campo' }, el('span', {}, 'Redondear'), el('select', { onchange: e => { red = +e.target.value; pinta(); } }, [[0, 'Sin redondear'], [50, 'A 50'], [100, 'A 100'], [500, 'A 500'], [1000, 'A 1.000']].map(([v, n]) => el('option', { value: v, selected: v === red }, n)))), m,
      el('button', { className: 'b lleno ancho', onclick: () => { $('#dprecio').close(); enGrupo(() => cp(is.length, 'ajustado'), xs => xs.forEach(i => { if (i.p) i.p = nuevo(i.p); })); } }, 'Aplicar')); pinta(); };
  dib(); $('#dprecio').showModal();
}
$('#u-busca').oninput = () => F.dibMenu(); $('#u-agregar').onclick = () => F.abrirCatalogo();

// ---------- ajustes ----------
function dibAjustes() {
  const t = S.t, k = F.cajaDe(t), bloque = (n, ...c) => el('fieldset', {}, el('legend', {}, n), ...c), paso = d => () => { F.ajustarMesas(k.mesas.length + d); dibAjustes(); };
  $('#j-cuerpo').replaceChildren(
    bloque('Mesas', el('p', {}, 'Cuántas mesas tiene el local. Las que están ocupadas o reservadas no se quitan.'), el('div', { className: 'pasos-n' }, el('button', { 'aria-label': 'Quitar una mesa', onclick: paso(-1) }, '−'), el('strong', {}, k.mesas.length), el('button', { 'aria-label': 'Agregar una mesa', onclick: paso(1) }, '+'))),
    bloque('Propina sugerida al cobrar', el('div', { className: 'ops' }, [0, 5, 10, 15].map(p => el('button', { 'aria-pressed': p === k.prop, onclick: () => { F.ajustarPropina(p); dibAjustes(); } }, p ? p + ' %' : 'Sin propina')))),
    bloque('Copia de seguridad', el('p', {}, 'Tus cafés, ventas e inventario se guardan en este navegador. Descarga una copia para no perderlos o para seguir en otro equipo.'), el('div', { className: 'fila' }, el('button', { className: 'b chico lleno', onclick: F.respaldar }, 'Descargar copia'), el('button', { className: 'b chico', onclick: F.restaurar }, 'Abrir copia o menú'))),
    bloque('Este café', el('div', { className: 'fila' }, el('button', { className: 'b chico', onclick: () => F.duplicar(t) }, 'Duplicar café'), el('button', { className: 'b chico peligro', onclick: () => F.eliminar(t) }, 'Eliminar café'))));
}

// ---------- otra pestaña cambió los cafés ----------
addEventListener('storage', e => {
  if (e.key !== LL || S.cliente || !S.E) return; let g; try { g = JSON.parse(e.newValue); } catch { } if (!Array.isArray(g)) return;
  const uid = S.t?.uid; S.tiendas = sanas(g); if (uid) { S.t = S.tiendas.find(t => t.uid === uid) || null; S.lista = []; }
  if (!document.body.classList.contains('admin')) { if (uid && !S.t) F.ver('portada'); return; }
  if (S.vista === 'caja' && S.t) F.recargarCaja(); else if (S.sec === 'editar' || S.vista !== 'menu') { const id = S.det; F.ir(S.sec, { id, push: false }); } else F.dibMenu(); F.pintarNav();
});
