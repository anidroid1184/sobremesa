// Despensa: todo lo que se puede servir. Cada ingrediente sabe su color, su opacidad y qué alérgenos trae.
export const CAPAS = {
  espresso:   { n: 'Espresso', c: '#2a1009' },
  tinto:      { n: 'Café filtrado', c: '#32150b' },
  coldbrew:   { n: 'Cold brew', c: '#210d08', a: .93 },
  leche:      { n: 'Leche vaporizada', c: '#e9c9a4', al: ['leche'] },
  lechefria:  { n: 'Leche fría', c: '#fbf1e2', al: ['leche'] },
  avena:      { n: 'Leche de avena', c: '#efdcbc', al: ['avena'] },
  coco:       { n: 'Leche de coco', c: '#fffdf8' },
  espuma:     { n: 'Espuma de leche', c: '#fff6e8', al: ['leche'] },
  chocolate:  { n: 'Chocolate', c: '#4b2012' },
  matcha:     { n: 'Matcha', c: '#7fa62f' },
  caramelo:   { n: 'Caramelo', c: '#c8741b', al: ['leche'] },
  condensada: { n: 'Leche condensada', c: '#f3dda6', al: ['leche'] },
  naranja:    { n: 'Jugo de naranja', c: '#ff960f', a: .9 },
  limonada:   { n: 'Limonada', c: '#e6ef9a', a: .72 },
  jamaica:    { n: 'Flor de Jamaica', c: '#b30f35', a: .85 },
  frutos:     { n: 'Frutos rojos', c: '#cf1f4e', a: .95 },
  tonica:     { n: 'Agua tónica', c: '#dff2f5', a: .4 },
  americano:  { n: 'Americano', c: '#3d1a0c' },
  nitro:      { n: 'Cold brew nitro', c: '#3a1a10' },
  espumafria: { n: 'Espuma fría', c: '#fff3df', al: ['leche'] },
  almendra:   { n: 'Leche de almendra', c: '#f4e6cf', al: ['frutos secos'] },
  soya:       { n: 'Leche de soya', c: '#f1e2bd', al: ['soya'] },
  blanco:     { n: 'Chocolate blanco', c: '#f8e7bd', al: ['leche'] },
  vainilla:   { n: 'Jarabe de vainilla', c: '#e9c06a' },
  helado:     { n: 'Helado de vainilla', c: '#fff0c4', al: ['leche', 'huevo'] },
  chai:       { n: 'Chai especiado', c: '#a9632f' },
  tenegro:    { n: 'Té negro', c: '#8a3310', a: .82 },
  teverde:    { n: 'Té verde', c: '#c3bd55', a: .7 },
  tepapa:     { n: 'Taro', c: '#a98bd6' },
  fresa:      { n: 'Fresa', c: '#ee3f5c', a: .96 },
  mango:      { n: 'Mango', c: '#ffae1a' },
  maracuya:   { n: 'Maracuyá', c: '#f5b80c', a: .9 },
  mora:       { n: 'Mora', c: '#6b1244' },
  banano:     { n: 'Banano', c: '#f6e2a0' },
  yogur:      { n: 'Yogur', c: '#fffaf0', al: ['leche'] },
  soda:       { n: 'Agua con gas', c: '#e4f4f7', a: .32 },
  agua:       { n: 'Agua', c: '#dceff5', a: .3 },
  licorcafe:  { n: 'Licor de café', c: '#2b0f08', a: .95, alcohol: true },
  vodka:      { n: 'Vodka', c: '#eef6f8', a: .35, alcohol: true },
  whisky:     { n: 'Whisky', c: '#b5600f', a: .8, alcohol: true }
};
export const VASOS = {
  tacita: { n: 'Tacita', ml: 80 },
  taza:   { n: 'Taza', ml: 240 },
  tarro:  { n: 'Tarro', ml: 350 },
  vaso:   { n: 'Vaso alto', ml: 400 },
  copa:   { n: 'Copa', ml: 260 },
  rocas:  { n: 'Vaso bajo', ml: 250 },
  botella:{ n: 'Botella', ml: 330 },
  llevar: { n: 'Para llevar', ml: 350 },
  coctel: { n: 'Copa de coctel', ml: 180 },
  chemex: { n: 'Chemex', ml: 500 }
};
export const TOQUES = {
  arte:      { n: 'Arte latte', d: 'bebida' },
  crema:     { n: 'Crema batida', d: 'bebida', al: ['leche'] },
  hielo:     { n: 'Hielo', d: 'bebida' },
  malvavisco:{ n: 'Malvaviscos', d: 'bebida' },
  hilo:      { n: 'Hilo de caramelo', d: 'bebida', al: ['leche'] },
  pitillo:   { n: 'Pitillo', d: 'bebida' },
  naranja:   { n: 'Rodaja de naranja', d: 'bebida' },
  limon:     { n: 'Rodaja de limón', d: 'bebida' },
  rama:      { n: 'Rama de canela', d: 'bebida' },
  boba:      { n: 'Perlas de tapioca', d: 'bebida' },
  fresa:     { n: 'Fresa en el borde', d: 'bebida' },
  barquillo: { n: 'Barquillo', d: 'bebida', al: ['gluten'] },
  polvo:     { n: 'Canela en polvo' },
  cacao:     { n: 'Cacao' },
  granos:    { n: 'Granos de café' },
  menta:     { n: 'Menta' },
  bayas:     { n: 'Arándanos y frambuesas' },
  almendra:  { n: 'Almendra laminada', d: 'plato', al: ['frutos secos'] },
  azucar:    { n: 'Azúcar en polvo', d: 'plato' },
  coco:      { n: 'Coco rallado' },
  pistacho:  { n: 'Pistacho', al: ['frutos secos'] },
  gotas:     { n: 'Gotas de chocolate' },
  palillo:   { n: 'Palillo con aceituna', d: 'plato' },
  chispas:   { n: 'Chispas de colores', d: 'plato' }
};
export const PLATOS = {
  croissant:  { n: 'Croissant', cat: 'dulce', al: ['gluten', 'leche', 'huevo'] },
  cheesecake: { n: 'Cheesecake', cat: 'dulce', al: ['gluten', 'leche', 'huevo'], salsa: 'Mermelada' },
  pancakes:   { n: 'Pancakes', cat: 'desayuno', al: ['gluten', 'leche', 'huevo'], salsa: 'Sirope' },
  dona:       { n: 'Dona', cat: 'dulce', al: ['gluten', 'leche', 'huevo'], salsa: 'Glaseado' },
  tostada:    { n: 'Tostada', cat: 'desayuno', al: ['gluten', 'huevo'], salsa: 'Untable' },
  galleta:    { n: 'Galleta', al: ['gluten', 'leche', 'huevo'], cat: 'dulce' },
  sandwich:   { n: 'Sándwich', cat: 'salado' },
  muffin:     { n: 'Muffin', al: ['gluten', 'leche', 'huevo'], salsa: 'Masa', cat: 'dulce' },
  brownie:    { n: 'Brownie', al: ['gluten', 'leche', 'huevo'], salsa: 'Salsa', cat: 'dulce' },
  torta:      { n: 'Torta', al: ['gluten', 'leche', 'huevo'], salsa: 'Bizcocho', cat: 'dulce' },
  waffle:     { n: 'Waffle', al: ['gluten', 'leche', 'huevo'], salsa: 'Sirope', cat: 'desayuno' },
  bowl:       { n: 'Bowl', al: ['gluten', 'leche'], salsa: 'Base', cat: 'desayuno' },
  rollo:      { n: 'Rollo de canela', al: ['gluten', 'leche', 'huevo'], salsa: 'Glaseado', cat: 'dulce' },
  macarons:   { n: 'Macarons', al: ['leche', 'huevo', 'frutos secos'], salsa: 'Color', cat: 'dulce' },
  pandebono:  { n: 'Pandebono', al: ['leche', 'huevo'], cat: 'salado' }
};
export const PANES = {
  molde:    { n: 'Pan de molde', al: ['gluten'] },
  brioche:  { n: 'Brioche', al: ['gluten', 'leche', 'huevo'] },
  bagel:    { n: 'Bagel', al: ['gluten'] },
  ciabatta: { n: 'Ciabatta', al: ['gluten'] },
  arepa:    { n: 'Arepa' }
};
export const RELLENOS = {
  lechuga:   { n: 'Lechuga' },
  tomate:    { n: 'Tomate' },
  pepino:    { n: 'Pepino' },
  cebolla:   { n: 'Cebolla morada' },
  aguacate:  { n: 'Aguacate' },
  queso:     { n: 'Queso', al: ['leche'] },
  mozzarella:{ n: 'Mozzarella', al: ['leche'] },
  quesocrema:{ n: 'Queso crema', al: ['leche'] },
  jamon:     { n: 'Jamón' },
  pollo:     { n: 'Pollo' },
  carne:     { n: 'Carne' },
  tocineta:  { n: 'Tocineta' },
  salmon:    { n: 'Salmón ahumado', al: ['pescado'] },
  huevo:     { n: 'Huevo', al: ['huevo'] },
  pesto:     { n: 'Pesto', al: ['leche', 'frutos secos'] },
  mostaza:   { n: 'Mostaza', al: ['mostaza'] }
};
export const LETRAS = { gordita: { n: 'Gordita', f: '"Bagel Fat One"' }, clasica: { n: 'Clásica', f: '"Abril Fatface"' }, moderna: { n: 'Moderna', f: 'Unbounded', w: 800 }, amable: { n: 'Amable', f: 'Grandstander', w: 800 } };
export const TUESTES = ['', 'Claro', 'Medio claro', 'Medio', 'Medio oscuro', 'Oscuro'];
export const FICHA = { origen: ['Origen', 'Huila, Colombia'], finca: ['Finca o productor', ''], variedad: ['Variedad', 'Caturra, Geisha…'], proceso: ['Proceso', 'Lavado, natural, honey…'], altura: ['Altura', '1.750 msnm'], metodo: ['Preparación', 'V60, espresso, inmersión…'] };
export const DETALLES = { porcion: ['Porción', '1 persona, 280 g'], tiempo: ['Tiempo de preparación', '10 minutos'], acompana: ['Va bien con', 'Un capuchino'], cambios: ['Se puede cambiar', 'Sin cebolla, pan sin gluten'] };
export const ETIQUETAS = { reco: 'Recomendado', nuevo: 'Nuevo', vegano: 'Vegano', vegetariano: 'Vegetariano', singluten: 'Sin gluten', picante: 'Picante', descafeinado: 'Descafeinado' };
export const MOTIVOS = { liso: 'Liso', rayos: 'Rayos', puntos: 'Puntos', cuadros: 'Mantel', rayas: 'Rayas', ondas: 'Ondas', terrazo: 'Confeti' };
export const FONDOS = ['#ff9eb5','#e5301f','#ff7d3b','#ffb703','#ffd84d','#c9e265','#0a7a59','#7ad7e8','#8ec5ff','#3d6ae8','#b9a6ff','#7b35d9','#8c1d40','#3b1a14','#f7f7f5'];
export const LOZAS = ['#ffffff','#e5301f','#ffd84d','#3d6ae8','#0a7a59','#ff9eb5','#2b1210'];
export const SALSAS = ['#d3164a','#6d1d5c','#ff7eb0','#4b2012','#c8741b','#ffd84d','#7da63a','#fff4e2','#7a5cf0'];

export const CATS = { todo: 'Todo', caliente: 'Calientes', frio: 'Fríos', desayuno: 'Desayunos', salado: 'De sal', dulce: 'Dulces' };

export function alergenos(it) {
  const s = new Set();
  const add = x => x?.al?.forEach(a => s.add(a));
  if (it.tipo === 'bebida') it.capas.forEach(([k]) => { add(CAPAS[k]); if (CAPAS[k]?.alcohol) s.add('alcohol'); });
  else { add(PLATOS[it.base]); if (it.base === 'sandwich') { add(PANES[it.pan]); it.rell.forEach(k => add(RELLENOS[k])); } }
  it.tops.forEach(t => add(TOQUES[t]));
  return [...s];
}
export const precio = (m, n) => `${m.moneda}\u00a0${Number(n || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })}`;

const hex = (x, d) => /^#[0-9a-f]{6}$/i.test(x) ? x : d;
const txt = (x, n) => String(x ?? '').slice(0, n);
// Todo menú que llega de afuera (enlace, archivo, código, guardado) pasa por aquí antes de usarse.
const de = (o, k, d) => typeof k === 'string' && Object.hasOwn(o, k) ? k : d;
export const slug = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
export function limpiarItem(i, k = 0) {
  i = i && typeof i === 'object' ? i : {};
  const beb = i.tipo !== 'plato', o = { id: txt(i.id, 24).replace(/[^\w-]/g, '') || 'i' + k, n: txt(i.n, 40), d: txt(i.d, 160), p: Math.min(1e9, Math.max(0, +i.p || 0)), c: hex(i.c, '#ff9eb5'), loza: hex(i.loza, '#ffffff'), tipo: beb ? 'bebida' : 'plato' };
  o.tops = (Array.isArray(i.tops) ? i.tops : []).filter((t, j, a) => de(TOQUES, t) && a.indexOf(t) === j).slice(0, 8);
  if (beb) {
    o.cat = i.cat === 'frio' ? 'frio' : 'caliente'; o.v = de(VASOS, i.v, 'taza');
    o.capas = (Array.isArray(i.capas) ? i.capas : []).filter(c => Array.isArray(c) && de(CAPAS, c[0])).slice(0, 6).map(c => [c[0], Math.min(10, Math.max(1, +c[1] || 1))]);
    if (!o.capas.length) o.capas = [['espresso', 5]];
  } else {
    o.base = de(PLATOS, i.base, 'croissant'); o.salsa = hex(i.salsa, '#ff7eb0'); o.cat = ['desayuno', 'salado', 'dulce'].includes(i.cat) ? i.cat : PLATOS[o.base].cat;
    if (o.base === 'sandwich') { o.pan = de(PANES, i.pan, 'molde'); o.rell = (Array.isArray(i.rell) ? i.rell : []).filter(t => de(RELLENOS, t)).slice(0, 8); }
  }
  if (i.hist) o.hist = txt(i.hist, 700);
  if (i.ag) o.ag = 1; // agotado
  if (i.m && i.m !== 'liso' && de(MOTIVOS, i.m)) o.m = i.m;
  if (Array.isArray(i.et)) { const e = i.et.filter((t, j, a) => de(ETIQUETAS, t) && a.indexOf(t) === j); if (e.length) o.et = e; }
  const f = i.ficha && typeof i.ficha === 'object' ? i.ficha : {}, g = {};
  for (const k of [...Object.keys(FICHA), ...Object.keys(DETALLES)]) if (f[k]) g[k] = txt(f[k], 60);
  if (f.notas) g.notas = txt(f.notas, 90);
  for (const k of ['tueste', 'cuerpo', 'acidez', 'dulzor']) { const v = Math.min(5, Math.max(0, Math.round(+f[k] || 0))); if (v) g[k] = v; }
  if (Object.keys(g).length) o.ficha = g;
  return o;
}
export function limpiar(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.items)) return null;
  const ids = new Set(), items = m.items.slice(0, 80).map((i, k) => { const o = limpiarItem(i, k); while (ids.has(o.id)) o.id += 'x'; ids.add(o.id); return o; });
  const local = txt(m.local, 28) || 'Mi café';
  const o = { slug: slug(m.slug) || slug(local) || 'cafe', local, lema: txt(m.lema, 60), moneda: txt(m.moneda, 4) || '$', fondo: hex(m.fondo, '#ff9eb5'), loza: hex(m.loza, '#ffffff'), letra: de(LETRAS, m.letra, 'gordita') };
  for (const [k, n] of [['hist', 700], ['dir', 90], ['hor', 90], ['ig', 40]]) if (m[k]) o[k] = txt(m[k], n);
  const wa = txt(m.wa, 24).replace(/\D/g, ''); if (wa) o.wa = wa;
  if (m.demo) o.demo = 1;
  if (m.uid) o.uid = txt(m.uid, 24).replace(/[^\w-]/g, '');
  o.items = items; return o;
}

export const LL = 'sobremesa.tiendas.v2'; const V1 = 'sobremesa.menu.v1';
export const copia = x => JSON.parse(JSON.stringify(x));
export const nid = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export const DEMOS = ['sobremesa', 'nube-fria', 'miga-y-grano'];
export async function leerPublicada(s) { try { const r = await fetch(`tiendas/${slug(s)}.json`, { cache: 'no-cache' }); return r.ok ? limpiar(await r.json()) : null; } catch { return undefined; } }
export async function cargarTiendas() {
  let g = null; try { g = JSON.parse(localStorage.getItem(LL)); } catch {}
  if (Array.isArray(g)) return sanas(g);
  const ts = (await Promise.all(DEMOS.map(leerPublicada))).filter(Boolean);
  try { const v = limpiar(JSON.parse(localStorage.getItem(V1))); if (v) { v.slug = libre(v.slug, ts); ts.unshift(v); } } catch {} // lo hecho en la primera versión no se pierde
  return ts.map(conUid);
}
export const sanas = g => g.map(limpiar).filter(Boolean).map(conUid);
const conUid = t => (t.uid ||= t.demo ? 'demo-' + t.slug : nid(), t);
export function guardarTiendas(ts) { try { localStorage.setItem(LL, JSON.stringify(ts)); return true; } catch { return false; } }
export function libre(s, ts, menos) { s = slug(s) || 'cafe'; let r = s, n = 2; while (ts.some(t => t !== menos && t.slug === r)) r = `${s}-${n++}`; return r; }

const pasar = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S)).arrayBuffer());
export async function empacar(m) {
  const z = await pasar(new TextEncoder().encode(JSON.stringify(m)), new CompressionStream('deflate-raw'));
  let s = ''; z.forEach(x => s += String.fromCharCode(x));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function desempacar(t) {
  try {
    t = t.trim(); if (t[0] === '{') return limpiar(JSON.parse(t));
    const s = atob(t.replace(/^.*#m=/s, '').replace(/-/g, '+').replace(/_/g, '/'));
    const z = await pasar(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw'));
    return limpiar(JSON.parse(new TextDecoder().decode(z)));
  } catch { return null; }
}
