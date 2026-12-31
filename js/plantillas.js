// Catálogo de recetas predefinidas. Se agregan a una carta y luego se editan con libertad.
import { limpiarItem } from './datos.js';
const cap = s => s.split(' ').map(x => { const m = x.match(/^([a-z]+)([\d.]+)$/); return [m[1], +m[2]]; }), lis = s => s ? s.split(' ') : [];
const b = (n, cat, v, capas, tops, c, d, e) => ({ tipo: 'bebida', n, cat, v, capas: cap(capas), tops: lis(tops), c, d, ...e });
const s = (n, pan, rell, tops, c, d, e) => ({ tipo: 'plato', base: 'sandwich', cat: 'salado', n, pan, rell: lis(rell), tops: lis(tops), c, d, ...e });
const f = (n, base, salsa, tops, c, d, e) => ({ tipo: 'plato', n, base, salsa, tops: lis(tops), c, d, ...e });
const R = '#e5301f', RO = '#ff9eb5', NA = '#ff7d3b', AM = '#ffd84d', MI = '#ffb703', LI = '#c9e265', VE = '#0a7a59', AG = '#7ad7e8', CE = '#8ec5ff', AZ = '#3d6ae8', LA = '#b9a6ff', MO = '#7b35d9', VI = '#8c1d40', CA = '#3b1a14', BL = '#f7f7f5';
export const PLANTILLAS = {
  'Espresso y leche': [
    b('Espresso', 'caliente', 'tacita', 'espresso5', '', MI, 'Corto, intenso y con crema dorada.', { loza: R }),
    b('Americano', 'caliente', 'taza', 'americano6', '', CE, 'Espresso alargado con agua caliente.'),
    b('Macchiato', 'caliente', 'tacita', 'espresso5 espuma1', '', NA, 'Espresso manchado con una cucharada de espuma.'),
    b('Cortado', 'caliente', 'rocas', 'espresso4 leche4 espuma1', '', RO, 'Mitad espresso, mitad leche.'),
    b('Flat white', 'caliente', 'taza', 'espresso3 leche6', 'arte', AZ, 'Doble espresso con leche muy fina.'),
    b('Capuchino', 'caliente', 'taza', 'espresso3 leche3 espuma3', 'arte polvo', R, 'Partes iguales de espresso, leche y espuma.', { loza: AM }),
    b('Latte', 'caliente', 'taza', 'espresso2 leche6 espuma1', 'arte', RO, 'Espresso con mucha leche sedosa.'),
    b('Latte de vainilla', 'caliente', 'tarro', 'vainilla1 espresso2 leche6 espuma1', 'arte', AM, 'Latte con jarabe de vainilla.', { loza: '#ffffff' }),
    b('Latte de caramelo', 'caliente', 'tarro', 'caramelo1 espresso2 leche6 espuma1', 'hilo', NA, 'Latte dulce con hilos de caramelo.', { loza: '#ffffff' }),
    b('Mocaccino', 'caliente', 'copa', 'chocolate2 espresso2 leche4', 'crema cacao', VI, 'Chocolate, espresso y crema batida.'),
    b('Moca blanco', 'caliente', 'copa', 'blanco2 espresso2 leche4', 'crema gotas', LA, 'Con chocolate blanco derretido.'),
    b('Café bombón', 'caliente', 'rocas', 'condensada4 espresso4', '', AG, 'Leche condensada abajo, espresso arriba.'),
    b('Café vienés', 'caliente', 'copa', 'tinto7', 'crema polvo', VI, 'Café filtrado bajo una nube de crema.'),
    b('Café irlandés', 'caliente', 'copa', 'whisky2 tinto6', 'crema', VE, 'Con whisky y crema batida.'),
    b('Latte para llevar', 'caliente', 'llevar', 'espresso2 leche6 espuma1', '', LI, 'Tu latte, listo para el camino.')
  ],
  'Filtrados': [
    b('Chemex para dos', 'caliente', 'chemex', 'tinto6', '', RO, 'Filtrado limpio y aromático, para compartir.'),
    b('Filtrado V60', 'caliente', 'tarro', 'tinto7', '', CE, 'Taza limpia que deja ver el origen del grano.', { loza: '#ffffff' }),
    b('Prensa francesa', 'caliente', 'tarro', 'americano7', 'granos', AM, 'Con cuerpo, por inmersión de cuatro minutos.', { loza: AZ }),
    b('Tinto campesino', 'caliente', 'tacita', 'tinto5', 'rama', NA, 'Con panela y canela.', { loza: AZ })
  ],
  'Cold brew y café frío': [
    b('Cold brew', 'frio', 'rocas', 'coldbrew7', 'hielo', AZ, 'Extraído en frío durante horas. Suave y sin acidez.'),
    b('Cold brew con leche', 'frio', 'vaso', 'coldbrew6 lechefria3', 'hielo pitillo', RO, 'Cold brew con un chorro de leche fría.'),
    b('Cold brew nitro', 'frio', 'vaso', 'nitro7 espumafria1.5', '', AM, 'Con nitrógeno: cremoso, sin leche.'),
    b('Cold brew con espuma fría', 'frio', 'vaso', 'coldbrew7 espumafria2', 'hielo cacao', LA, 'Coronado con espuma fría dulce.'),
    b('Cold brew tónico', 'frio', 'vaso', 'tonica5 coldbrew4', 'hielo limon', LI, 'Burbujas, limón y café frío.'),
    b('Cold brew de naranja', 'frio', 'vaso', 'naranja4 coldbrew5', 'hielo naranja', AZ, 'Cítrico, para media mañana.'),
    b('Cold brew en botella', 'frio', 'botella', 'coldbrew8', '', MI, 'Para llevar a casa.'),
    b('Latte frío', 'frio', 'vaso', 'lechefria6 espresso3', 'hielo pitillo', CE, 'Espresso que cae sobre leche fría.'),
    b('Caramel macchiato frío', 'frio', 'vaso', 'caramelo1 lechefria5 espresso3', 'hielo hilo', NA, 'En capas y con caramelo.'),
    b('Dalgona', 'frio', 'rocas', 'lechefria6 caramelo3', 'hielo cacao', RO, 'Café batido sobre leche fría.'),
    b('Frappé de moca', 'frio', 'vaso', 'chocolate2 nitro2 leche5', 'crema hilo pitillo', R, 'Batido con hielo, chocolate y crema.'),
    b('Affogato', 'frio', 'rocas', 'espresso3 helado5', 'gotas barquillo', VI, 'Helado de vainilla ahogado en espresso.'),
    b('Espresso martini', 'frio', 'coctel', 'licorcafe3 vodka1 nitro4 espuma1', 'granos', CA, 'Espresso, licor de café y vodka.')
  ],
  'Té, matcha y chai': [
    b('Matcha latte', 'caliente', 'taza', 'matcha4 avena4', 'arte', LI, 'Matcha batido con leche de avena.'),
    b('Matcha frío', 'frio', 'vaso', 'avena5 matcha4', 'hielo pitillo', AM, 'En capas, sobre leche de avena.'),
    b('Matcha con fresa', 'frio', 'vaso', 'fresa3 lechefria4 matcha3', 'hielo fresa', RO, 'Fresa, leche y matcha en tres colores.'),
    b('Chai latte', 'caliente', 'tarro', 'chai4 leche4 espuma1', 'polvo rama', NA, 'Té negro con cardamomo, canela y leche.', { loza: '#ffffff' }),
    b('Té con perlas', 'frio', 'vaso', 'chai5 leche4', 'boba hielo pitillo', LA, 'Té con leche y perlas de tapioca.'),
    b('Taro con perlas', 'frio', 'vaso', 'tepapa5 lechefria3', 'boba hielo pitillo', AM, 'Morado, cremoso y con perlas.'),
    b('Té negro frío', 'frio', 'vaso', 'tenegro8', 'hielo limon menta', AG, 'Con limón y menta.'),
    b('Té verde', 'caliente', 'taza', 'teverde7', 'menta', VE, 'Infusión suave con menta fresca.')
  ],
  'Sin café': [
    b('Chocolate caliente', 'caliente', 'tarro', 'chocolate7 leche1', 'malvavisco cacao', R, 'Espeso y con malvaviscos.', { loza: AM }),
    b('Limonada de coco', 'frio', 'vaso', 'limonada2 coco6', 'hielo coco limon', AG, 'Cremosa, ácida y bien fría.'),
    b('Limonada con menta', 'frio', 'vaso', 'limonada8', 'hielo limon menta', VE, 'Recién exprimida.'),
    b('Jamaica fría', 'frio', 'vaso', 'jamaica8', 'hielo limon', CE, 'Infusión fría de flor de Jamaica.'),
    b('Soda de maracuyá', 'frio', 'vaso', 'maracuya4 soda5', 'hielo menta pitillo', MO, 'Pulpa natural con burbujas.'),
    b('Jugo de naranja', 'frio', 'vaso', 'naranja8', 'naranja', AZ, 'Exprimido al momento.'),
    b('Batido de mango', 'frio', 'vaso', 'mango5 yogur3', 'pitillo menta', LA, 'Mango y yogur, sin azúcar añadida.'),
    b('Malteada de fresa', 'frio', 'copa', 'fresa3 helado5', 'crema fresa pitillo', AG, 'Con helado, crema y una fresa.'),
    b('Batido de mora', 'frio', 'copa', 'mora4 yogur4', 'crema bayas', LI, 'Mora y yogur en capas.')
  ],
  'Sándwiches y arepas': [
    s('Jamón y queso', 'molde', 'mostaza jamon queso lechuga', '', AM, 'El clásico, con mostaza suave.'),
    s('Club sándwich', 'molde', 'lechuga pollo tocineta tomate huevo queso', 'palillo', R, 'Pollo, tocineta, huevo y vegetales.'),
    s('Caprese', 'ciabatta', 'pesto mozzarella tomate lechuga', '', VE, 'Mozzarella, tomate y pesto en ciabatta.'),
    s('Pollo al pesto', 'ciabatta', 'lechuga pollo mozzarella pesto tomate', 'palillo', LI, 'Pollo a la plancha con pesto.'),
    s('Bagel de salmón', 'bagel', 'quesocrema pepino salmon cebolla', '', CE, 'Salmón ahumado y queso crema.'),
    s('Bagel de huevo', 'bagel', 'queso huevo tocineta aguacate', '', NA, 'Desayuno completo en una mano.', { cat: 'desayuno' }),
    s('Brioche de huevo', 'brioche', 'queso huevo tocineta', '', RO, 'Suave, tibio y con yema blanda.', { cat: 'desayuno' }),
    s('Hamburguesa de la casa', 'brioche', 'lechuga tomate carne queso cebolla', '', AZ, 'Carne jugosa, queso y cebolla morada.'),
    s('Vegetariano', 'ciabatta', 'quesocrema lechuga pepino tomate aguacate cebolla', '', LA, 'Todo verde y fresco.'),
    s('Arepa de pollo y aguacate', 'arepa', 'pollo aguacate queso', '', MI, 'Arepa rellena, dorada en plancha.'),
    s('Arepa con queso', 'arepa', 'mozzarella queso', '', R, 'Queso que se estira.', { cat: 'desayuno' })
  ],
  'Desayunos': [
    f('Tostada de aguacate', 'tostada', '#7da63a', '', RO, 'Masa madre, aguacate y huevo.'),
    f('Pancakes', 'pancakes', '#c8741b', 'bayas', VE, 'Tres pisos con sirope y frutos rojos.'),
    f('Waffles', 'waffle', '#c8741b', 'bayas azucar', AZ, 'Crujientes, con frutos rojos.'),
    f('Bowl de açaí', 'bowl', '#6d1d5c', 'bayas coco', AM, 'Açaí con granola, banano y frutos rojos.'),
    f('Yogur con granola', 'bowl', '#fff4e2', 'bayas menta', LA, 'Yogur natural, granola y fruta.')
  ],
  'Panadería y dulces': [
    f('Croissant', 'croissant', '#fff4e2', '', AZ, 'De mantequilla, hojaldrado.'),
    f('Croissant de almendra', 'croissant', '#fff4e2', 'almendra azucar', NA, 'Con almendra tostada.'),
    f('Pandebono', 'pandebono', '#fff4e2', '', R, 'Recién salido del horno.'),
    f('Rollo de canela', 'rollo', '#fff4e2', '', VI, 'Con glaseado tibio.'),
    f('Muffin de chocolate', 'muffin', '#4b2012', 'gotas', RO, 'Con gotas de chocolate.'),
    f('Muffin de arándanos', 'muffin', '#f0d9a0', 'bayas azucar', LA, 'Con fruta fresca.'),
    f('Galleta de chocolate', 'galleta', '#4b2012', '', CE, 'Crujiente afuera, suave adentro.'),
    f('Brownie', 'brownie', '#fff4e2', '', AM, 'Denso, con salsa blanca.'),
    f('Brownie de pistacho', 'brownie', '#7da63a', 'pistacho', RO, 'Con crema de pistacho.'),
    f('Cheesecake de mora', 'cheesecake', '#6d1d5c', 'bayas menta', LA, 'Horneado lento.'),
    f('Cheesecake de maracuyá', 'cheesecake', '#ffb703', 'menta', MO, 'Ácido y cremoso.'),
    f('Torta red velvet', 'torta', '#b3122b', 'bayas', AG, 'Tres pisos con crema de queso.'),
    f('Torta de chocolate', 'torta', '#4b2012', 'gotas', RO, 'Para los que no comparten.'),
    f('Torta de zanahoria', 'torta', '#c8741b', 'pistacho', VE, 'Especiada y con frosting.'),
    f('Dona glaseada', 'dona', '#ff7eb0', 'chispas', AG, 'Glaseado de fresa y chispas.'),
    f('Dona de chocolate', 'dona', '#4b2012', 'coco', MI, 'Con coco rallado.'),
    f('Macarons', 'macarons', '#ff7eb0', '', LI, 'Cuatro, de tres sabores.')
  ]
};
let k = 0; for (const g in PLANTILLAS) PLANTILLAS[g] = PLANTILLAS[g].map(i => limpiarItem({ id: 'p' + k++, ...i }));
export const TODAS = Object.values(PLANTILLAS).flat();
export const PAQUETES = {
  especialidad: { n: 'Café de especialidad', d: 'Espresso, filtrados y algo dulce', de: ['Espresso', 'Flat white', 'Latte', 'Capuchino', 'Chemex para dos', 'Filtrado V60', 'Cold brew', 'Croissant de almendra', 'Cheesecake de mora'] },
  frio: { n: 'Barra fría', d: 'Cold brew, matcha y sodas', de: ['Cold brew', 'Cold brew nitro', 'Cold brew tónico', 'Latte frío', 'Matcha con fresa', 'Té con perlas', 'Affogato', 'Soda de maracuyá', 'Galleta de chocolate'] },
  brunch: { n: 'Sándwiches y brunch', d: 'Panes, desayunos y café', de: ['Club sándwich', 'Bagel de salmón', 'Caprese', 'Arepa de pollo y aguacate', 'Pancakes', 'Tostada de aguacate', 'Capuchino', 'Latte frío', 'Jugo de naranja'] },
  vacio: { n: 'Desde cero', d: 'Un latte y lo demás lo eliges tú', de: ['Latte'] }
};
