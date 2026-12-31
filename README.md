# Sobremesa

Menús interactivos en 3D para cafés, con un panel para administrar varias tiendas.

**Ábrela aquí:** https://anidroid1184.github.io/sobremesa/

## Qué hace

- **Carta:** cada bebida se sirve capa por capa y cada plato se arma solo. "Por dentro" separa los ingredientes y "Descripción" cuenta el origen, las notas de cata y la receta.
- **Mis cafés:** cada tienda tiene su carta, sus colores, su letra y su enlace.
- **Cuadrícula:** toda la carta a la vista, con categorías y buscador por nombre, ingrediente u origen. Al tocar un plato, vuela hasta el centro y se abre en 3D.
- **Caja:** mesas, cuentas, cobro con propina, recibo, ventas e inventario de cada café, más un resumen de todas las tiendas.
- **Catálogo:** más de 80 recetas listas (cold brew, matcha, sándwiches, desayunos, dulces) que se editan con libertad.
- **Compartir:** enlace corto y afiche con código QR para las mesas.

## Cómo está hecho

JavaScript puro y three.js, sin compilación. Todos los modelos 3D se generan con código. Para abrirlo en tu equipo: `npx http-server .`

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
| `js/panel.js` | Mis cafés, editor, catálogo y publicación |

## Publicar un café

1. En el editor, abre **Compartir** y descarga el archivo del café.
2. Súbelo a la carpeta [`tiendas/`](tiendas) de este repositorio.
3. En uno o dos minutos queda en `https://anidroid1184.github.io/sobremesa/?cafe=nombre-del-cafe`.

Para actualizarlo se sube el archivo de nuevo. El enlace y el QR no cambian.

## Estado y datos

Por ahora todo es frontend. Los cafés, las ventas y el inventario se guardan en el navegador donde se trabaja, y "Descargar copia" los respalda. No hay inicio de sesión ni sincronización entre equipos. En `js/caja.js`, las funciones `lee()` y `graba()` son los puntos por donde se conectaría un servidor. El recibo es interno, no una factura electrónica.

Los cafés de ejemplo y sus precios son inventados.
