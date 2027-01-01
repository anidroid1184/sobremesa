# Sobremesa

Menús interactivos en 3D para cafés, con un panel para administrar varias tiendas.

**Ábrela aquí:** https://anidroid1184.github.io/sobremesa/

![Carta de Nube Fría, uno de los cafés de ejemplo](docs/captura.jpg)

## Por qué existe

La carta de un café casi siempre es un PDF o una lista. Sobremesa la convierte en algo que da gusto recorrer: el cliente ve cada bebida y cada plato armarse en 3D antes de pedir. Quien administra varios cafés crea la carta de cada uno desde un solo panel.

## Qué hace

- **Carta:** cada bebida se sirve capa por capa y cada plato se arma solo. "Por dentro" separa los ingredientes y "Descripción" cuenta el origen, las notas de cata y la receta.
- **Administración:** un espacio aparte de la carta, en [`/admin/`](https://anidroid1184.github.io/sobremesa/admin/), con una sección para cada tarea: inicio, mesas, ventas, inventario, menú, mi café, compartir y ajustes.
- **Menú:** todos los productos en una tabla para cambiar precios, marcar agotados y recomendados, ordenar, copiar a otro café y ajustar varios a la vez.
- **Mis cafés:** cada tienda tiene su carta, sus colores, su letra y su enlace.
- **Cuadrícula:** toda la carta a la vista, con categorías y buscador por nombre, ingrediente u origen. Al tocar un plato, vuela hasta el centro y se abre en 3D.
- **Caja:** mesas con su cuenta al lado, cobro con propina, recibo, ventas e inventario de cada café, más un resumen de todas las tiendas.
- **Catálogo:** más de 80 recetas listas (cold brew, matcha, sándwiches, desayunos, dulces) que se editan con libertad.
- **Compartir:** enlace corto y afiche con código QR para las mesas.

## Recorrido

Lo que ve el cliente y lo que ve quien administra:

<table>
<tr>
<td width="50%" valign="top"><img src="docs/carta.jpg" alt="La carta: cuadrícula con categorías y buscador"><br><b>La carta</b><br>Cuadrícula con categorías y buscador.</td>
<td width="50%" valign="top"><img src="docs/plato.jpg" alt="Un plato: se abre en 3D, con su precio y su descripción"><br><b>Un plato</b><br>Se abre en 3D, con su precio y su descripción.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/dentro.jpg" alt="Por dentro: el plato se separa para mostrar sus ingredientes"><br><b>Por dentro</b><br>El plato se separa para mostrar sus ingredientes.</td>
<td width="50%" valign="top"><img src="docs/panel.jpg" alt="Mis cafés: todas las tiendas en un solo lugar"><br><b>Mis cafés</b><br>Todas las tiendas en un solo lugar.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/editor.jpg" alt="Editor: receta, descripción, colores y fondo de un producto"><br><b>Editor</b><br>Receta, descripción, colores y fondo de cada producto, con el modelo al lado.</td>
<td width="50%" valign="top"><img src="docs/caja.jpg" alt="Mesas: el salón y la cuenta de la mesa elegida"><br><b>Mesas</b><br>El salón y la cuenta de la mesa elegida, lado a lado.</td>
</tr>
<tr>
<td width="50%" valign="top"><img src="docs/inicio.jpg" alt="Inicio: ventas del día, mesas abiertas y pendientes"><br><b>Inicio</b><br>Ventas del día, mesas abiertas y lo que falta por hacer.</td>
<td width="50%" valign="top"><img src="docs/menu.jpg" alt="Menú: tabla con precio, disponibilidad y recomendados"><br><b>Menú</b><br>Precios, disponibilidad y cambios en grupo.</td>
</tr>
</table>

## Cómo está hecho

JavaScript puro y three.js, sin compilación. Todos los modelos 3D se generan con código.

| Archivo | Qué hace |
| --- | --- |
| `js/datos.js` | Ingredientes, validación, guardado y enlaces |
| `js/plantillas.js` | Catálogo de recetas |
| `js/modelos.js`, `js/cocina.js` | Vajilla, bebidas, platos y sándwiches en 3D |
| `js/fluido.js` | Simulación del latte de la portada |
| `js/escena.js` | Cámara, carrusel, animaciones y mesa |
| `js/fotos.js` | Fotos de producto a partir de los modelos |
| `js/app.js` | La carta que ve el cliente |
| `js/caja.js` | Mesas, cobro, ventas e inventario |
| `js/admin.js` | Navegación de la administración, tabla del menú y ajustes |
| `js/panel.js` | Mis cafés, editor, catálogo y publicación |

## Instalar y ejecutar

Necesitas [Git](https://git-scm.com) y [Node.js](https://nodejs.org) para el servidor local. No hay dependencias que instalar ni compilación.

```sh
git clone https://github.com/anidroid1184/sobremesa.git
cd sobremesa
npx http-server . -c-1
```

Abre http://localhost:8080. Si no tienes Node, `python3 -m http.server 8080` hace lo mismo.

Hay que abrirla con un servidor: con doble clic en `index.html` el navegador bloquea los módulos. Sin nada más en la dirección se abre la portada, y en `/admin/` la administración; con `?cafe=nube-fria` se abre la carta de ese café, como la ve un cliente.

## Haz tu propia versión

1. Haz un fork de este repositorio en GitHub.
2. En tu copia, abre **Settings > Pages**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`, y guarda.
3. En uno o dos minutos queda en `https://tu-usuario.github.io/sobremesa/`. Desde ahí, cada push a `main` la actualiza.

Los cafés publicados son los archivos de `tiendas/`, y las recetas del catálogo están en `js/plantillas.js`.

## Publicar un café

1. En la administración, abre **Compartir** y descarga el archivo del café.
2. Súbelo a la carpeta [`tiendas/`](tiendas) del repositorio.
3. En uno o dos minutos queda en `https://anidroid1184.github.io/sobremesa/?cafe=nombre-del-cafe`, o en la dirección de tu copia.

Para actualizarlo se sube el archivo de nuevo. El enlace y el QR no cambian.

## Estado y datos

Por ahora todo es frontend. Los cafés, las ventas y el inventario se guardan en el navegador donde se trabaja, y "Descargar copia" los respalda. No hay inicio de sesión ni sincronización entre equipos, así que `/admin/` no es privado: cada quien ve solo los datos de su propio navegador. Dos pestañas del mismo navegador sí se mantienen al día. En `js/caja.js`, las funciones `lee()` y `graba()` son los puntos por donde se conectaría un servidor. El recibo es interno, no una factura electrónica.

Los cafés de ejemplo y sus precios son inventados.

## Planes a futuro

- [ ] Seguir mejorando el diseño de la carta y del panel.
- [ ] Un servidor que guarde los cafés, las ventas y el inventario.
- [ ] Inicio de sesión y sincronización entre equipos.
