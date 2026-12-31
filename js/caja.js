// La caja de cada café: mesas, cuentas, cobro, ventas e inventario. Todo vive en este navegador;
// lee() y graba() son los dos únicos puntos que habría que cambiar para conectar un servidor.
import { CATS } from './datos.js';
import { foto } from './fotos.js';
import { $, el, avisar, S, precio, fondoDe } from './comun.js';

const F = S.fn, LL = 'sobremesa.caja.v1', num = v => Math.max(0, +v || 0), ent = v => Math.max(0, Math.round(+v || 0));
const METODOS = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' }, ESTADOS = { libre: 'Libre', ocupada: 'Ocupada', reservada: 'Reservada' };
const nueva = () => ({ mesas: Array.from({ length: 8 }, (_, i) => ({ n: i + 1, e: 'libre' })), ventas: [], stock: {}, prop: 10, folio: 1 });
let todo = null;
function lee() { if (todo) return todo; try { todo = JSON.parse(localStorage.getItem(LL)) } catch { } return todo = sana(todo); }
function graba() { try { localStorage.setItem(LL, JSON.stringify(todo)); } catch { avisar('Este navegador no deja guardar la caja. Descarga una copia.'); } }
function sana(d) { // una copia dañada o ajena no debe tumbar la caja
  const r = {}; if (d && typeof d === 'object') for (const k of Object.keys(d)) {
    const x = d[k]; if (!x || typeof x !== 'object' || !/^[\w-]+$/.test(k)) continue; const lin = a => (Array.isArray(a) ? a : []).filter(l => l && l.id).map(l => ({ id: String(l.id).slice(0, 24), n: String(l.n || '').slice(0, 40), p: num(l.p), c: ent(l.c) })).filter(l => l.c);
    r[k] = { mesas: (Array.isArray(x.mesas) ? x.mesas : []).slice(0, 99).map(m => ({ n: ent(m?.n) || 1, e: m?.e in ESTADOS ? m.e : 'libre', ...(m?.desde ? { desde: ent(m.desde) } : {}), ...(m?.l ? { l: lin(m.l) } : {}), ...(m?.nota ? { nota: String(m.nota).slice(0, 140) } : {}) })), ventas: (Array.isArray(x.ventas) ? x.ventas : []).filter(v => v && v.t).map(v => ({ f: ent(v.f), t: ent(v.t), mesa: ent(v.mesa), l: lin(v.l), sub: num(v.sub), prop: num(v.prop), tot: num(v.tot), m: v.m in METODOS ? v.m : 'efectivo', ...(v.x ? { x: 1 } : {}) })), stock: Object.fromEntries(Object.entries(x.stock || {}).map(([a, b]) => [a, ent(b)])), prop: Math.min(100, num(x.prop)), folio: ent(x.folio) || 1 };
  } return r;
}
const K = t => lee()[t.uid] ||= nueva();
F.cajaDatos = () => lee(); F.sumarCaja = d => { const x = sana(d), T = lee(); for (const k in x) if (!T[k]?.ventas.length) T[k] = x[k]; graba(); };
const cuenta = m => (m.l || []).reduce((s, l) => s + l.p * l.c, 0), piezas = l => l.reduce((s, x) => s + x.c, 0);
const dia = d => { const x = new Date(d); return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
const buenas = (k, desde = dia(Date.now())) => k.ventas.filter(v => !v.x && v.t >= desde), suma = (a, f = v => v.tot) => a.reduce((s, v) => s + f(v), 0);
const cu = (n, p) => `${n} ${p}${n === 1 ? '' : 's'}`;
const hace = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? 'recién abierta' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const plata = v => precio(S.t, v), hora = t => new Date(t).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });

// ---------- resumen de todas las tiendas ----------
F.cajaCorta = t => { const k = lee()[t.uid]; if (!k) return 'Caja sin estrenar'; const o = k.mesas.filter(m => m.e === 'ocupada').length; return `Hoy ${precio(t, suma(buenas(k)))}. ${o} de ${k.mesas.length} mesas ocupadas`; };
F.dibResumen = () => {
  const ts = S.tiendas.filter(t => lee()[t.uid]), R = $('#p-resumen'); if (!ts.length) return R.replaceChildren();
  const hoy = dia(Date.now()), una = new Set(ts.map(t => t.moneda)).size === 1, fila = ts.map(t => { const k = K(t), v = buenas(k); return { t, v: suma(v), n: v.length, sem: suma(buenas(k, hoy - 6 * 864e5)), o: k.mesas.filter(m => m.e === 'ocupada').length, m: k.mesas.length, b: Object.values(k.stock).filter(x => x < 5).length }; }), tope = Math.max(1, ...fila.map(f => f.sem)), M = v => precio(ts[0], v);
  R.replaceChildren(el('div', { className: 'cifras' }, [['Ventas de hoy', una ? M(suma(fila, f => f.v)) : 'Por café'], ['Cobros de hoy', suma(fila, f => f.n)], ['Mesas ocupadas', `${suma(fila, f => f.o)} de ${suma(fila, f => f.m)}`], ['Productos por agotarse', suma(fila, f => f.b)]].map(([a, b]) => el('p', {}, el('span', {}, a), el('strong', {}, b)))),
    el('div', { className: 'barras' }, el('h3', {}, 'Últimos 7 días'), fila.sort((a, b) => b.sem - a.sem).map(f => el('button', { onclick: () => { F.abrirCaja(f.t); tab('ventas'); } }, el('span', {}, f.t.local), el('i', {}, el('u', { style: { width: (una ? f.sem / tope * 100 : 0) + '%', background: f.t.fondo } })), el('b', {}, precio(f.t, f.sem))))));
};

// ---------- pantalla ----------
let act = 'mesas', rango = 1, abierta = null;
F.abrirCaja = t => { S.t = t; K(t); graba(); $('#k-nombre').textContent = t.local; F.ver('caja'); $('#caja').scrollTop = 0; tab('mesas'); };
$('#k-volver').onclick = () => F.ver('panel'); $('#k-carta').onclick = () => { const t = S.t; F.abrirTienda(t, 'carta'); };
function tab(k) { act = k; for (const x of ['mesas', 'ventas', 'inv']) $('#k-t-' + x).ariaSelected = $('#k-t-' + x).ariaPressed = String(x === k); ({ mesas: dibMesas, ventas: dibVentas, inv: dibInv })[k](); }
for (const x of ['mesas', 'ventas', 'inv']) $('#k-t-' + x).onclick = () => tab(x);
const item = id => S.t.items.find(i => i.id === id);

function dibMesas() {
  const k = K(S.t), c = e => k.mesas.filter(m => m.e === e).length;
  $('#k-cuerpo').replaceChildren(el('p', { className: 'leyenda' }, `${cu(c('libre'), 'libre')}, ${cu(c('ocupada'), 'ocupada')} y ${cu(c('reservada'), 'reservada')}. En las mesas abiertas hay ${plata(suma(k.mesas, cuenta))}.`),
    el('div', { className: 'salon' }, k.mesas.map(m => el('button', { className: 'mesa ' + m.e, onclick: () => abrirMesa(m), 'aria-label': `Mesa ${m.n}, ${ESTADOS[m.e]}` }, el('i', { style: { '--c': S.t.fondo } }, m.l?.length ? m.l.slice(0, 3).map(l => item(l.id) ? foto(item(l.id)) : null) : null, el('b', {}, m.n)), el('strong', {}, m.e === 'ocupada' ? plata(cuenta(m)) : ESTADOS[m.e]), el('small', {}, m.e === 'ocupada' ? `${piezas(m.l || [])} ${piezas(m.l || []) === 1 ? 'producto' : 'productos'}, ${hace(m.desde || Date.now())}` : ' '))),
      ),
    el('div', { className: 'fila' }, k.mesas.length < 99 ? el('button', { className: 'b chico', onclick: () => { k.mesas.push({ n: Math.max(0, ...k.mesas.map(m => m.n)) + 1, e: 'libre' }); graba(); dibMesas(); } }, 'Agregar mesa') : null, k.mesas.length > 1 ? el('button', { className: 'b chico', onclick: () => { const m = k.mesas.at(-1); if (m.e !== 'libre') return avisar(`La mesa ${m.n} no está libre`); k.mesas.pop(); graba(); dibMesas(); } }, 'Quitar la última') : null));
}
function abrirMesa(m) { abierta = m; busca = ''; dibMesa(); if (!$('#dmesa').open) $('#dmesa').showModal(); $('#dmesa').scrollTop = 0; }
let busca = '';
function sumarA(m, i, d) {
  const k = K(S.t), l = (m.l ||= []).find(x => x.id === i.id); if (d > 0 && i.id in k.stock && k.stock[i.id] < enCurso(k, i.id) + 1) return avisar(`No queda más ${i.n} en el inventario`);
  if (l) l.c += d; else if (d > 0) m.l.push({ id: i.id, n: i.n, p: i.p, c: 1 }); m.l = m.l.filter(x => x.c > 0); if (m.l.length && m.e !== 'ocupada') { m.e = 'ocupada'; m.desde = Date.now(); } graba(); dibMesa();
}
const enCurso = (k, id) => suma(k.mesas, m => suma((m.l || []).filter(l => l.id === id), l => l.c));
function dibMesa() {
  const m = abierta, k = K(S.t), D = $('#m-cuerpo'), foco = document.activeElement?.id === 'm-busca', tot = cuenta(m); $('#m-n').textContent = 'Mesa ' + m.n; $('#m-n').dataset.e = m.e;
  const q = busca.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), prods = S.t.items.filter(i => !q || (i.n + ' ' + CATS[i.cat]).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(q));
  const estados = el('div', { className: 'ops' }, Object.entries(ESTADOS).map(([e, n]) => el('button', { 'aria-pressed': m.e === e, onclick: () => { if (e === 'libre' && m.l?.length) return avisar('Cobra o vacía la cuenta antes de liberar la mesa'); m.e = e; if (e === 'ocupada') m.desde ||= Date.now(); else { delete m.desde; if (e === 'libre') delete m.nota; } graba(); dibMesa(); } }, n)));
  const cart = el('div', { className: 'cuenta-mesa' }, m.l?.length ? el('ul', {}, m.l.map(l => { const i = item(l.id) || { id: l.id, n: l.n, p: l.p }; return el('li', {}, item(l.id) ? foto(i) : el('span'), el('span', {}, l.n, el('small', {}, plata(l.p))), el('span', { className: 'cant' }, el('button', { 'aria-label': 'Quitar ' + l.n, onclick: () => sumarA(m, i, -1) }, '−'), l.c, el('button', { 'aria-label': 'Sumar ' + l.n, onclick: () => sumarA(m, i, 1) }, '+')), el('b', {}, plata(l.p * l.c))); })) : el('p', {}, 'Esta mesa no lleva nada todavía. Toca un producto para sumarlo.'),
    el('input', { type: 'text', id: 'm-nota', maxLength: 140, value: m.nota || '', placeholder: 'Nota: sin azúcar, cumpleaños…', 'aria-label': 'Nota de la mesa', onchange: e => { m.nota = e.target.value; graba(); } }),
    m.l?.length ? el('div', { className: 'total' }, el('span', {}, 'Van'), el('strong', {}, plata(tot))) : null,
    m.l?.length ? el('div', { className: 'fila' }, el('button', { className: 'b lleno', onclick: () => cobrar(m) }, 'Cobrar'), k.mesas.some(x => x.e !== 'ocupada' && x !== m) ? el('select', { id: 'm-mover', 'aria-label': 'Pasar la cuenta a otra mesa', onchange: e => { const d = k.mesas.find(x => x.n === +e.target.value); if (!d) return; Object.assign(d, { e: 'ocupada', desde: m.desde, l: m.l, nota: m.nota }); m.e = 'libre'; delete m.l; delete m.desde; delete m.nota; graba(); avisar(`La cuenta pasó a la mesa ${d.n}`); abrirMesa(d); } }, el('option', { value: '' }, 'Pasar a otra mesa'), k.mesas.filter(x => x.e !== 'ocupada' && x !== m).map(x => el('option', { value: x.n }, 'Mesa ' + x.n))) : null) : null);
  D.replaceChildren(estados, cart, el('div', {}, el('input', { type: 'search', id: 'm-busca', value: busca, placeholder: 'Buscar producto', 'aria-label': 'Buscar producto', oninput: e => { busca = e.target.value; dibMesa(); } }), el('div', { className: 'rejilla' }, prods.map(i => { const s = i.id in k.stock ? k.stock[i.id] - enCurso(k, i.id) : null; return el('button', { disabled: s !== null && s <= 0, style: { background: fondoDe(i), '--k': 'inherit' }, onclick: () => sumarA(m, i, 1) }, foto(i), el('b', {}, i.n), el('span', {}, s !== null && s <= 0 ? 'Agotado' : i.p ? plata(i.p) : 'Sin precio')); }))));
  D.querySelectorAll('.rejilla button').forEach((b, j) => b.style.color = tinta(prods[j].c)); if (foco) { const b = $('#m-busca'); b.focus(); b.setSelectionRange(busca.length, busca.length); }
}
import { tintaDe as tinta } from './comun.js';
$('#dmesa').addEventListener('close', () => { abierta = null; if (S.vista === 'caja' && act === 'mesas') dibMesas(); });

// ---------- cobro y recibo ----------
function cobrar(m) {
  const k = K(S.t), sub = cuenta(m); let prop = k.prop, met = 'efectivo', recibe = '';
  const dib = () => {
    const pr = Math.round(sub * prop / 100), tot = sub + pr, falta = num(recibe) - tot, vuelto = el('p', { className: 'vuelto' }); const v = () => { const d = num(recibe) - tot; vuelto.textContent = !recibe ? '' : d >= 0 ? `Cambio: ${plata(d)}` : `Faltan ${plata(-d)}`; }; v();
    $('#o-cuerpo').replaceChildren(el('fieldset', {}, el('legend', {}, 'Propina voluntaria'), el('div', { className: 'ops' }, [0, 5, 10, 15].map(p => el('button', { 'aria-pressed': p === prop, onclick: () => { prop = p; dib(); } }, p ? p + '%' : 'Sin propina')))),
      el('fieldset', {}, el('legend', {}, 'Pago'), el('div', { className: 'ops' }, Object.entries(METODOS).map(([x, n]) => el('button', { 'aria-pressed': x === met, onclick: () => { met = x; dib(); } }, n)))),
      met === 'efectivo' ? el('label', { className: 'campo' }, el('span', {}, 'Recibes'), el('input', { type: 'number', id: 'o-recibe', min: 0, step: 'any', inputMode: 'decimal', value: recibe, placeholder: String(tot), oninput: e => { recibe = e.target.value; v(); } }), vuelto) : '',
      el('dl', { className: 'sumas' }, el('dt', {}, 'Cuenta'), el('dd', {}, plata(sub)), el('dt', {}, 'Propina'), el('dd', {}, plata(pr))), el('div', { className: 'total' }, el('span', {}, 'Total'), el('strong', {}, plata(tot))),
      el('button', { className: 'b lleno ancho', onclick: () => { if (met === 'efectivo' && recibe && num(recibe) < tot) return avisar('Lo recibido no alcanza para el total');
        const venta = { f: k.folio++, t: Date.now(), mesa: m.n, l: m.l.map(l => ({ ...l })), sub, prop: pr, tot, m: met }; k.ventas.push(venta); k.prop = prop; m.l.forEach(l => { if (l.id in k.stock) k.stock[l.id] = Math.max(0, k.stock[l.id] - l.c); }); m.e = 'libre'; delete m.l; delete m.desde; delete m.nota; graba(); $('#dcobro').close(); $('#dmesa').close(); recibo(venta); } }, 'Confirmar el pago'));
  }; dib(); $('#dcobro').showModal();
}
function recibo(v) {
  const t = S.t; $('#recibo').replaceChildren(el('h2', {}, t.local), t.dir ? el('p', {}, t.dir) : '', el('p', {}, `Recibo ${v.f}, mesa ${v.mesa}`), el('p', {}, new Date(v.t).toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' })), v.x ? el('p', { className: 'anulada' }, 'Anulado') : '',
    el('ul', {}, v.l.map(l => el('li', {}, el('span', {}, `${l.c} × ${l.n}`), el('b', {}, plata(l.p * l.c))))), el('dl', { className: 'sumas' }, el('dt', {}, 'Cuenta'), el('dd', {}, plata(v.sub)), el('dt', {}, 'Propina'), el('dd', {}, plata(v.prop))), el('div', { className: 'total' }, el('span', {}, 'Total'), el('strong', {}, plata(v.tot))), el('p', {}, `Pagado con ${METODOS[v.m].toLowerCase()}. Gracias por venir.`), el('small', {}, 'Recibo interno. No es una factura electrónica.'));
  $('#v-whats').href = 'https://wa.me/?text=' + encodeURIComponent(`${t.local}\nRecibo ${v.f}\n${v.l.map(l => `${l.c} × ${l.n}: ${plata(l.p * l.c)}`).join('\n')}\nPropina: ${plata(v.prop)}\nTotal: ${plata(v.tot)}`); $('#drecibo').showModal();
}
$('#v-imprimir').onclick = () => window.print();

// ---------- ventas ----------
function dibVentas() {
  const k = K(S.t), hoy = dia(Date.now()), desde = hoy - (rango - 1) * 864e5, todas = k.ventas.filter(v => v.t >= desde), vs = todas.filter(v => !v.x), tot = suma(vs), por = {}, prod = {};
  vs.forEach(v => { por[v.m] = (por[v.m] || 0) + v.tot; v.l.forEach(l => { const p = prod[l.id] ||= { n: l.n, c: 0, v: 0, id: l.id }; p.c += l.c; p.v += l.c * l.p; }); });
  const barras = rango === 1 ? (() => { const h = Array(24).fill(0); vs.forEach(v => h[new Date(v.t).getHours()] += v.tot); let a = h.findIndex(x => x), b = h.findLastIndex(x => x); if (a < 0) return []; a = Math.min(a, 8); b = Math.max(b, 18); return h.slice(a, b + 1).map((v, i) => [v, (a + i) % 2 ? '' : `${(a + i) % 12 || 12}${a + i < 12 ? 'a' : 'p'}`, `${a + i}:00`]); })() : Array.from({ length: rango }, (_, i) => { const d = new Date(hoy); d.setDate(d.getDate() - rango + 1 + i); const x = d.getTime(), y = new Date(d); y.setDate(y.getDate() + 1); return [suma(vs.filter(v => v.t >= x && v.t < y.getTime())), rango === 7 || i % 5 === 0 ? d.toLocaleDateString('es-CO', rango === 7 ? { weekday: 'short' } : { day: 'numeric' }) : '', d.toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })]; });
  const mx = Math.max(1, ...barras.map(b => b[0])), top = Object.values(prod).sort((a, b) => b.c - a.c).slice(0, 6), mt = top[0]?.c || 1;
  $('#k-cuerpo').replaceChildren(el('div', { className: 'ops' }, [[1, 'Hoy'], [7, '7 días'], [30, '30 días']].map(([r, n]) => el('button', { 'aria-pressed': r === rango, onclick: () => { rango = r; dibVentas(); } }, n))),
    el('div', { className: 'cifras' }, [['Vendido', plata(tot)], ['Cobros', vs.length], ['Promedio por mesa', plata(vs.length ? Math.round(tot / vs.length) : 0)], ['Propinas', plata(suma(vs, v => v.prop))]].map(([a, b]) => el('p', {}, el('span', {}, a), el('strong', {}, b)))),
    ...(vs.length ? [el('div', { className: 'graf' }, el('h3', {}, rango === 1 ? 'Por hora' : 'Por día'), el('div', { className: 'cols' }, barras.map(([v, n, tx]) => el('div', { title: `${tx}: ${plata(v)}`, role: 'img', 'aria-label': `${tx}: ${plata(v)}` }, el('i', { style: { height: Math.max(v ? 3 : 0, v / mx * 100) + '%', background: S.t.fondo === '#f7f7f5' ? '#2b1210' : S.t.fondo } }), el('small', {}, n))))),
      el('div', { className: 'pares' }, el('div', { className: 'barras' }, el('h3', {}, 'Lo más pedido'), top.map(p => el('div', {}, el('span', {}, p.n), el('i', {}, el('u', { style: { width: p.c / mt * 100 + '%', background: '#e5301f' } })), el('b', {}, p.c)))), el('div', { className: 'barras' }, el('h3', {}, 'Cómo pagaron'), Object.entries(por).sort((a, b) => b[1] - a[1]).map(([m, v]) => el('div', {}, el('span', {}, METODOS[m]), el('i', {}, el('u', { style: { width: v / tot * 100 + '%', background: '#2b1210' } })), el('b', {}, plata(v))))))] : [el('p', { className: 'leyenda' }, 'No hay ventas en este periodo. Aparecen aquí cuando cobras una mesa.')]),
    todas.length ? el('div', { className: 'ventas' }, el('div', { className: 'fila' }, el('h3', {}, 'Cobros'), el('button', { className: 'b chico', onclick: () => bajarCSV(todas) }, 'Descargar para Excel')), [...todas].reverse().slice(0, 100).map(v => el('div', { className: v.x ? 'nula' : '' }, el('button', { onclick: () => recibo(v) }, el('b', {}, plata(v.tot)), el('span', {}, `Recibo ${v.f}, mesa ${v.mesa}. ${rango > 1 ? new Date(v.t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) + ', ' : ''}${hora(v.t)}. ${METODOS[v.m]}`)), el('button', { className: 'texto-b', onclick: () => { const d = v.x ? -1 : 1; if (v.x) delete v.x; else v.x = 1; v.l.forEach(l => { if (l.id in k.stock) k.stock[l.id] = Math.max(0, k.stock[l.id] + d * l.c); }); graba(); dibVentas(); } }, v.x ? 'Recuperar' : 'Anular')))) : '');
}
function bajarCSV(vs) {
  const q = s => { s = String(s); if (/^[=+\-@\t]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }, f = [['Recibo', 'Fecha', 'Hora', 'Mesa', 'Productos', 'Cuenta', 'Propina', 'Total', 'Pago', 'Estado'], ...vs.map(v => { const d = new Date(v.t), z = n => String(n).padStart(2, '0'); return [v.f, `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, `${z(d.getHours())}:${z(d.getMinutes())}`, v.mesa, v.l.map(l => `${l.c} x ${l.n}`).join(', '), v.sub, v.prop, v.tot, METODOS[v.m], v.x ? 'Anulado' : 'Pagado']; })];
  const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + f.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv' })), download: `ventas-${S.t.slug}.csv` }); document.body.append(a); a.click(); a.remove();
}

// ---------- inventario ----------
function dibInv() {
  const k = K(S.t), dibuja = () => tab('inv');
  $('#k-cuerpo').replaceChildren(el('p', { className: 'leyenda' }, 'Escribe cuántas unidades tienes. Al cobrar se descuentan solas. Lo que dejes vacío no se controla.'),
    el('div', { className: 'inv' }, [...S.t.items].sort((a, b) => (k.stock[a.id] ?? 1e9) - (k.stock[b.id] ?? 1e9)).map(i => { const s = k.stock[i.id], pon = v => { if (v === '') delete k.stock[i.id]; else k.stock[i.id] = ent(v); graba(); }; return el('div', { className: s < 5 ? 'poco' : '' }, el('i', { style: { background: fondoDe(i) } }, foto(i)), el('span', {}, el('b', {}, i.n), el('small', {}, s === undefined ? 'Sin controlar' : s === 0 ? 'Agotado' : s < 5 ? 'Por agotarse' : 'Disponible')), el('input', { type: 'number', min: 0, step: 1, inputMode: 'numeric', value: s ?? '', placeholder: 'Sin límite', 'aria-label': 'Unidades de ' + i.n, onchange: e => { pon(e.target.value); dibuja(); } }), el('button', { className: 'b chico', 'aria-label': `Sumar 10 de ${i.n}`, onclick: () => { pon((s || 0) + 10); dibuja(); } }, '+10')); })));
}
