// El lado del administrador: tus cafés, el editor de cada carta, el catálogo y la publicación.
import { DETALLES, ETIQUETAS, MOTIVOS, CATS, CAPAS, VASOS, TOQUES, PLATOS, PANES, RELLENOS, FONDOS, LOZAS, SALSAS, LETRAS, TUESTES, FICHA, limpiar, limpiarItem, copia, nid, slug, libre, guardarTiendas, leerPublicada, empacar, desempacar } from './datos.js';
import { PLANTILLAS, TODAS, PAQUETES } from './plantillas.js';
import { foto, retrato } from './fotos.js';
import { $, el, oscuro, tintaDe, avisar, S, precio, fondoDe } from './comun.js';
import qrcode from '../lib/qrcode.js';

const F = S.fn;
// En GitHub Pages los enlaces apuntan al mismo sitio; en cualquier otra vista, al sitio público.
const PROPIO = /\.github\.io$|^localhost$/.test(location.hostname), BASE = PROPIO ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://anidroid1184.github.io/sobremesa/';
const REPO = (() => { const u = new URL(BASE), m = u.hostname.match(/^(.+)\.github\.io$/); return m ? `https://github.com/${m[1]}/${u.pathname.split('/')[1] || m[0]}` : 'https://github.com/anidroid1184/sobremesa'; })();
const salvar = () => { if (!guardarTiendas(S.tiendas) && !salvar.d) { salvar.d = 1; avisar('Este navegador no deja guardar. Descarga una copia antes de cerrar.'); } };
let pend; const rehacer = () => { clearTimeout(pend); pend = setTimeout(salvar, 250); };
const bajar = (nombre, blob) => { const a = el('a', { href: URL.createObjectURL(blob), download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const json = o => new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' });
const publico = t => { const { demo, uid, ...r } = copia(limpiar(t)); return r; };
const igual = (a, b) => a && b && JSON.stringify(publico(a)) === JSON.stringify(publico(b));
async function estado(t) { const p = await leerPublicada(t.slug); return p === undefined ? ['duda', 'Sin conexión para revisar'] : !p ? ['no', 'Sin publicar'] : igual(p, t) ? ['si', 'Publicado'] : ['cambios', 'Con cambios sin publicar']; }

// ---------- mis cafés ----------
F.dibTiendas = () => {
  const n = S.tiendas.length; $('#p-nota').textContent = n ? `${n} ${n === 1 ? 'café' : 'cafés'}. Cada uno con su carta, sus colores y su enlace.` : 'Crea el primero y arma su carta en unos minutos.';
  F.dibResumen();
  $('#tiendas').replaceChildren(...S.tiendas.map(t => {
    const L = LETRAS[t.letra], est = el('span', { className: 'estado' }, 'Revisando…'); estado(t).then(([k, x]) => { est.textContent = x; est.dataset.e = k; });
    const pl = t.items.filter(i => i.tipo === 'plato'), be = t.items.filter(i => i.tipo === 'bebida'), v = [pl[0] || be[2], be[0] || pl[2], pl[1] || be[1]].filter(Boolean);
    return el('article', {}, el('button', { className: 'afiche', style: { background: t.fondo, color: tintaDe(t.fondo) }, onclick: () => F.abrirTienda(t) }, el('strong', { style: { 'font-family': L.f, 'font-weight': L.w || 400 } }, t.local), el('span', { className: 'trio' }, v.map(i => foto(i)))),
      el('div', { className: 'pie' }, el('p', {}, `${t.items.length} ${t.items.length === 1 ? 'producto' : 'productos'}${t.demo ? ', ejemplo' : ''}`, est), el('p', { className: 'hoy' }, F.cajaCorta(t)), el('div', { className: 'fila' }, el('button', { className: 'b chico lleno', onclick: () => { F.abrirTienda(t, 'editor'); F.abrirEditor(); } }, 'Editar'), el('button', { className: 'b chico', onclick: () => F.abrirCaja(t) }, 'Caja'), el('button', { className: 'b chico', onclick: () => { F.abrirTienda(t, 'editor'); F.abrirEditor(null, 'comp'); } }, 'Compartir'),
        el('button', { className: 'texto-b', onclick: () => { const c = copia(t); delete c.demo; c.uid = nid(); c.local = (t.local + ' 2').slice(0, 28); c.slug = libre(c.local, S.tiendas); S.tiendas.splice(S.tiendas.indexOf(t) + 1, 0, c); salvar(); F.dibTiendas(); } }, 'Duplicar'),
        el('button', { className: 'texto-b', onclick: () => { const i = S.tiendas.indexOf(t); S.tiendas.splice(i, 1); salvar(); F.dibTiendas(); avisar(`Eliminaste ${t.local}`, 'Deshacer', () => { S.tiendas.splice(i, 0, t); salvar(); if (S.vista === 'panel') F.dibTiendas(); }); } }, 'Eliminar'))));
  }), el('button', { className: 'nuevo', onclick: nuevoCafe }, el('b', {}, '+'), 'Nuevo café'));
};
let paq = 'especialidad';
function nuevoCafe() {
  $('#n-nombre').value = ''; const dib = () => $('#n-paq').replaceChildren(...Object.entries(PAQUETES).map(([k, p]) => el('button', { type: 'button', 'aria-pressed': k === paq, onclick: () => { paq = k; dib(); } }, foto(TODAS.find(x => x.n === p.de[k === 'brunch' ? 0 : k === 'especialidad' ? 1 : 2] || x.n === p.de[0])), el('b', {}, p.n), el('span', {}, p.d)))); dib(); $('#dnuevo').showModal(); $('#n-nombre').focus();
}
$('#p-nuevo').onclick = nuevoCafe;
$('#n-forma').onsubmit = e => { e.preventDefault(); const n = $('#n-nombre').value.trim(); if (!n) return; const its = PAQUETES[paq].de.map(x => ({ ...copia(TODAS.find(t => t.n === x)), id: nid() })), c = ['#ff9eb5', '#7ad7e8', '#ffd84d', '#ff7d3b', '#b9a6ff', '#c9e265'];
  const t = limpiar({ uid: nid(), local: n, slug: libre(n, S.tiendas), lema: 'Pasa, siéntate y elige sin afán', fondo: c[S.tiendas.length % c.length], items: its }); S.tiendas.push(t); salvar(); $('#dnuevo').close(); F.abrirTienda(t, 'editor'); F.abrirEditor(); avisar(`${n} ya tiene carta. Ponle precios y hazla tuya.`); };
$('#p-copia').onclick = () => bajar('sobremesa-copia.json', json({ sobremesa: 2, tiendas: S.tiendas, caja: F.cajaDatos() }));
$('#p-abrir').onclick = () => { $('#a-err').textContent = ''; $('#a-pegar').value = ''; $('#dabrir').showModal(); }; $('#a-elegir').onclick = () => $('#p-archivo').click();
async function sumar(txt) {
  let ts = null, caja; try { const j = JSON.parse(txt); caja = j.caja; ts = (Array.isArray(j.tiendas) ? j.tiendas : [j]).map(limpiar).filter(Boolean); } catch { const m = await desempacar(txt); ts = m ? [m] : []; }
  if (!ts.length) { $('#a-err').textContent = 'Eso no es un menú de Sobremesa. Revisa que esté completo.'; return; }
  let n = 0; const T = S.tiendas; for (const t of ts) {
    const mio = T.findIndex(x => t.uid ? x.uid === t.uid : x.slug === t.slug && igual(x, t)); if (mio >= 0 && igual(T[mio], t)) continue;
    if (mio >= 0 && T[mio].demo) { T[mio] = t; n++; continue; } // un ejemplo sin estrenar cede su lugar a la versión de la copia
    const antes = t.uid; t.uid = mio >= 0 || !antes ? nid() : antes; if (caja?.[antes] && t.uid !== antes) { caja[t.uid] = caja[antes]; delete caja[antes]; }
    t.slug = libre(t.slug, T); T.push(t); n++;
  } if (caja) F.sumarCaja(caja); salvar(); $('#dabrir').close(); F.dibTiendas(); avisar(n ? `Se ${n === 1 ? 'agregó 1 café' : `agregaron ${n} cafés`}` : 'Ya tenías esos cafés, sin cambios');
}
$('#p-archivo').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) sumar(await f.text()); }; $('#a-cargar').onclick = () => sumar($('#a-pegar').value);

// ---------- editor ----------
const campo = (n, c, ayuda) => el('label', { className: 'campo' }, el('span', {}, n), c, ayuda ? el('small', {}, ayuda) : null);
const grupo = (n, ...c) => el('fieldset', {}, el('legend', {}, n), ...c);
const opciones = (o, es, al) => el('div', { className: 'ops' }, Object.entries(o).map(([k, v]) => el('button', { type: 'button', 'aria-pressed': es(k), onclick: () => al(k) }, v.n)));
const tonos = (cs, v, al, n) => el('div', { className: 'ops tonos' }, cs.map(c => el('button', { type: 'button', 'aria-label': `${n} ${c}`, 'aria-pressed': c === v, style: { '--c': c }, onclick: () => al(c) })), el('label', { className: 'otro', style: { '--c': v }, title: 'Otro color' }, el('input', { type: 'color', value: v, 'aria-label': `${n}: otro color`, onchange: e => al(e.target.value) })));
let pes = 'items', sub = 'receta';
F.abrirEditor = (id, p = 'items') => { S.cat = 'todo'; F.filtrar(id); S.det = id || null; S.E.listo(null); F.ver('editor'); pestana(p); };
function pestana(k) { pes = k; for (const p of ['items', 'local', 'comp']) { $('#p-' + p).hidden = p !== k; $('#t-' + p).ariaSelected = String(p === k); } $('.panel').scrollTop = 0; dibujar(); }
const dibujar = () => ({ items: () => S.det ? dibDetalle() : dibLista(), local: dibLocal, comp: dibComp })[pes]();
$('#t-items').onclick = () => { S.det = null; pestana('items'); }; $('#t-local').onclick = () => pestana('local'); $('#t-comp').onclick = () => pestana('comp');
$('#listo').onclick = () => { clearTimeout(pend); const t = S.t; t.local = t.local.trim() || 'Mi café'; t.items.forEach(i => i.n = i.n.trim() || 'Sin nombre'); salvar(); t.items.length ? F.abrirRejilla() : F.ver('panel'); };
const elegir = id => { F.filtrar(id); S.det = id; sub = 'receta'; $('.panel').scrollTop = 0; dibDetalle(); };

function dibLista() {
  const t = S.t, P = $('#p-items'); if (t.items.length) F.pintar((F.sel() || t.items[0]).c);
  P.replaceChildren(el('button', { className: 'b lleno ancho', onclick: abrirCatalogo }, 'Agregar productos'), t.items.length ? '' : el('p', {}, 'Esta carta está vacía. Elige del catálogo o crea algo desde cero.'),
    ...Object.entries(CATS).slice(1).map(([k, n]) => { const g = t.items.filter(i => i.cat === k); return g.length ? el('div', { className: 'lote' }, el('h3', {}, n), g.map(i => el('div', { className: 'prod' }, el('button', { onclick: () => elegir(i.id), 'aria-label': 'Editar ' + i.n }, el('i', { style: { background: fondoDe(i) } }, foto(i)), el('span', {}, el('b', {}, i.n || 'Sin nombre'), el('small', {}, i.d))), el('label', {}, el('span', {}, t.moneda), el('input', { type: 'number', min: 0, step: 'any', inputMode: 'decimal', 'aria-label': 'Precio de ' + i.n, value: i.p || '', placeholder: '0', oninput: e => { i.p = Math.max(0, +e.target.value || 0); rehacer(); } }))))) : null; }).filter(Boolean));
}
function dibDetalle() {
  const t = S.t, it = t.items.find(i => i.id === S.det); if (!it) { S.det = null; return dibLista(); }
  const P = $('.panel'), sc = P.scrollTop, ae = document.activeElement?.closest?.('.panel') ? document.activeElement : null, act = ae && (ae.id || ae.ariaLabel || ae.textContent);
  const toca = () => { rehacer(); dibDetalle(); }, idx = t.items.indexOf(it), beb = it.tipo === 'bebida'; F.pintar(it.c, undefined, it.m);
  const fi = (k, v) => { it.ficha ||= {}; if (v) it.ficha[k] = v; else delete it.ficha[k]; if (!Object.keys(it.ficha).length) delete it.ficha; rehacer(); };
  const mueve = d => { const a = t.items, j = idx + d; [a[idx], a[j]] = [a[j], a[idx]]; salvar(); F.filtrar(it.id); dibDetalle(); };
  const partes = {
    receta: () => [
      ...(beb ? [grupo('Se sirve', opciones({ caliente: { n: 'Caliente' }, frio: { n: 'Frío' } }, k => it.cat === k, k => { it.cat = k; S.E.olvidar(it.id); toca(); })), grupo('Recipiente', opciones(VASOS, k => it.v === k, k => { it.v = k; toca(); })),
        grupo('Capas, de abajo hacia arriba', ...it.capas.map((c, i) => el('div', { className: 'capa', style: { '--c': CAPAS[c[0]].c } },
          el('select', { id: 'capa' + i, 'aria-label': 'Ingrediente ' + (i + 1), onchange: e => { c[0] = e.target.value; toca(); } }, Object.entries(CAPAS).sort((a, b) => a[1].n.localeCompare(b[1].n, 'es')).map(([k, v]) => el('option', { value: k, selected: k === c[0] }, v.n))),
          el('input', { id: 'cant' + i, type: 'range', min: 1, max: 10, step: .5, value: c[1], 'aria-label': 'Cantidad de ' + CAPAS[c[0]].n, oninput: e => { c[1] = +e.target.value; rehacer(); } }),
          it.capas.length > 1 ? el('button', { 'aria-label': 'Quitar ' + CAPAS[c[0]].n, onclick: () => { it.capas.splice(i, 1); toca(); } }, '×') : null)), it.capas.length < 6 ? el('button', { className: 'b chico', onclick: () => { it.capas.push([it.cat === 'frio' ? 'lechefria' : 'espuma', 2]); toca(); } }, 'Agregar capa') : null)]
        : [grupo('Tipo', opciones(PLATOS, k => it.base === k, k => { it.base = k; it.cat = PLATOS[k].cat; if (k === 'sandwich') { it.pan ||= 'molde'; it.rell ||= ['lechuga', 'tomate', 'queso', 'jamon']; } toca(); })),
          ...(it.base === 'sandwich' ? [grupo('Pan', opciones(PANES, k => it.pan === k, k => { it.pan = k; toca(); })),
            grupo('Relleno, de abajo hacia arriba', it.rell.length ? el('ol', { className: 'rell' }, it.rell.map((k, i) => el('li', {}, el('span', {}, RELLENOS[k].n), el('button', { 'aria-label': `Subir ${RELLENOS[k].n} (${i + 1})`, disabled: i === it.rell.length - 1, onclick: () => { [it.rell[i], it.rell[i + 1]] = [it.rell[i + 1], it.rell[i]]; toca(); } }, '↑'), el('button', { 'aria-label': `Quitar ${RELLENOS[k].n} (${i + 1})`, onclick: () => { it.rell.splice(i, 1); toca(); } }, '×')))) : null, it.rell.length < 8 ? el('div', { className: 'ops suma' }, Object.entries(RELLENOS).map(([k, v]) => el('button', { type: 'button', onclick: () => { it.rell.push(k); toca(); } }, '+ ' + v.n))) : el('small', {}, 'Ocho rellenos es el máximo.'))] : []),
          PLATOS[it.base].salsa ? grupo(PLATOS[it.base].salsa, tonos(SALSAS, it.salsa, c => { it.salsa = c; toca(); }, 'Color')) : null]),
      grupo('Toques finales', opciones(Object.fromEntries(Object.entries(TOQUES).filter(([, v]) => !v.d || v.d === it.tipo)), k => it.tops.includes(k), k => { if (!it.tops.includes(k) && it.tops.length >= 8) return avisar('Ocho toques es el máximo'); it.tops = it.tops.includes(k) ? it.tops.filter(x => x !== k) : [...it.tops, k]; toca(); }))],
    texto: () => [campo('Frase corta', el('textarea', { id: 'e-desc', rows: 2, maxLength: 160, value: it.d, oninput: e => { it.d = e.target.value; rehacer(); } }), 'Es lo primero que se lee en la carta.'),
      campo('Descripción completa', el('textarea', { id: 'e-hist', rows: 5, maxLength: 700, value: it.hist || '', placeholder: 'De dónde viene, cómo lo preparan, con qué va bien…', oninput: e => { it.hist = e.target.value; if (!it.hist) delete it.hist; rehacer(); } }), 'Aparece al tocar "Descripción".'),
      grupo('Etiquetas', opciones(Object.fromEntries(Object.entries(ETIQUETAS).map(([k, n]) => [k, { n }])), k => !!it.et?.includes(k), k => { it.et = it.et?.includes(k) ? it.et.filter(x => x !== k) : [...(it.et || []), k]; if (!it.et.length) delete it.et; toca(); }), el('small', {}, 'Las recomendadas salen más grandes en la cuadrícula.')),
      ...(beb ? [campo('Notas de cata', el('input', { id: 'e-notas', type: 'text', maxLength: 90, value: it.ficha?.notas || '', placeholder: 'Panela, mandarina, cacao', oninput: e => fi('notas', e.target.value) }), 'Separadas por comas.'),
        el('div', { className: 'dos pareja' }, Object.entries(FICHA).map(([k, [n, ej]]) => campo(n, el('input', { id: 'e-' + k, type: 'text', maxLength: 60, value: it.ficha?.[k] || '', placeholder: ej, oninput: e => fi(k, e.target.value) })))),
        ...[['cuerpo', 'Cuerpo'], ['acidez', 'Acidez'], ['dulzor', 'Dulzor']].map(([k, n]) => grupo(n, opciones(Object.fromEntries([0, 1, 2, 3, 4, 5].map(v => [v, { n: v || 'No mostrar' }])), v => +v === (it.ficha?.[k] || 0), v => { fi(k, +v); dibDetalle(); }))),
        grupo('Tueste', opciones(Object.fromEntries(TUESTES.map((n, i) => [i, { n: n || 'No mostrar' }])), v => +v === (it.ficha?.tueste || 0), v => { fi('tueste', +v); dibDetalle(); }))] : [el('div', { className: 'dos pareja' }, Object.entries(DETALLES).map(([k, [n, ej]]) => campo(n, el('input', { id: 'e-' + k, type: 'text', maxLength: 60, value: it.ficha?.[k] || '', placeholder: ej, oninput: e => fi(k, e.target.value) })))), grupo('Categoría', opciones(Object.fromEntries(['desayuno', 'salado', 'dulce'].map(k => [k, { n: CATS[k] }])), k => it.cat === k, k => { it.cat = k; toca(); }))])],
    estilo: () => [grupo('Color de fondo', tonos(FONDOS, it.c, c => { it.c = c; toca(); }, 'Fondo')), grupo('Dibujo del fondo', el('div', { className: 'motivos' }, Object.entries(MOTIVOS).map(([k, n]) => el('button', { type: 'button', 'aria-pressed': k === (it.m || 'liso'), onclick: () => { if (k === 'liso') delete it.m; else it.m = k; toca(); } }, el('i', { style: { background: fondoDe({ c: it.c, m: k }) } }), n)))), beb && ['vaso', 'copa', 'rocas', 'botella', 'coctel', 'chemex'].includes(it.v) ? null : grupo(it.v === 'llevar' && beb ? 'Color del vaso' : 'Color de la loza', tonos(LOZAS, it.loza, c => { it.loza = c; toca(); }, 'Loza')),
      el('div', { className: 'fila' }, el('button', { className: 'b chico', disabled: !idx, onclick: () => mueve(-1) }, 'Mover antes'), el('button', { className: 'b chico', disabled: idx === t.items.length - 1, onclick: () => mueve(1) }, 'Mover después'),
        t.items.length < 80 ? el('button', { className: 'b chico', onclick: () => { const n = copia(it); n.id = nid(); n.n = (it.n + ' 2').slice(0, 40); t.items.splice(idx + 1, 0, n); salvar(); elegir(n.id); } }, 'Duplicar') : null,
        el('button', { className: 'b chico', onclick: () => { t.items.splice(idx, 1); salvar(); S.det = null; F.filtrar(); dibLista(); avisar('Eliminado', 'Deshacer', () => { t.items.splice(idx, 0, it); salvar(); if (S.vista === 'editor' && S.t === t) elegir(it.id); }); } }, 'Eliminar'))]
  };
  $('#p-items').replaceChildren(el('button', { className: 'texto-b atras', onclick: () => { S.det = null; $('.panel').scrollTop = 0; dibLista(); } }, 'Todos los productos'),
    el('div', { className: 'dos' }, campo('Nombre', el('input', { id: 'e-nombre', type: 'text', maxLength: 40, value: it.n, oninput: e => { it.n = e.target.value; rehacer(); } })), campo('Precio', el('input', { id: 'e-precio', type: 'number', min: 0, step: 'any', inputMode: 'decimal', value: it.p || '', placeholder: '0', oninput: e => { it.p = Math.max(0, +e.target.value || 0); rehacer(); } }))),
    el('div', { className: 'seg sub' }, [['receta', 'Receta'], ['texto', 'Descripción'], ['estilo', 'Estilo']].map(([k, n]) => el('button', { 'aria-pressed': sub === k, onclick: () => { sub = k; dibDetalle(); } }, n))), ...partes[sub]().filter(Boolean));
  P.scrollTop = sc; if (act) [...P.querySelectorAll('button,select,input')].find(b => (b.id || b.ariaLabel || b.textContent) === act)?.focus({ preventScroll: true });
}
function dibLocal() {
  const t = S.t, sc = $('.panel').scrollTop; F.pintar(t.fondo); const tx = (k, n, max, ph = '', ay) => campo(n, el('input', { id: 'l-' + k, type: 'text', maxLength: max, value: t[k] || '', placeholder: ph, oninput: e => { t[k] = e.target.value; if (!t[k] && !['local', 'lema', 'moneda'].includes(k)) delete t[k]; rehacer(); } }), ay);
  $('#p-local').replaceChildren(el('div', { className: 'dos' }, tx('local', 'Nombre del café', 28), tx('moneda', 'Moneda', 4)), tx('lema', 'Frase de la portada', 60),
    campo('Sobre el café', el('textarea', { id: 'l-hist', rows: 4, maxLength: 700, value: t.hist || '', placeholder: 'La historia, el barrio, de dónde viene el grano…', oninput: e => { t.hist = e.target.value; if (!t.hist) delete t.hist; rehacer(); } })),
    tx('dir', 'Dirección', 90), tx('hor', 'Horario', 90, 'Lunes a sábado, 8 a. m. a 7 p. m.'), el('div', { className: 'dos pareja' }, campo('WhatsApp para pedidos', el('input', { id: 'l-wa', type: 'text', inputMode: 'tel', maxLength: 24, value: t.wa || '', placeholder: 'Con indicativo de país', oninput: e => { t.wa = e.target.value.replace(/\D/g, ''); if (!t.wa) delete t.wa; rehacer(); } })), tx('ig', 'Instagram', 40, '@tucafe')),
    grupo('Letra de los títulos', el('div', { className: 'ops letras' }, Object.entries(LETRAS).map(([k, l]) => el('button', { type: 'button', 'aria-pressed': k === t.letra, style: { 'font-family': l.f, 'font-weight': l.w || 400 }, onclick: () => { t.letra = k; F.letra(t); rehacer(); dibLocal(); } }, l.n)))),
    grupo('Color de la portada', tonos(FONDOS, t.fondo, c => { t.fondo = c; rehacer(); dibLocal(); }, 'Portada')), grupo('Taza de la portada', tonos(LOZAS, t.loza, c => { t.loza = c; rehacer(); dibLocal(); }, 'Taza')),
    el('div', { className: 'fila' }, el('button', { className: 'b chico lleno', onclick: () => { clearTimeout(pend); salvar(); F.ver('portada'); } }, 'Ver la portada'), el('button', { className: 'b chico', onclick: () => { clearTimeout(pend); salvar(); F.ver('panel'); } }, 'Ir a mis cafés')));
  $('.panel').scrollTop = sc;
}

// ---------- compartir y publicar ----------
async function copiar(b, txt) { const n = b.textContent; try { await navigator.clipboard.writeText(txt); b.textContent = 'Copiado'; } catch { b.textContent = 'No se pudo copiar'; } setTimeout(() => b.textContent = n, 2200); }
const matriz = txt => { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q; };
function dibQR(x, q, X, Y, lado) { const n = q.getModuleCount(), k = lado / n; x.fillStyle = '#2b1210'; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(Math.floor(X + j * k), Math.floor(Y + i * k), Math.ceil(k), Math.ceil(k)); }
async function afiche(t, url) {
  const W = 1080, H = 1440, c = el('canvas', { width: W, height: H }), x = c.getContext('2d'), L = LETRAS[t.letra], tin = tintaDe(t.fondo); await document.fonts?.load(`${L.w || 400} 80px ${L.f}`).catch(() => {});
  x.fillStyle = t.fondo; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.fillStyle = tin; let f = 190; const letra = () => x.font = `${L.w || 400} ${f}px ${L.f}, sans-serif`; letra();
  let ls; for (;;) { letra(); ls = []; for (const p of t.local.split(' ')) { const u = ls.at(-1); if (u && x.measureText(u + ' ' + p).width < 940) ls[ls.length - 1] = u + ' ' + p; else ls.push(p); } if (f < 50 || ls.length * f < 340 && ls.every(l => x.measureText(l).width < 960)) break; f -= 8; }
  ls.forEach((l, i) => x.fillText(l, W / 2, 90 + f * .82 + i * f * .95));
  const its = t.items, a = its.find(i => i.tipo === 'bebida') || its[0], b = its.find(i => i.tipo === 'plato'); if (b) x.drawImage(retrato(b), 480, 330, 600, 600); if (a) x.drawImage(retrato(a), b ? 30 : 220, 330, 640, 640);
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(90, 960, W - 180, 400, 60); x.fill(); dibQR(x, matriz(url), 130, 1000, 320);
  x.textAlign = 'left'; x.fillStyle = '#2b1210'; x.font = '700 54px Onest, sans-serif'; ['Escanea y mira', 'la carta en 3D'].forEach((l, i) => x.fillText(l, 500, 1130 + i * 66)); x.font = '500 32px Onest, sans-serif'; x.fillText('No tienes que instalar nada', 500, 1262); return c;
}
let turno = 0;
async function dibComp() {
  const t = S.t, yo = ++turno, P = $('#p-comp'), url = `${BASE}?cafe=${t.slug}`; F.pintar(t.fondo); clearTimeout(pend); salvar();
  const est = el('p', { className: 'estado' }, 'Revisando si está publicado…'), pasos = el('div', { className: 'pasos' }), caja = el('div', { className: 'cartel' }, el('p', {}, 'Preparando el afiche…'));
  P.replaceChildren(grupo('Enlace de este café', el('p', { className: 'enlace' }, url), est, el('div', { className: 'fila' }, el('button', { className: 'b chico lleno', onclick: e => copiar(e.target, url) }, 'Copiar enlace'), el('a', { className: 'b chico', href: url, target: '_blank', rel: 'noopener' }, 'Abrirlo'))),
    campo('Dirección corta', el('input', { id: 's-slug', type: 'text', maxLength: 40, value: t.slug, autocapitalize: 'none', spellcheck: false, onchange: e => { t.slug = libre(e.target.value || t.local, S.tiendas, t); salvar(); dibComp(); } }), 'Si la cambias después de imprimir el QR, el QR anterior deja de servir.'), pasos,
    grupo('Afiche con QR para las mesas', caja),
    grupo('Enlace inmediato', el('p', {}, 'Lleva toda la carta por dentro y funciona sin publicar. Es largo y no se actualiza: sirve para mostrarla rápido.'), el('button', { className: 'b chico', onclick: async e => copiar(e.target, BASE + '#m=' + await empacar(publico(t))) }, 'Copiar enlace inmediato')));
  const [k, x] = await estado(t); if (yo !== turno) return; est.textContent = { si: 'Publicado. Tus clientes ven esta misma versión.', no: 'Todavía sin publicar. Sigue los pasos de abajo.', cambios: 'Publicado, con cambios que tus clientes aún no ven.', duda: x }[k]; est.dataset.e = k;
  if (k !== 'si') pasos.replaceChildren(el('h3', {}, k === 'cambios' ? 'Publicar los cambios' : 'Publicar'), el('ol', {},
    el('li', {}, el('span', {}, 'Descarga el archivo de este café.'), el('button', { className: 'b chico lleno', onclick: () => bajar(t.slug + '.json', json(publico(t))) }, `Descargar ${t.slug}.json`)),
    el('li', {}, el('span', {}, 'Súbelo a la carpeta "tiendas" de tu repositorio y confirma con "Commit changes".'), el('a', { className: 'b chico', href: REPO + '/upload/main/tiendas', target: '_blank', rel: 'noopener' }, 'Abrir la carpeta')),
    el('li', {}, el('span', {}, 'Espera uno o dos minutos. El enlace y el QR no cambian.'), el('button', { className: 'b chico', onclick: dibComp }, 'Revisar de nuevo'))));
  try { const c = await afiche(t, url); if (yo !== turno) return; caja.replaceChildren(el('img', { src: c.toDataURL('image/webp', .9), alt: `Afiche de ${t.local} con código QR` }), el('button', { className: 'b chico', onclick: () => c.toBlob(b => bajar(`qr-${t.slug}.png`, b)) }, 'Descargar afiche')); } catch (e) { console.error(e); caja.replaceChildren(el('p', {}, 'No se pudo crear el afiche en este navegador.')); }
}

// ---------- catálogo ----------
const norma = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
let nuevos = 0;
function agregar(i, abrir) { const t = S.t; if (t.items.length >= 80) return avisar('Ochenta productos es el máximo por café'); const n = limpiarItem({ ...copia(i), id: nid() }); t.items.push(n); salvar(); nuevos++; if (abrir) { $('#dcat').close(); elegir(n.id); } return n; }
function abrirCatalogo() {
  nuevos = 0; $('#c-busca').value = ''; $('#c-listo').textContent = 'Cerrar'; dibCatalogo('');
  $('#c-propio').replaceChildren(el('span', {}, 'O créalo tú:'), ...[['Bebida', { tipo: 'bebida', n: 'Bebida nueva', cat: 'caliente', capas: [['espresso', 3], ['leche', 5]] }], ['Sándwich', { tipo: 'plato', base: 'sandwich', n: 'Sándwich nuevo', pan: 'molde', rell: ['lechuga', 'tomate', 'queso'] }], ['Plato', { tipo: 'plato', base: 'croissant', n: 'Plato nuevo' }]].map(([n, i]) => el('button', { className: 'b chico', onclick: () => agregar({ ...i, c: FONDOS[S.t.items.length * 3 % 13] }, true) }, n)));
  $('#dcat').showModal(); $('#dcat').scrollTop = 0;
}
function dibCatalogo(q) {
  q = norma(q.trim()); const gs = Object.entries(PLANTILLAS).map(([g, its]) => [g, its.filter(i => !q || norma(g + ' ' + i.n + ' ' + i.d).includes(q))]).filter(g => g[1].length);
  $('#catalogo').replaceChildren(...gs.flatMap(([g, its]) => [el('h3', {}, g), el('div', { className: 'rejilla' }, its.map(i => { const b = el('button', { style: { '--c': i.c, '--k': oscuro(i.c) ? '#fff' : '#2b1210' }, onclick: () => { if (!agregar(i)) return; b.classList.add('puesto'); m.textContent = 'Agregado'; $('#c-listo').textContent = `Listo (${nuevos})`; } }); const ya = S.t.items.some(x => x.n === i.n), m = el('span', {}, ya ? 'Ya está en la carta' : 'Agregar'); b.append(foto(i), el('b', {}, i.n), m); return b; }))]), gs.length ? '' : el('p', {}, 'No hay nada con ese nombre. Puedes crearlo tú con los botones de arriba.'));
}
$('#c-busca').oninput = e => dibCatalogo(e.target.value);
$('#dcat').addEventListener('close', () => { if (nuevos && !S.det) { F.filtrar(S.t.items.at(-1).id); dibLista(); avisar(nuevos === 1 ? 'Agregaste 1 producto' : `Agregaste ${nuevos} productos`); } });
