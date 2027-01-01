import { DETALLES, ETIQUETAS, CATS, CAPAS, VASOS, TOQUES, PLATOS, PANES, RELLENOS, LETRAS, TUESTES, FICHA, desempacar, leerPublicada, cargarTiendas } from './datos.js';
import { crearEscena, calma } from './escena.js';
import { foto, yaLista } from './fotos.js';
import { $, el, oscuro, tintaDe, avisar, S, alergenos, precio, motivo, fondoDe } from './comun.js';
import './panel.js';
import './caja.js';
import './admin.js';

const sel = () => S.lista[S.E.i] || S.lista[0];
const letra = t => { const l = LETRAS[t?.letra] || LETRAS.gordita; document.body.style.setProperty('--disp', l.f); document.body.style.setProperty('--peso', l.w || 400); };

// ---------- fondo: cada plato trae su color y entra como una mancha ----------
let capa = 0, colorAhora = '';
function pintar(c, desde, m = '') {
  if (c + m === colorAhora) return; colorAhora = c + m;
  const [a, b] = $('#fondo').children, n = capa++ % 2 ? a : b, v = n === a ? b : a;
  n.style.background = fondoDe({ c, m }); n.style.zIndex = 1; v.style.zIndex = 0; n.getAnimations().forEach(x => x.cancel());
  if (!calma.matches && desde !== null) { const h = $(`#${S.vista} .hueco`)?.getBoundingClientRect(), x = h?.width ? h.left + h.width / 2 : innerWidth / 2, y = h?.width ? h.top + h.height / 2 : innerHeight / 2; n.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: 750, easing: 'cubic-bezier(.3,.1,.2,1)' }); }
  const o = oscuro(c); document.body.style.setProperty('--t', o ? '#fff' : '#2b1210'); document.body.style.setProperty('--inv', o ? '#2b1210' : '#fff'); document.body.style.background = c;
}

// ---------- vistas ----------
let taza = '';
function ver(v) {
  if (S.vista === 'editor' && v !== 'editor') S.fn.guardarYa();
  S.vista = v; document.body.dataset.vista = v; S.fn.alVer(v); cerrarPlato(); cerrarFicha();
  for (const s of ['portada', 'panel', 'rejilla', 'carta', 'mesa', 'caja', 'editor', 'inicio', 'menu', 'ajustes']) $('#' + s).hidden = s !== v;
  const t = S.t, loza = t?.loza || '#ffffff', fondo = t?.fondo || '#ff9eb5'; letra(S.fn.esAdmin(v) ? null : t); $('#titulo').style.opacity = '';
  if (v === 'portada') {
    if (taza !== loza) S.E.pintarPortada(taza = loza); pintar(fondo);
    $('#local').textContent = t ? t.local : 'Sobremesa'; $('#lema').textContent = t ? t.lema : 'Menús en 3D para cafés que quieren antojar';
    $('#entrar').textContent = t ? 'Ver la carta' : 'Administrar';
    const s = $('#segundo'); s.textContent = !t ? 'Ver un ejemplo' : S.cliente ? 'Sobre el café' : 'Administrar'; s.hidden = S.cliente && t && !(t.hist || t.dir || t.hor || t.ig || t.wa) || !t && !S.tiendas.length;
    document.title = t && S.cliente ? t.local : 'Sobremesa'; requestAnimationFrame(ajustarNombre);
  }
  if (v === 'mesa') { pintar(fondo); pintarMesa(true); }
  if (v === 'rejilla') { pintar('#ffffff', null); dibRejilla(); }
  if (['caja', 'inicio', 'menu', 'ajustes'].includes(v)) pintar('#ffffff', null);
  if (v === 'panel') { S.t = null; pintar('#ffffff'); S.fn.dibTiendas(); }
  S.E.modo(v, $(`#${v} .hueco`));
}
function usar(t) { S.t = t; S.cat = 'todo'; S.mesa = {}; S.E.vaciar(); contar(); }
function abrirTienda(t, v = 'portada') { usar(t); if (v === 'carta') abrirRejilla(); else ver(v); }
async function entrar(destino) {
  if (entrar.ya) return; entrar.ya = true; const P = $('#portada'); P.style.transition = 'opacity .3s'; P.style.opacity = 0;
  const ola = $('#ola'), con = !calma.matches, z = S.E.zambullir(); // la cámara cae dentro del café
  if (con) { await new Promise(r => setTimeout(r, 1000)); ola.style.visibility = 'visible'; await ola.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }).finished; }
  await z; destino(); S.E.emerger(); P.style.opacity = '';
  if (con) await ola.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 950, easing: 'cubic-bezier(.6,0,.3,1)' }).finished;
  ola.style.visibility = 'hidden'; entrar.ya = false;
}

// ---------- carta ----------
function filtrar(id) {
  const its = S.t.items; if (S.cat !== 'todo' && !its.some(i => i.cat === S.cat)) S.cat = 'todo';
  S.lista = its.filter(i => S.cat === 'todo' || i.cat === S.cat); S.E.lista(S.lista, Math.max(0, S.lista.findIndex(i => i.id === id)));
  dibCats();
}
function dibCats() {
  const its = S.t.items;
  $('#cats').replaceChildren(...Object.entries(CATS).filter(([k]) => k === 'todo' || its.some(i => i.cat === k)).map(([k, n]) => el('button', { 'aria-pressed': k === S.cat, onclick: () => { cerrarPlato(); S.cat = k; filtrar(); $('#cats [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); } }, n)));
}
function abrirCarta(id) {
  if (!S.t.items.length) return S.fn.ir('menu');
  $('#volver').textContent = S.t.local; $('#editar').hidden = S.cliente; filtrar(id); ver('carta'); mostrar(sel());
}
function mostrar(it) {
  if (!it) return; const t = $('#titulo'); let n = 0;
  t.replaceChildren(...it.n.split(' ').flatMap(p => [el('span', {}, [...p].map(l => el('b', { style: { 'animation-delay': n++ * 16 + 'ms' } }, l))), ' '])); t.setAttribute('aria-label', it.n);
  $('#desc').textContent = it.d; $('#precio').textContent = it.p ? precio(S.t, it.p) : ''; $('#poner').disabled = !!it.ag; $('#poner').textContent = it.ag ? 'Agotado' : 'A mi mesa';
  const i = S.lista.indexOf(it); $('#antes').disabled = i <= 0; $('#despues').disabled = i >= S.lista.length - 1;
  pintar(it.c, undefined, it.m); if (!$('#ficha').hidden) dibFicha(it); ajustarTitulo();
}
function ajustarTitulo() {
  const t = $('#titulo'), W = t.clientWidth, H = innerHeight; let f = Math.min(W * .21, H * .17, 190); if (S.t?.letra === 'moderna') f *= .8; t.style.fontSize = f + 'px';
  for (let k = 0; k < 16 && (t.scrollWidth > W || t.offsetHeight > H * (innerWidth < 760 ? .185 : .2)); k++) t.style.fontSize = (f *= .92) + 'px';
  t.style.top = ($('#carta header').getBoundingClientRect().bottom || 120) + 8 + 'px';
  $('.aire').style.height = Math.max(20, t.offsetHeight - f * .22) + 'px'; // el plato tapa apenas el pie de las letras
}
function ajustarNombre() { const h = $('#local'); h.style.fontSize = ''; let f = parseFloat(getComputedStyle(h).fontSize); for (let k = 0; k < 24 && (h.scrollWidth > h.clientWidth + 1 || h.offsetHeight > innerHeight * .3); k++) h.style.fontSize = (f *= .93) + 'px'; }
const mover = d => { if (S.vista === 'carta') { cerrarPlato(); S.E.ir(S.E.i + d); } };
function cerrarPlato() { if (!S.E?.abierto) return; S.E.abrir(false); document.body.classList.remove('abierto'); $('#abrir').textContent = 'Por dentro'; $('#abrir').ariaPressed = 'false'; }
$('#abrir').onclick = () => { if (S.E.abierto) return cerrarPlato(); cerrarFicha(); S.E.abrir(true); document.body.classList.add('abierto'); $('#abrir').textContent = 'Volver a armar'; $('#abrir').ariaPressed = 'true'; };

// ---------- ficha: la historia y los datos de cada producto ----------
const medida = (n, v) => el('div', { className: 'medida' }, el('span', {}, n), el('i', { role: 'img', 'aria-label': `${v} de 5` }, [1, 2, 3, 4, 5].map(k => el('u', { className: k <= v ? 'si' : '' }))));
function receta(it) {
  if (it.tipo === 'bebida') { const s = it.capas.reduce((a, c) => a + c[1], 0); return [...it.capas].reverse().map(([k, n]) => [CAPAS[k].n, CAPAS[k].c, n / s, Math.round(VASOS[it.v].ml * n / s / 5) * 5 + ' ml']); }
  return it.base === 'sandwich' ? [PANES[it.pan].n, ...[...it.rell].reverse().map(k => RELLENOS[k].n)].map(n => [n]) : [];
}
function dibFicha(it) {
  const datos = { ...FICHA, ...DETALLES }, f = it.ficha || {}, al = alergenos(it), rs = receta(it), tq = it.tops.filter(t => t !== 'arte').map(t => TOQUES[t].n);
  $('#ficha').replaceChildren(...[
    el('h3', {}, it.n), it.et ? el('div', { className: 'ets' }, it.et.map(e => el('span', {}, ETIQUETAS[e]))) : null, el('p', {}, it.hist || it.d),
    f.notas ? el('div', { className: 'notas' }, el('h4', {}, 'Notas de cata'), el('p', {}, f.notas.split(/[,;]/).map(x => x.trim()).filter(Boolean).map(x => el('span', {}, x)))) : null,
    f.cuerpo || f.acidez || f.dulzor || f.tueste ? el('div', { className: 'medidas' }, [['Cuerpo', f.cuerpo], ['Acidez', f.acidez], ['Dulzor', f.dulzor]].filter(x => x[1]).map(x => medida(...x)), f.tueste ? el('div', { className: 'medida' }, el('span', {}, 'Tueste'), el('b', {}, el('em', { style: { background: ['', '#c08a55', '#9a6335', '#74431f', '#4d2712', '#2a130a'][f.tueste] } }), TUESTES[f.tueste])) : null) : null,
    Object.keys(datos).some(k => f[k]) ? el('dl', {}, Object.entries(datos).filter(([k]) => f[k]).flatMap(([k, [n]]) => [el('dt', {}, n), el('dd', {}, f[k])])) : null,
    rs.length ? el('div', { className: 'receta' }, el('h4', {}, 'Qué lleva'), rs[0].length > 1 ? el('div', { className: 'capas' }, el('div', { className: 'pila' }, rs.map(r => el('i', { style: { background: r[1], flex: r[2] } }))), el('ul', {}, rs.map(r => el('li', {}, el('span', {}, r[0]), r[3])))) : el('p', {}, rs.map(r => r[0]).join(', ')), tq.length ? el('p', {}, 'Con ' + tq.join(', ').toLowerCase() + '.') : null) : tq.length ? el('p', {}, 'Con ' + tq.join(', ').toLowerCase() + '.') : null,
    al.length ? el('p', { className: 'alerg' }, el('b', {}, 'Contiene '), al.join(', ') + '. Si tienes una alergia, confírmalo con el café.') : null
  ].filter(Boolean));
}
function cerrarFicha() { if ($('#ficha').hidden) return; $('#ficha').hidden = true; document.body.classList.remove('ficha'); $('#conocer').ariaExpanded = 'false'; $('#conocer').textContent = 'Descripción'; ajustarTitulo(); }
$('#conocer').onclick = () => { if (!$('#ficha').hidden) return cerrarFicha(); cerrarPlato(); dibFicha(S.lista[S.E.actual] || sel()); $('#ficha').hidden = false; $('#ficha').scrollTop = 0; document.body.classList.add('ficha'); $('#conocer').ariaExpanded = 'true'; $('#conocer').textContent = 'Cerrar'; ajustarTitulo(); };
function infoCafe() {
  const t = S.t; $('#i-n').textContent = t.local; const f = (n, v) => v ? [el('dt', {}, n), el('dd', {}, v)] : [];
  $('#infocafe').replaceChildren(el('p', {}, t.hist || t.lema), el('dl', {}, f('Dirección', t.dir), f('Horario', t.hor), f('Instagram', t.ig && el('a', { href: 'https://instagram.com/' + encodeURIComponent(t.ig.replace(/^@/, '')), target: '_blank', rel: 'noopener' }, '@' + t.ig.replace(/^@/, ''))), f('WhatsApp', t.wa && el('a', { href: 'https://wa.me/' + t.wa, target: '_blank', rel: 'noopener' }, '+' + t.wa)))); $('#dinfo').showModal();
}

// Rótulos del despiece: texto en HTML, unido con una línea a cada pieza 3D
let nMarcas = 0;
function rotular() {
  const a = S.vista === 'carta' ? Math.max(0, S.E.apertura - .35) / .65 : 0, M = $('#marcas'), H = $('#hilos');
  if (a <= 0) { if (nMarcas) { M.replaceChildren(); H.replaceChildren(); nMarcas = 0; } return; }
  const L = S.E.etiquetas(), W = innerWidth, g = Math.max(12, W * .5 - 350), sep = L.length > 9 ? 44 : 58;
  const k = L.map(x => x.n).join('|'); if (nMarcas !== k) { nMarcas = k; M.replaceChildren(...L.map(x => el('p', {}, el('b', {}, x.n), x.d))); H.replaceChildren(...L.map(() => { const G = document.createElementNS('http://www.w3.org/2000/svg', 'g'); G.innerHTML = '<path/><circle r="4"/>'; return G; })); }
  const lados = [[], []]; L.forEach((x, i) => { x.i = i; x.s = x.lado ? (x.lado > 0 ? 0 : 1) : i % 2; lados[x.s].push(x); });
  const fin = innerHeight - (W < 760 ? 150 : 128);
  lados.forEach(l => { l.sort((p, q) => p.y - q.y); l.forEach((x, i) => { x.ty = i ? Math.max(x.y, l[i - 1].ty + sep) : Math.max(x.y, 92); }); for (let i = l.length - 1, tope = fin; i >= 0; i--) { l[i].ty = Math.min(l[i].ty, tope); tope = l[i].ty - sep; } });
  L.forEach(x => {
    const p = M.children[x.i], G = H.children[x.i], w = p.offsetWidth, iz = x.s === 0, px = iz ? g : W - g - w, bx = x.x + (iz ? -1 : 1) * x.r * .8, ex = iz ? px + w + 8 : px - 8;
    p.className = iz ? 'iz' : ''; p.style.transform = `translate(${px}px,${x.ty - 20}px)`; p.style.opacity = G.style.opacity = a;
    G.children[0].setAttribute('d', `M${ex} ${x.ty}L${iz ? Math.max(ex, bx - 14) : Math.min(ex, bx + 14)} ${x.ty}L${bx} ${x.y}`); G.children[1].setAttribute('cx', bx); G.children[1].setAttribute('cy', x.y);
  });
}

// ---------- mi mesa ----------
const enMesa = () => S.t.items.filter(i => S.mesa[i.id]);
function contar() { const n = Object.values(S.mesa).reduce((a, b) => a + b, 0), cs = document.querySelectorAll('.cuenta'); cs.forEach(c => { c.textContent = n; c.classList.remove('salta'); void c.offsetWidth; if (n) c.classList.add('salta'); }); }
$('#poner').onclick = () => { const it = sel(); if (it.ag) return; S.mesa[it.id] = (S.mesa[it.id] || 0) + 1; S.E.saltar(); contar(); };
function pintarMesa(escena) {
  const its = enMesa(), m = S.mesa, suma = its.reduce((s, i) => s + i.p * m[i.id], 0);
  $('#pedido').replaceChildren(...its.map(i => el('li', {}, foto(i), el('span', {}, i.n), el('span', { className: 'cant' }, el('button', { 'aria-label': 'Quitar ' + i.n, onclick: () => cambiar(i.id, -1) }, '−'), m[i.id], el('button', { 'aria-label': 'Sumar ' + i.n, onclick: () => cambiar(i.id, 1) }, '+')), el('span', {}, i.p ? precio(S.t, i.p * m[i.id]) : ''))));
  $('#vacia').hidden = its.length > 0; $('.total').hidden = !suma; $('#total').textContent = precio(S.t, suma); $('.nota').hidden = !its.length; $('#whats').hidden = !its.length || !S.t.wa;
  if (S.t.wa) $('#whats').href = `https://wa.me/${S.t.wa}?text=` + encodeURIComponent(`Hola, ${S.t.local}. Quiero pedir:\n${its.map(i => `${m[i.id]} × ${i.n}`).join('\n')}${suma ? `\nTotal: ${precio(S.t, suma)}` : ''}`);
  if (escena) S.E.ponerMesa(its.slice(0, 11));
}
function cambiar(id, d) { const m = S.mesa; m[id] = Math.max(0, (m[id] || 0) + d); const fuera = !m[id]; if (fuera) delete m[id]; contar(); pintarMesa(fuera); }

// ---------- cuadrícula: la carta completa, con buscador ----------
const norma = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const loQueTiene = i => norma([i.n, i.d, i.hist, i.ficha?.notas, i.ficha?.origen, CATS[i.cat], ...(i.et || []).map(e => ETIQUETAS[e]), ...i.tops.map(t => TOQUES[t].n), ...(i.capas || []).map(c => CAPAS[c[0]].n), ...(i.rell || []).map(r => RELLENOS[r].n), i.base ? PLATOS[i.base].n : '', i.pan ? PANES[i.pan].n : ''].join(' '));
function abrirRejilla() { if (!S.t.items.length) return S.cliente ? avisar('Este café todavía no tiene productos') : S.fn.ir('menu'); S.cat = 'todo'; $('#r-busca').value = ''; ver('rejilla'); $('#rejilla').scrollTop = 0; }
function dibRejilla() {
  const t = S.t, R = $('#rejilla'); R.style.setProperty('--f', t.fondo); R.style.setProperty('--ft', tintaDe(t.fondo)); R.style.setProperty('--fi', oscuro(t.fondo) ? '#2b1210' : '#fff');
  $('#r-volver').textContent = t.local; $('#r-nombre').textContent = t.lema || t.local; $('#r-editar').hidden = S.cliente; llenar(true);
}
function llenar(entrada) {
  const its = S.t.items, q = norma($('#r-busca').value.trim()).split(/\s+/).filter(Boolean); if (S.cat !== 'todo' && !its.some(i => i.cat === S.cat)) S.cat = 'todo';
  $('#r-cats').replaceChildren(...Object.entries(CATS).filter(([k]) => k === 'todo' || its.some(i => i.cat === k)).map(([k, n]) => el('button', { 'aria-pressed': k === S.cat, onclick: () => { S.cat = k; llenar(true); } }, n)));
  const vis = its.filter(i => (S.cat === 'todo' || i.cat === S.cat) && q.every(p => loQueTiene(i).includes(p)));
  $('#r-lista').replaceChildren(...vis.map((i, n) => el('button', { className: 'pieza' + (i.et?.includes('reco') && !q.length ? ' grande' : '') + (i.ag ? ' agotada' : ''), 'data-id': i.id, style: { background: fondoDe(i), color: tintaDe(i.c), 'animation-delay': entrada ? Math.min(n, 14) * 38 + 'ms' : '0ms' }, onclick: e => volar(i, e.currentTarget, vis) },
    foto(i), i.ag ? el('em', {}, 'Agotado') : i.et ? el('em', {}, ETIQUETAS[i.et[0]]) : null, el('b', {}, i.n), el('span', {}, i.p ? precio(S.t, i.p) : ''))));
  $('#r-nada').hidden = vis.length > 0; $('#r-nada').textContent = 'No encontramos eso en la carta. Prueba con otra palabra o mira todo.';
}
// Al tocar una pieza, su color inunda la pantalla y el plato vuela hasta el centro, donde lo recibe el modelo 3D
const inset = (r, q) => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${q}px)`;
let volando = false;
async function volar(it, pieza, vis) {
  if (volando) return; volando = true; const r = pieza.getBoundingClientRect(), f = pieza.querySelector('.foto'), fr = f.getBoundingClientRect(), V = $('#vuelo'), con = !calma.matches && yaLista(it);
  const D = V.firstElementChild, img = con && el('img', { src: yaLista(it), alt: '' });
  if (con) { D.style.background = fondoDe(it); V.replaceChildren(D, img); V.style.visibility = 'visible'; Object.assign(img.style, { left: fr.left + 'px', top: fr.top + 'px', width: fr.width + 'px' }); D.animate([{ clipPath: inset(r, 26) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 520, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' }); }
  S.E.listo(it.id); S.lista = vis; ver('carta'); $('#volver').textContent = S.t.local; $('#editar').hidden = S.cliente; dibCats(); S.E.lista(vis, vis.indexOf(it)); colorAhora = ''; mostrar(it);
  if (con) {
    await new Promise(q => requestAnimationFrame(() => requestAnimationFrame(q))); const h = $('#carta .hueco').getBoundingClientRect(), L = Math.min(h.width, h.height) * 1.04, x = h.left + h.width / 2 - L / 2, y = h.top + h.height / 2 - L / 2, k = L / fr.width;
    await img.animate([{ transform: 'none' }, { transform: `translate(${(x - fr.left) * .55}px,${(y - fr.top) * .55 - 70}px) scale(${1 + (k - 1) * .75}) rotate(-9deg)`, offset: .55, easing: 'cubic-bezier(.3,0,.4,1)' }, { transform: `translate(${x - fr.left}px,${y - fr.top}px) scale(${k})` }], { duration: 640, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).finished;
    S.E.saltar(.55); await V.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 170 }).finished; V.style.visibility = 'hidden'; V.replaceChildren(D); D.getAnimations().forEach(a => a.cancel());
  }
  volando = false;
}
async function cerrarVuelo() {
  if (volando) return; const it = S.lista[S.E.actual] || sel(); volando = true; S.cat = S.lista.length === S.t.items.length ? 'todo' : S.cat; ver('rejilla'); S.E.listo(null);
  const p = $('#r-lista').querySelector(`[data-id="${it.id}"]`), V = $('#vuelo'), D = V.firstElementChild;
  if (p) { p.scrollIntoView({ block: 'center' }); if (!calma.matches) { document.querySelectorAll('.pieza').forEach(x => x.style.animation = 'none'); D.style.background = fondoDe(it); V.replaceChildren(D); V.style.visibility = 'visible'; await D.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: inset(p.getBoundingClientRect(), 26) }], { duration: 430, easing: 'cubic-bezier(.4,0,.1,1)', fill: 'forwards' }).finished; await V.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130 }).finished; V.style.visibility = 'hidden'; D.getAnimations().forEach(a => a.cancel()); } p.focus({ preventScroll: true }); }
  volando = false;
}

// ---------- controles ----------
Object.assign(S.fn, { ver, pintar, filtrar, mostrar, abrirCarta, abrirRejilla, abrirTienda, usar, sel, letra, contar, taza: c => S.E.pintarPortada(taza = c) });
document.querySelectorAll('[data-cerrar]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && !d.classList.contains('fija')) d.close(); }));
$('#entrar').onclick = () => entrar(() => S.t ? abrirRejilla() : S.fn.ir('todos'));
$('#segundo').onclick = () => !S.t ? entrar(() => abrirTienda(S.tiendas.find(t => t.demo) || S.tiendas[0], 'carta')) : S.cliente ? infoCafe() : S.fn.ir('inicio');
$('#volver').onclick = cerrarVuelo; $('#editar').onclick = () => S.fn.ir('editar', { id: sel().id }); $('#verlista').onclick = cerrarVuelo; $('#r-volver').onclick = () => ver('portada'); $('#r-mesa').onclick = () => ver('mesa'); $('#r-editar').onclick = () => S.fn.ir('menu');
$('#r-busca').oninput = () => llenar(false);
$('#vermesa').onclick = () => ver('mesa'); $('#mesavolver').onclick = () => abrirRejilla();
$('#antes').onclick = () => mover(-1); $('#despues').onclick = () => mover(1);
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); if (e.key === 'Escape') { if (S.E.abierto) cerrarPlato(); else if (!$('#ficha').hidden) cerrarFicha(); else if (S.vista === 'carta') cerrarVuelo(); } });
addEventListener('resize', () => S.vista === 'carta' ? ajustarTitulo() : S.vista === 'portada' && ajustarNombre());
let rueda = 0; addEventListener('wheel', e => { if (S.vista !== 'carta' || document.querySelector('dialog[open]') || e.target.closest?.('#ficha')) return; const t = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) > 12 && t - rueda > 420) { rueda = t; mover(Math.sign(d)); } }, { passive: true });

{ // un solo gesto: revolver en la portada, deslizar en la carta, girar en el despiece
  let g = null; const z = $('#lienzo'); z.style.pointerEvents = 'auto';
  const rev = e => { const u = S.E.tocar(e.clientX, e.clientY); if (u && g.u) { const dt = Math.max(.008, (e.timeStamp - g.t) / 1000), k = .55; S.E.flu.revolver(u.x, u.y, Math.max(-3, Math.min(3, (u.x - g.u.x) / dt * k)), Math.max(-3, Math.min(3, (u.y - g.u.y) / dt * k))); $('#pista').style.opacity = 0; } g.u = u; g.t = e.timeStamp; };
  z.addEventListener('pointerdown', e => { if (g || !S.E) return; g = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0 }; z.setPointerCapture(e.pointerId); if (S.vista === 'portada') rev(e); });
  z.addEventListener('pointermove', e => { if (!S.E) return; if (S.vista === 'portada' && !g && e.pointerType === 'mouse') { g = z._h ||= { t: 0 }; rev(e); g = null; return; } if (!g || g.id !== e.pointerId) return; if (S.vista === 'portada') return rev(e); const dx = e.clientX - g.x, dt = Math.max(1, e.timeStamp - g.t) / 1000; g.v = g.v * .6 + dx / innerWidth / dt * .4; g.x = e.clientX; g.t = e.timeStamp; S.E.arrastrar(dx, innerWidth > 1000 ? innerWidth * .6 : innerWidth); });
  const fin = e => { if (!g || g.id !== e.pointerId) return; const v = e.timeStamp - g.t > 90 ? 0 : g.v; g = null; S.E.soltar(v); }; z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin);
}

// ---------- arranque: ?cafe=nombre o #m=… abren la carta de un cliente; sin nada, el panel de administración ----------
async function ruta() {
  const q = new URLSearchParams(location.search).get('cafe'), h = location.hash.startsWith('#m=');
  if (h) { const m = await desempacar(location.hash); if (m) { S.cliente = true; return m; } avisar('Ese enlace está incompleto. Pídelo de nuevo.'); }
  if (q) { const m = await leerPublicada(q); if (m) { S.cliente = true; return m; } avisar(m === null ? 'Este café todavía no está publicado.' : 'No se pudo cargar este café. Revisa tu conexión.'); }
  return null;
}
try {
  const t = await ruta(); if (!S.cliente) S.tiendas = await cargarTiendas();
  S.E = crearEscena($('#lienzo')); S.E.alCambiar = () => S.vista === 'carta' && mostrar(S.lista[S.E.actual] || sel()); S.E.alCuadro = rotular;
  S.t = t; pintar(t?.fondo || '#ff9eb5', null); if (!S.cliente && location.hash.startsWith('#admin')) S.fn.deRuta(); else ver('portada'); S.E.empezar(); $('#pista').textContent = matchMedia('(pointer:fine)').matches ? 'Revuelve el café con el cursor' : 'Revuelve el café con el dedo';
  document.body.classList.toggle('cliente', S.cliente);
  addEventListener('hashchange', () => location.hash.startsWith('#m=') && location.reload());
  if (!calma.matches) setTimeout(() => { let a = 0; const id = setInterval(() => { a += .22; if (a > 5 || S.vista !== 'portada') return clearInterval(id); S.E.flu.revolver(.5 + .2 * Math.cos(a), .5 + .2 * Math.sin(a), -Math.sin(a) * .5, Math.cos(a) * .5); }, 30); }, 1400);
} catch (e) { console.error(e); $('#pista').textContent = 'Este navegador no pudo abrir la escena 3D. Prueba con una versión reciente de Chrome.'; }
document.fonts?.ready.then(() => S.vista === 'carta' ? ajustarTitulo() : S.vista === 'portada' && ajustarNombre());
