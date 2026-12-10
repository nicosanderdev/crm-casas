# Componente de mapa para las propiedades

Type: research
Status: resolved

## Question

¿Qué biblioteca de mapas para React con Vite permite marcar un punto a mano, mostrar todas las propiedades que tienen punto, y dibujar el fondo con teselas públicas, sin clave de API y sin enviar la dirección a un geocodificador?

Restricciones ya cerradas: el mapa es el único componente de terceros; el punto lo guarda la app; sin punto la propiedad existe y no se dibuja; ver el mapa puede pedir red solo para las teselas.

## Answer

El mapa es el paquete npm `pigeon-maps` (versión `0.22.1` en el registro el 10 de diciembre de 2026). No envuelve otra librería de mapas. Las fuentes están en [la nota de investigación](../research/01-componente-de-mapa.md).

- El fondo es el proveedor por defecto del paquete: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, sin clave.
- La atribución queda visible en el mapa (`© OpenStreetMap contributors`, con «OpenStreetMap» enlazado a `https://www.openstreetmap.org/copyright`). No se pasa `attribution={false}`.
- El CRM guarda el par `[latitud, longitud]` en grados. El clic del mapa lo entrega en `latLng`; el arrastre, en `onDragEnd` de `Draggable`.
- Se dibuja un marcador solo por cada propiedad que ya tiene punto.
- No se agrega un geocodificador, una clave, un icono servido desde un CDN, `GeoJsonLoader`, ni los providers `maptiler`, `stamenToner`, `stamenTerrain` o `stadiamaps`.

Leaflet con react-leaflet queda afuera: los docs actuales no fijan una sola versión instalable. MapLibre puede limitar la red a las teselas solo con un estilo raster armado a mano; el inicio documentado pide un estilo remoto o una clave. OpenLayers no entrega latitud y longitud en el clic sin una conversión, y no es un componente React. Mapbox y Google Maps piden clave.

La política de teselas de OpenStreetMap admite la vista interactiva de un operador y no garantiza que el servicio siga disponible.
