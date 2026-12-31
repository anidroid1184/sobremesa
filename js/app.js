import { EJEMPLO, CATS, CAPAS, VASOS, TOQUES, PLATOS, FONDOS, LOZAS, SALSAS, alergenos, precio, limpiar, copia, cargar, guardar, empacar, desempacar } from './datos.js';
import { crearEscena, animar, calma } from './escena.js';

const $ = s => document.querySelector(s);
const el = (tag, at = {}, ...hijos) => {
  const e = document.createElement(tag);
  for (const k in at) k.startsWith('on') ? e.addEventListener(k.slice(2), at[k]) : k === 'style' ? Object.entries(at[k]).forEach(([a, b]) => e.style.setProperty(a, b)) : k in e && k !== 'list' ? e[k] = at[k] : e.setAttribute(k, at[k]);
  e.append(...hijos.flat().filter(x => x != null)); return e;
};
const oscuro = c => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), L = .2126 * r + .7152 * g + .0722 * b; return 1.05 / (L + .05) > (L + .05) / .062 ; };

let menu = cargar() || copia(EJEMPLO), ajeno = false, cat = 'todo', lista = [], vista = 'portada', mesa = {}, E;
const sel = () => lista[E.i] || lista[0];

// ---------- fondo: cada plato trae su color y entra como una mancha ----------
let capa = 0, colorAhora = '';
function pintar(c, desde) {
  if (c === colorAhora) return; colorAhora = c;
  const [a, b] = $('#fondo').children, n = capa++ % 2 ? a : b, v = n === a ? b : a;
  n.style.background = c; n.style.zIndex = 1; v.style.zIndex = 0; n.getAnimations().forEach(x => x.cancel());
  if (!calma.matches && desde !== null) { const h = $(`#${vista} .hueco`)?.getBoundingClientRect(), x = h ? h.left + h.width / 2 : innerWidth / 2, y = h ? h.top + h.height / 2 : innerHeight / 2; n.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: 750, easing: 'cubic-bezier(.3,.1,.2,1)' }); }
  const o = oscuro(c); document.body.style.setProperty('--t', o ? '#fff' : '#2b1210'); document.body.style.setProperty('--inv', o ? '#2b1210' : '#fff'); document.body.style.background = c;
}

function avisar(t, accion, fn) {
  const a = $('#aviso'); a.replaceChildren(el('span', {}, t), accion ? el('button', { onclick: () => { fn(); a.classList.remove('ver'); } }, accion) : el('span')); a.classList.add('ver'); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove('ver'), accion ? 7000 : 2600);
}

// ---------- vistas ----------
function ver(v) {
  vista = v; document.body.dataset.vista = v; cerrarPlato();
  for (const s of ['portada', 'carta', 'mesa', 'editor']) $('#' + s).hidden = s !== v;
  if (v === 'portada') { pintar(menu.fondo); $('#local').textContent = menu.local; $('#lema').textContent = menu.lema; requestAnimationFrame(ajustarNombre); }
  if (v === 'mesa') { pintar(menu.fondo); pintarMesa(true); }
  E.modo(v, $(`#${v} .hueco`));
}
async function entrar(destino) {
  if (entrar.ya) return; entrar.ya = true; $('#portada').style.opacity = 0; $('#portada').style.transition = 'opacity .3s';
  const ola = $('#ola'), dur = calma.matches ? 0 : 1;
  const z = E.zambullir(); // la cámara cae dentro del café
  if (dur) { await new Promise(r => setTimeout(r, 1000)); ola.style.visibility = 'visible'; await ola.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }).finished; }
  await z; destino(); E.emerger(); $('#portada').style.opacity = ''; 
  if (dur) await ola.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: 950, easing: 'cubic-bezier(.6,0,.3,1)' }).finished;
  ola.style.visibility = 'hidden'; entrar.ya = false;
}

// ---------- carta ----------
function filtrar(id) {
  if (cat !== 'todo' && !menu.items.some(i => i.cat === cat)) cat = 'todo';
  lista = menu.items.filter(i => cat === 'todo' || i.cat === cat);
  E.lista(lista, Math.max(0, lista.findIndex(i => i.id === id)));
  $('#cats').replaceChildren(...Object.entries(CATS).filter(([k]) => k === 'todo' || menu.items.some(i => i.cat === k)).map(([k, n]) => el('button', { 'aria-pressed': k === cat, onclick: () => { cerrarPlato(); cat = k; filtrar(); } }, n)));
}
function abrirCarta(id) { $('.marca').textContent = menu.local; filtrar(id); ver('carta'); mostrar(sel()); }
function mostrar(it) {
  if (!it) return; const t = $('#titulo'); let n = 0;
  t.replaceChildren(...it.n.split(' ').flatMap(p => [el('span', {}, [...p].map(l => el('b', { style: { 'animation-delay': n++ * 16 + 'ms' } }, l))), ' '])); t.setAttribute('aria-label', it.n);
  $('#desc').textContent = it.d; const al = alergenos(it); $('#ale').textContent = al.length ? 'Contiene ' + al.join(', ') : ''; $('#precio').textContent = precio(menu, it.p);
  const i = lista.indexOf(it); $('#antes').disabled = i <= 0; $('#despues').disabled = i >= lista.length - 1;
  pintar(it.c); ajustarTitulo();
}
function ajustarTitulo() {
  const t = $('#titulo'), W = innerWidth, H = innerHeight; let f = Math.min(W * .21, H * .17, 190); t.style.fontSize = f + 'px';
  for (let k = 0; k < 14 && (t.scrollWidth > W || t.offsetHeight > H * (W < 760 ? .185 : .2)); k++) t.style.fontSize = (f *= .92) + 'px';
  const top = $('#carta header').getBoundingClientRect().bottom || 120; t.style.top = top + 8 + 'px';
  $('.aire').style.height = Math.max(20, t.offsetHeight - f * .22) + 'px'; // el plato tapa apenas el pie de las letras
}
function ajustarNombre() { const h = $('#local'); h.style.fontSize = ''; let f = parseFloat(getComputedStyle(h).fontSize); for (let k = 0; k < 24 && (h.scrollWidth > h.clientWidth + 1 || h.offsetHeight > innerHeight * .3); k++) h.style.fontSize = (f *= .93) + 'px'; }
const mover = d => { if (vista === 'carta') { cerrarPlato(); E.ir(E.i + d); } };
function cerrarPlato() { if (!E?.abierto) return; E.abrir(false); document.body.classList.remove('abierto'); $('#abrir').textContent = 'Ver por dentro'; $('#abrir').ariaPressed = 'false'; }
$('#abrir').onclick = () => { if (E.abierto) return cerrarPlato(); E.abrir(true); document.body.classList.add('abierto'); $('#abrir').textContent = 'Volver a armar'; $('#abrir').ariaPressed = 'true'; };

// Rótulos del despiece: texto en HTML, unido con una línea a cada pieza 3D
let nMarcas = 0;
function rotular() {
  const a = vista === 'carta' ? Math.max(0, E.apertura - .35) / .65 : 0, M = $('#marcas'), S = $('#hilos');
  if (a <= 0) { if (nMarcas) { M.replaceChildren(); S.replaceChildren(); nMarcas = 0; } return; }
  const L = E.etiquetas(), W = innerWidth, g = Math.max(12, W * .5 - 350);
  const k = L.map(x => x.n).join('|'); if (nMarcas !== k) { nMarcas = k; M.replaceChildren(...L.map(x => el('p', {}, el('b', {}, x.n), x.d))); S.replaceChildren(...L.map(() => { const G = document.createElementNS('http://www.w3.org/2000/svg', 'g'); G.innerHTML = '<path/><circle r="4"/>'; return G; })); }
  const lados = [[], []]; L.forEach((x, i) => { x.i = i; x.s = x.lado ? (x.lado > 0 ? 0 : 1) : i % 2; lados[x.s].push(x); });
  lados.forEach(l => { l.sort((p, q) => p.y - q.y); l.forEach((x, i) => { x.ty = i ? Math.max(x.y, l[i - 1].ty + 58) : Math.max(x.y, 92); }); const pas = (l.at(-1)?.ty ?? 0) - (innerHeight - 128); if (pas > 0) for (let i = l.length - 1, tope = innerHeight - 128; i >= 0; i--) { l[i].ty = Math.min(l[i].ty, tope); tope = l[i].ty - 58; } });
  L.forEach(x => {
    const p = M.children[x.i], G = S.children[x.i], w = p.offsetWidth, iz = x.s === 0, px = iz ? g : W - g - w, bx = x.x + (iz ? -1 : 1) * x.r * .8, ex = iz ? px + w + 8 : px - 8;
    p.className = iz ? 'iz' : ''; p.style.transform = `translate(${px}px,${x.ty - 20}px)`; p.style.opacity = G.style.opacity = a;
    G.children[0].setAttribute('d', `M${ex} ${x.ty}L${iz ? Math.max(ex, bx - 14) : Math.min(ex, bx + 14)} ${x.ty}L${bx} ${x.y}`); G.children[1].setAttribute('cx', bx); G.children[1].setAttribute('cy', x.y);
  });
}

// ---------- mi mesa ----------
const enMesa = () => menu.items.filter(i => mesa[i.id]);
function contar() { const n = Object.values(mesa).reduce((a, b) => a + b, 0), c = $('#cuenta'); c.textContent = n; c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); }
$('#poner').onclick = () => { const it = sel(); mesa[it.id] = (mesa[it.id] || 0) + 1; E.saltar(); contar(); };
function pintarMesa(escena) {
  const its = enMesa();
  $('#pedido').replaceChildren(...its.map(i => el('li', {}, el('span', {}, i.n), el('span', { className: 'cant' }, el('button', { 'aria-label': 'Quitar ' + i.n, onclick: () => cambiar(i.id, -1) }, '−'), mesa[i.id], el('button', { 'aria-label': 'Sumar ' + i.n, onclick: () => cambiar(i.id, 1) }, '+')), el('span', {}, precio(menu, i.p * mesa[i.id])))));
  $('#vacia').hidden = its.length > 0; $('.total').hidden = $('.nota').hidden = !its.length; $('#total').textContent = precio(menu, its.reduce((s, i) => s + i.p * mesa[i.id], 0));
  if (escena) E.ponerMesa(its.slice(0, 11));
}
function cambiar(id, d) { mesa[id] = Math.max(0, (mesa[id] || 0) + d); const fuera = !mesa[id]; if (fuera) delete mesa[id]; contar(); pintarMesa(fuera); }

// ---------- lista ----------
function listar() {
  $('#listado').replaceChildren(...Object.entries(CATS).slice(1).flatMap(([k, n]) => { const g = menu.items.filter(i => i.cat === k); return g.length ? [el('h3', {}, n), ...g.map(i => el('button', { onclick: () => { $('#dlista').close(); cerrarPlato(); cat = 'todo'; filtrar(i.id); mostrar(i); } }, el('i', { style: { '--c': i.c } }), el('b', {}, i.n), el('span', {}, precio(menu, i.p)), el('small', {}, i.d)))] : []; }));
  $('#dlista').showModal();
}

// ---------- editor ----------
const salvar = () => { if (!guardar(menu) && !salvar.d) { salvar.d = 1; avisar('Este navegador no deja guardar. Usa Compartir para conservar tu menú.'); } };
let pend; const rehacer = () => { clearTimeout(pend); pend = setTimeout(() => { salvar(); }, 250); };
const campo = (n, c) => el('label', { className: 'campo' }, el('span', {}, n), c);
const grupo = (n, ...c) => el('fieldset', {}, el('legend', {}, n), ...c);
const opciones = (o, es, al) => el('div', { className: 'ops' }, Object.entries(o).map(([k, v]) => el('button', { type: 'button', 'aria-pressed': es(k), onclick: () => al(k) }, v.n)));
const tonos = (cs, v, al, n) => el('div', { className: 'ops tonos' }, cs.map(c => el('button', { type: 'button', 'aria-label': `${n} ${c}`, 'aria-pressed': c === v, style: { '--c': c }, onclick: () => al(c) })));
function abrirEditor(id) {
  if (ajeno) { ajeno = false; menu = cargar() || copia(EJEMPLO); mesa = {}; contar(); try { history.replaceState(null, '', location.pathname); } catch { /* marco aislado */ } }
  cat = 'todo'; filtrar(id); ver('editor'); pestana('items');
}
function pestana(k) { for (const p of ['items', 'local']) { $('#p-' + p).hidden = p !== k; $('#t-' + p).ariaSelected = String(p === k); } k === 'items' ? dibItems() : dibLocal(); }
$('#t-items').onclick = () => pestana('items'); $('#t-local').onclick = () => pestana('local');

function dibItems(foco) {
  const it = sel(), P = $('.panel'), sc = P.scrollTop, tx = $('.tira')?.scrollLeft ?? 0, act = document.activeElement?.closest('.panel') ? document.activeElement.ariaLabel || document.activeElement.textContent : '';
  const toca = () => { rehacer(); dibItems(); };
  pintar(it.c);
  const elegir = id => { filtrar(id); dibItems(true); };
  const nuevo = plato => { const b = plato ? { tipo: 'plato', n: 'Plato nuevo', base: 'croissant', p: 0, c: FONDOS[(menu.items.length * 3) % 13], tops: [], d: '' } : { tipo: 'bebida', n: 'Bebida nueva', v: 'taza', cat: 'caliente', p: 0, c: FONDOS[(menu.items.length * 3) % 13], capas: [['espresso', 3], ['leche', 5]], tops: [], d: '' }; b.id = 'n' + Date.now().toString(36); menu.items.push(b); menu = limpiar(menu); salvar(); elegir(b.id); };
  const mueve = d => { const a = menu.items, i = a.indexOf(it), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; salvar(); elegir(it.id); };
  const lleno = menu.items.length >= 60, idx = menu.items.indexOf(it);
  $('#p-items').replaceChildren(
    el('div', { className: 'tira' }, menu.items.map(i => el('button', { 'aria-pressed': i === it, style: { '--c': i.c, '--k': oscuro(i.c) ? '#fff' : '#2b1210' }, onclick: () => elegir(i.id) }, i.n || 'Sin nombre')), lleno ? null : el('button', { className: 'mas', onclick: () => nuevo(false) }, 'Nueva bebida'), lleno ? null : el('button', { className: 'mas', onclick: () => nuevo(true) }, 'Nuevo plato')),
    el('div', { className: 'dos' }, campo('Nombre', el('input', { id: 'e-nombre', type: 'text', maxLength: 40, value: it.n, oninput: e => { it.n = e.target.value; const b = $('.tira [aria-pressed=true]'); b.textContent = it.n || 'Sin nombre'; rehacer(); } })), campo('Precio', el('input', { id: 'e-precio', type: 'number', min: 0, step: 'any', inputMode: 'decimal', value: it.p, oninput: e => { it.p = Math.max(0, +e.target.value || 0); rehacer(); } }))),
    campo('Descripción', el('textarea', { id: 'e-desc', rows: 2, maxLength: 160, value: it.d, oninput: e => { it.d = e.target.value; rehacer(); } })),
    ...(it.tipo === 'bebida' ? [
      grupo('Se sirve', opciones({ caliente: { n: 'Caliente' }, frio: { n: 'Frío' } }, k => it.cat === k, k => { it.cat = k; E.olvidar(it.id); toca(); })),
      grupo('Recipiente', opciones(VASOS, k => it.v === k, k => { it.v = k; toca(); })),
      grupo('Capas, de abajo hacia arriba', ...it.capas.map((c, i) => el('div', { className: 'capa', style: { '--c': CAPAS[c[0]].c } },
        el('select', { id: 'capa' + i, 'aria-label': 'Ingrediente ' + (i + 1), onchange: e => { c[0] = e.target.value; toca(); } }, Object.entries(CAPAS).map(([k, v]) => el('option', { value: k, selected: k === c[0] }, v.n))),
        el('input', { id: 'cant' + i, type: 'range', min: 1, max: 10, step: .5, value: c[1], 'aria-label': 'Cantidad de ' + CAPAS[c[0]].n, oninput: e => { c[1] = +e.target.value; rehacer(); } }),
        it.capas.length > 1 ? el('button', { 'aria-label': 'Quitar ' + CAPAS[c[0]].n, onclick: () => { it.capas.splice(i, 1); toca(); } }, '×') : null)),
        it.capas.length < 6 ? el('button', { className: 'b chico', onclick: () => { it.capas.push([it.cat === 'frio' ? 'lechefria' : 'espuma', 2]); toca(); } }, 'Agregar capa') : '')
    ] : [grupo('Plato', opciones(PLATOS, k => it.base === k, k => { it.base = k; toca(); })), PLATOS[it.base].salsa ? grupo(PLATOS[it.base].salsa, tonos(SALSAS, it.salsa, c => { it.salsa = c; toca(); }, 'Color')) : null].filter(Boolean)),
    grupo('Toques finales', opciones(Object.fromEntries(Object.entries(TOQUES).filter(([, v]) => !v.d || v.d === it.tipo)), k => it.tops.includes(k), k => { it.tops = it.tops.includes(k) ? it.tops.filter(x => x !== k) : [...it.tops, k]; toca(); })),
    grupo('Color de fondo', tonos(FONDOS, it.c, c => { it.c = c; toca(); }, 'Fondo')),
    it.tipo === 'bebida' && /vaso|copa/.test(it.v) ? '' : grupo('Color de la loza', tonos(LOZAS, it.loza, c => { it.loza = c; toca(); }, 'Loza')),
    el('div', { className: 'fila' }, el('button', { className: 'b chico', disabled: idx === 0, onclick: () => mueve(-1) }, 'Mover antes'), el('button', { className: 'b chico', disabled: idx === menu.items.length - 1, onclick: () => mueve(1) }, 'Mover después'),
      lleno ? null : el('button', { className: 'b chico', onclick: () => { const n = copia(it); n.id = 'n' + Date.now().toString(36); n.n = (it.n + ' 2').slice(0, 40); menu.items.splice(idx + 1, 0, n); salvar(); elegir(n.id); } }, 'Duplicar'),
      menu.items.length > 1 ? el('button', { className: 'b chico', onclick: () => { menu.items.splice(idx, 1); salvar(); elegir(menu.items[Math.min(idx, menu.items.length - 1)].id); avisar('Eliminado', 'Deshacer', () => { menu.items.splice(idx, 0, it); salvar(); if (vista === 'editor') elegir(it.id); else abrirCarta(it.id); }); } }, 'Eliminar') : null));
  if (foco) { P.scrollTop = 0; $('.tira [aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); }
  else { P.scrollTop = sc; $('.tira').scrollLeft = tx; if (act) [...P.querySelectorAll('button,select')].find(b => (b.ariaLabel || b.textContent) === act)?.focus({ preventScroll: true }); }
}
function dibLocal() {
  pintar(menu.fondo); const sc = $('.panel').scrollTop, tx = (k, n, max) => campo(n, el('input', { id: 'l-' + k, type: 'text', maxLength: max, value: menu[k], oninput: e => { menu[k] = e.target.value; rehacer(); } }));
  $('#p-local').replaceChildren(el('div', { className: 'dos' }, tx('local', 'Nombre del café', 28), tx('moneda', 'Moneda', 4)), tx('lema', 'Frase de la portada', 60),
    grupo('Color de la portada', tonos(FONDOS, menu.fondo, c => { menu.fondo = c; rehacer(); dibLocal(); }, 'Portada')), grupo('Taza de la portada', tonos(LOZAS, menu.loza, c => { menu.loza = c; E.pintarPortada(c); rehacer(); dibLocal(); }, 'Taza')),
    el('div', { className: 'fila' }, el('button', { className: 'b chico lleno', onclick: compartir }, 'Compartir menú'), el('button', { className: 'b chico', onclick: () => { E.pintarPortada(menu.loza); ver('portada'); } }, 'Ver mi portada'),
      el('button', { className: 'b chico', onclick: () => { const v = menu; poner(copia(EJEMPLO)); salvar(); pestana('local'); avisar('Volviste al menú de ejemplo', 'Deshacer', () => { poner(v); salvar(); if (vista === 'editor') pestana('local'); else ver('portada'); }); } }, 'Volver al ejemplo')));
  $('.panel').scrollTop = sc;
}
function poner(m) { menu = m; cat = 'todo'; mesa = {}; contar(); menu.items.forEach(i => E.olvidar(i.id)); filtrar(); E.pintarPortada(menu.loza); }
$('#listo').onclick = () => { clearTimeout(pend); menu.local ||= 'Mi café'; menu.items.forEach(i => i.n = i.n.trim() || 'Sin nombre'); salvar(); abrirCarta(sel().id); };

// ---------- compartir: el menú entero viaja dentro del enlace, sin servidor ----------
const suelto = window.top === window;
async function compartir() {
  const c = await empacar(menu); $('#codigo').value = suelto ? location.origin + location.pathname + '#m=' + c : c; $('#pegar').value = ''; $('#pegarerr').textContent = '';
  $('#compnota').textContent = suelto ? 'El enlace lleva tu menú completo. Quien lo abra ve tu carta en 3D. Si cambias algo, comparte uno nuevo.' : 'Este código lleva tu menú completo. Quien lo pegue en Sobremesa ve tu carta en 3D.'; $('#dcomp').showModal();
}
$('#copiar').onclick = async () => { const t = $('#codigo'); try { await navigator.clipboard.writeText(t.value); $('#copiar').textContent = 'Copiado'; } catch { t.focus(); t.select(); $('#copiar').textContent = 'Selecciónalo y cópialo'; } setTimeout(() => $('#copiar').textContent = 'Copiar', 2500); };
$('#cargar').onclick = async () => { const m = await desempacar($('#pegar').value); if (!m) { $('#pegarerr').textContent = 'Ese texto no es un menú de Sobremesa. Cópialo completo y prueba otra vez.'; return; } $('#dcomp').close(); ajeno = true; poner(m); ver('portada'); };

// ---------- controles ----------
document.querySelectorAll('[data-cerrar]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('#entrar').onclick = () => entrar(() => abrirCarta()); $('#crear').onclick = () => entrar(() => abrirEditor());
$('#volver').onclick = () => ver('portada'); $('#editar').onclick = () => abrirEditor(ajeno ? undefined : sel().id); $('#verlista').onclick = listar;
$('#vermesa').onclick = () => ver('mesa'); $('#mesavolver').onclick = () => abrirCarta(sel()?.id);
$('#antes').onclick = () => mover(-1); $('#despues').onclick = () => mover(1);
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); if (e.key === 'Escape') cerrarPlato(); });
addEventListener('resize', () => vista === 'carta' ? ajustarTitulo() : vista === 'portada' && ajustarNombre());
let rueda = 0; addEventListener('wheel', e => { if (vista !== 'carta' || document.querySelector('dialog[open]')) return; const t = performance.now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) > 12 && t - rueda > 420) { rueda = t; mover(Math.sign(d)); } }, { passive: true });

{ // un solo gesto: revolver en la portada, deslizar en la carta, girar en el despiece
  let g = null; const z = $('#lienzo'); z.style.pointerEvents = 'auto';
  const rev = e => { const u = E.tocar(e.clientX, e.clientY); if (u && g.u) { const dt = Math.max(.008, (e.timeStamp - g.t) / 1000), k = .55; E.flu.revolver(u.x, u.y, Math.max(-3, Math.min(3, (u.x - g.u.x) / dt * k)), Math.max(-3, Math.min(3, (u.y - g.u.y) / dt * k))); $('#pista').style.opacity = 0; } g.u = u; g.t = e.timeStamp; };
  z.addEventListener('pointerdown', e => { if (g) return; g = { id: e.pointerId, x: e.clientX, t: e.timeStamp, v: 0 }; z.setPointerCapture(e.pointerId); if (vista === 'portada') rev(e); });
  z.addEventListener('pointermove', e => { if (vista === 'portada' && !g && e.pointerType === 'mouse') { g = z._h ||= { t: 0 }; rev(e); g = null; return; } if (!g || g.id !== e.pointerId) return; if (vista === 'portada') return rev(e); const dx = e.clientX - g.x, dt = Math.max(1, e.timeStamp - g.t) / 1000; g.v = g.v * .6 + dx / innerWidth / dt * .4; g.x = e.clientX; g.t = e.timeStamp; const a = innerWidth > 1000 ? innerWidth * .6 : innerWidth; E.arrastrar(dx, a); });
  const fin = e => { if (!g || g.id !== e.pointerId) return; const v = e.timeStamp - g.t > 90 ? 0 : g.v; g = null; E.soltar(v); }; z.addEventListener('pointerup', fin); z.addEventListener('pointercancel', fin);
}

// ---------- arranque ----------
try {
  if (location.hash.startsWith('#m=')) { const m = await desempacar(location.hash); if (m) { menu = m; ajeno = true; } }
  addEventListener('hashchange', async () => { if (location.hash.startsWith('#m=')) { const m = await desempacar(location.hash); if (m) { ajeno = true; poner(m); ver('portada'); } } });
  E = crearEscena($('#lienzo')); E.pintarPortada(menu.loza); E.alCambiar = () => vista === 'carta' && mostrar(sel2()); E.alCuadro = rotular;
  pintar(menu.fondo, null); ver('portada'); E.empezar(); $('#pista').textContent = matchMedia('(pointer:fine)').matches ? 'Revuelve el café con el cursor' : 'Revuelve el café con el dedo';
  if (!calma.matches) setTimeout(() => { let a = 0; const id = setInterval(() => { a += .22; if (a > 5 || vista !== 'portada') return clearInterval(id); E.flu.revolver(.5 + .2 * Math.cos(a), .5 + .2 * Math.sin(a), -Math.sin(a) * .5, Math.cos(a) * .5); }, 30); }, 1400);
} catch (e) { console.error(e); $('#pista').textContent = 'Este navegador no pudo abrir la escena 3D. Prueba con una versión reciente de Chrome.'; }
function sel2() { return lista[E.actual] ?? sel(); }
document.fonts?.ready.then(() => vista === 'carta' ? ajustarTitulo() : ajustarNombre());
