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
  whisky:     { n: 'Whisky', c: '#b5600f', a: .8, alcohol: true }
};
export const VASOS = {
  tacita: { n: 'Tacita', ml: 80 },
  taza:   { n: 'Taza', ml: 240 },
  tarro:  { n: 'Tarro', ml: 350 },
  vaso:   { n: 'Vaso alto', ml: 400 },
  copa:   { n: 'Copa', ml: 260 }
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
  polvo:     { n: 'Canela en polvo' },
  cacao:     { n: 'Cacao' },
  granos:    { n: 'Granos de café' },
  menta:     { n: 'Menta' },
  bayas:     { n: 'Arándanos y frambuesas' },
  almendra:  { n: 'Almendra laminada', d: 'plato', al: ['frutos secos'] },
  azucar:    { n: 'Azúcar en polvo', d: 'plato' },
  chispas:   { n: 'Chispas de colores', d: 'plato' }
};
export const PLATOS = {
  croissant:  { n: 'Croissant', al: ['gluten', 'leche', 'huevo'] },
  cheesecake: { n: 'Cheesecake', al: ['gluten', 'leche', 'huevo'], salsa: 'Mermelada' },
  pancakes:   { n: 'Pancakes', al: ['gluten', 'leche', 'huevo'], salsa: 'Sirope' },
  dona:       { n: 'Dona', al: ['gluten', 'leche', 'huevo'], salsa: 'Glaseado' },
  tostada:    { n: 'Tostada', al: ['gluten', 'huevo'], salsa: 'Untable' },
  galleta:    { n: 'Galleta', al: ['gluten', 'leche', 'huevo'] }
};
export const FONDOS = ['#ff9eb5','#e5301f','#ff7d3b','#ffb703','#ffd84d','#c9e265','#0a7a59','#7ad7e8','#8ec5ff','#3d6ae8','#b9a6ff','#7b35d9','#8c1d40','#3b1a14','#f7f7f5'];
export const LOZAS = ['#ffffff','#e5301f','#ffd84d','#3d6ae8','#0a7a59','#ff9eb5','#2b1210'];
export const SALSAS = ['#d3164a','#6d1d5c','#ff7eb0','#4b2012','#c8741b','#ffd84d','#7da63a','#fff4e2','#7a5cf0'];

const b = (id, n, cat, p, c, v, loza, capas, tops, d) => ({ id, n, cat, p, c, tipo: 'bebida', v, loza, capas, tops, d });
const f = (id, n, p, c, base, salsa, loza, tops, d) => ({ id, n, cat: 'comer', p, c, tipo: 'plato', base, salsa, loza, tops, d });
export const EJEMPLO = {
  local: 'Sobremesa', lema: 'Café, algo rico y ningún afán', moneda: '$', fondo: '#ff9eb5', loza: '#ffffff',
  items: [
    b('latte', 'Latte de la casa', 'caliente', 9500, '#ff9eb5', 'taza', '#ffffff', [['espresso', 2], ['leche', 6], ['espuma', 1]], ['arte'], 'Doble espresso con leche sedosa y un corazón dibujado al servir.'),
    b('matcha', 'Matcha frío', 'frio', 12500, '#ffd84d', 'vaso', '#ffffff', [['avena', 5], ['matcha', 4]], ['hielo', 'pitillo', 'menta'], 'Matcha batido a mano que cae despacio sobre leche de avena.'),
    f('dona', 'Dona rosada', 7500, '#7ad7e8', 'dona', '#ff7eb0', '#ffffff', ['chispas'], 'Masa esponjosa, glaseado de fresa y chispas que crujen.'),
    b('moca', 'Moca de fogata', 'caliente', 12000, '#e5301f', 'tarro', '#ffd84d', [['chocolate', 3], ['espresso', 2], ['leche', 5]], ['malvavisco', 'cacao'], 'Chocolate oscuro, espresso y malvaviscos que se derriten arriba.'),
    b('amanecer', 'Cold brew amanecer', 'frio', 13500, '#3d6ae8', 'vaso', '#ffffff', [['naranja', 4], ['tonica', 2], ['coldbrew', 4]], ['hielo', 'naranja'], 'Naranja recién exprimida, tónica y cold brew reposado 18 horas.'),
    f('croissant', 'Croissant de almendra', 9000, '#ff7d3b', 'croissant', '#fff4e2', '#ffffff', ['almendra', 'azucar'], 'Hojaldrado, con mantequilla y almendra tostada por encima.'),
    b('tacita', 'Tinto corto', 'caliente', 4500, '#ffb703', 'tacita', '#e5301f', [['espresso', 5]], ['granos'], 'Intenso y breve, para seguir conversando.'),
    f('cheesecake', 'Cheesecake de mora', 14000, '#b9a6ff', 'cheesecake', '#6d1d5c', '#ffffff', ['bayas', 'menta'], 'Horneado lento sobre galleta de mantequilla.'),
    b('jamaica', 'Jamaica con limón', 'frio', 9000, '#8ec5ff', 'vaso', '#ffffff', [['jamaica', 6], ['limonada', 4]], ['hielo', 'limon', 'menta'], 'Infusión fría de flor de Jamaica con limonada. Sin café.'),
    f('pancakes', 'Pancakes de domingo', 17500, '#0a7a59', 'pancakes', '#c8741b', '#ffffff', ['bayas'], 'Tres pisos, sirope tibio, mantequilla y frutos rojos.'),
    b('vienes', 'Café vienés', 'caliente', 13000, '#8c1d40', 'copa', '#ffffff', [['caramelo', 1], ['tinto', 7]], ['crema', 'hilo', 'polvo'], 'Café filtrado escondido bajo una nube de crema batida.'),
    f('tostada', 'Tostada de aguacate', 16500, '#ff9eb5', 'tostada', '#7da63a', '#ffffff', [], 'Masa madre, aguacate machacado y un huevo de yema blanda.')
  ]
};
export const CATS = { todo: 'Todo', caliente: 'Calientes', frio: 'Fríos', comer: 'Para comer' };

export function alergenos(it) {
  const s = new Set();
  const add = x => x?.al?.forEach(a => s.add(a));
  if (it.tipo === 'bebida') it.capas.forEach(([k]) => { add(CAPAS[k]); if (CAPAS[k]?.alcohol) s.add('alcohol'); });
  else add(PLATOS[it.base]);
  it.tops.forEach(t => add(TOQUES[t]));
  return [...s];
}
export const precio = (m, n) => `${m.moneda} ${Number(n || 0).toLocaleString('es-CO', { maximumFractionDigits: 2 })}`;

const hex = (x, d) => /^#[0-9a-f]{6}$/i.test(x) ? x : d;
const txt = (x, n) => String(x ?? '').slice(0, n);
// Todo menú que llega de afuera (enlace, código, guardado) pasa por aquí antes de usarse.
export function limpiar(m) {
  if (!m || !Array.isArray(m.items)) return null;
  const ids = new Set();
  const items = m.items.slice(0, 60).map((i, k) => {
    let id = txt(i.id, 24).replace(/[^\w-]/g, '') || 'i' + k; while (ids.has(id)) id += 'x'; ids.add(id);
    const o = { id, n: txt(i.n, 40), d: txt(i.d, 160), p: Math.max(0, +i.p || 0), c: hex(i.c, '#ff9eb5'), loza: hex(i.loza, '#ffffff') };
    const beb = i.tipo !== 'plato'; o.tipo = beb ? 'bebida' : 'plato';
    o.cat = beb ? (i.cat === 'frio' ? 'frio' : 'caliente') : 'comer';
    o.tops = (Array.isArray(i.tops) ? i.tops : []).filter((t, j, a) => Object.hasOwn(TOQUES, t) && a.indexOf(t) === j);
    if (beb) {
      o.v = Object.hasOwn(VASOS, i.v) ? i.v : 'taza';
      o.capas = (Array.isArray(i.capas) ? i.capas : []).filter(c => Array.isArray(c) && Object.hasOwn(CAPAS, c[0])).slice(0, 6).map(c => [c[0], Math.min(10, Math.max(1, +c[1] || 1))]);
      if (!o.capas.length) o.capas = [['espresso', 5]];
    } else { o.base = Object.hasOwn(PLATOS, i.base) ? i.base : 'croissant'; o.salsa = hex(i.salsa, '#ff7eb0'); }
    return o;
  });
  if (!items.length) return null;
  return { local: txt(m.local, 28) || 'Mi café', lema: txt(m.lema, 60), moneda: txt(m.moneda, 4) || '$', fondo: hex(m.fondo, '#ff9eb5'), loza: hex(m.loza, '#ffffff'), items };
}

const LL = 'sobremesa.menu.v1';
export const copia = x => JSON.parse(JSON.stringify(x));
export function cargar() { try { return limpiar(JSON.parse(localStorage.getItem(LL))); } catch { return null; } }
export function guardar(m) { try { localStorage.setItem(LL, JSON.stringify(m)); return true; } catch { return false; } }

const pasar = async (bytes, S) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(S)).arrayBuffer());
export async function empacar(m) {
  const z = await pasar(new TextEncoder().encode(JSON.stringify(m)), new CompressionStream('deflate-raw'));
  let s = ''; z.forEach(x => s += String.fromCharCode(x));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function desempacar(t) {
  try {
    t = t.trim().replace(/^.*#m=/s, '');
    const s = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
    const z = await pasar(Uint8Array.from(s, c => c.charCodeAt(0)), new DecompressionStream('deflate-raw'));
    return limpiar(JSON.parse(new TextDecoder().decode(z)));
  } catch { return null; }
}
