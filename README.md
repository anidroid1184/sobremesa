# Sobremesa

Creador de menús interactivos en 3D para cafés.

- **Portada**: un latte que se revuelve con el dedo (simulación de fluidos en la GPU).
- **Carta**: cada bebida se sirve capa por capa y cada plato se arma solo. "Ver por dentro" separa los ingredientes.
- **Mesa**: lo que eliges aparece servido en una mesa 3D, con el total.
- **Editor**: ingredientes, cantidades, vajilla, toques y colores, con vista en vivo. El menú se guarda en el navegador y se comparte completo dentro de un enlace.

Todos los modelos 3D se generan con código en `js/modelos.js`. JavaScript puro y three.js, sin compilación.

## Abrirlo

    npx http-server .

| Archivo | Qué hace |
| --- | --- |
| `js/datos.js` | Ingredientes, menú de ejemplo, validación y enlace para compartir |
| `js/modelos.js` | Vajilla, líquidos, platos y toques |
| `js/fluido.js` | Simulación del latte |
| `js/escena.js` | Cámara, carrusel, animaciones y mesa |
| `js/app.js` | Interfaz y editor |

Los platos y precios del menú de ejemplo son inventados.
