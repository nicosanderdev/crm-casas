# Componente de mapa

Investigación contra fuentes primarias el 10 de diciembre de 2026. Cada afirmación cita la página que la posee. No se usaron blogs, comparativas ni Stack Overflow como fuente de una afirmación.

## Pregunta

Qué biblioteca de mapas para React con Vite permite marcar un punto a mano, dibujar solo las propiedades que tienen punto, y usar teselas públicas, sin clave de API y sin enviar la dirección a un geocodificador.

Restricciones usadas como pasa o no pasa: un solo stack de mapa; el punto lo marca el operador y la app lo persiste; un registro sin punto no se dibuja; muchas marcas; teselas públicas sin clave; la dirección no sale hacia un geocodificador; al ver el mapa la red solo pide teselas (JS, CSS e imágenes empaquetados por Vite sí valen).

## Veredicto

La instalación que ya cumple las restricciones, sin clave y sin una segunda librería, es el paquete npm `pigeon-maps`. El detalle está en la sección siguiente y el texto para el ticket está en [Recomendación](#recomendación).

| Candidato | Resultado |
| --- | --- |
| `pigeon-maps` 0.22.1 | Pasa con la configuración por defecto del paquete. |
| Leaflet + react-leaflet, docs actuales | No hay una sola versión de Leaflet en esas instrucciones. |
| `leaflet` 1.9.4 + `react-leaflet` 5.0.0 (npm `latest`) | El icono por defecto pide imágenes que un bundler rompe, salvo el arreglo documentado. |
| MapLibre GL JS + `react-map-gl` | El inicio documentado pide un estilo remoto o una clave. Hay un ejemplo de teselas raster que sí limita la red a las teselas. |
| OpenLayers `ol` 10.11.0 | Pasa. El clic no devuelve latitud y longitud hasta convertir o llamar a `useGeographic()`. |
| Mapbox GL y Google Maps | No pasan: piden token o clave. |

## pigeon-maps

Paquete npm `pigeon-maps`. El 10 de diciembre de 2026, `npm view pigeon-maps version` devolvió `0.22.1`, la misma versión que `package.json` en el repositorio (`https://github.com/mariusandra/pigeon-maps`, archivo `package.json`, campo `version`). El README del repositorio enlaza la documentación en `https://pigeon-maps.js.org/`. No es un binding encima de otra librería de mapas: el README se titula «Pigeon Maps - ReactJS maps without external dependencies» y `package.json` declara `dependencies` vacío y `react` como peer.

La página de instalación no nombra Vite ni un archivo CSS. Muestra un componente React. En una app React que ya usa Vite se importa ese componente; esta nota no encontró un paso de Vite distinto de ese import.

### Instalación y render

Documentación, «Installation» (`https://pigeon-maps.js.org/docs/installation`):

```bash
npm install --save pigeon-maps
```

```js
import { Map, Marker } from "pigeon-maps"
```

El ejemplo renderiza `<Map height={300} defaultCenter={[50.879, 4.6997]} defaultZoom={11}>` y un `<Marker anchor={[50.879, 4.6997]} />`. `defaultCenter` y `anchor` son coordenadas que ya tiene la app. La página no muestra una clave ni una llamada de geocodificación.

### Marcador desde coordenadas que la app ya tiene

Documentación, «Marker», opción `anchor` (`https://pigeon-maps.js.org/docs/marker`): «At which coordinates `[lat, lng]` to anchor the marker with the map.»

En el paquete publicado, `src/overlays/Marker.tsx` (jsDelivr del tarball `pigeon-maps@0.22.1`) dibuja un `<svg>` en línea si no hay `children`. No hay atributo `src` ni URL de imagen. El `xmlns` es el espacio de nombres SVG, no una petición. El color por defecto en ese archivo es `#93C0D0`.

Sustituir el SVG por un `<img src="https://...">` sí pediría esa URL al ver el mapa. El ejemplo de «Draggable Overlay» usa `src="pigeon.svg"` como hijo de demostración; no hace falta para el marcador por defecto.

### Clic y arrastre

Documentación, «Map», evento `onClick` (`https://pigeon-maps.js.org/docs/map`): `function ({ event, latLng, pixel })`.

`src/types.ts` del mismo paquete define `Point` como `[number, number]` con la descripción `` `[latitude, longitude]` ``. `onClick` tipea `latLng` como `[number, number]`.

`src/map/Map.tsx`, método `pixelToLatLng`, devuelve `[tile2lat(...), tile2lng(...)]`. `latLngToPixel` trata el primer elemento como latitud (`lat2tile`) y el segundo como longitud (`lng2tile`). El comentario encima de esas funciones apunta a `https://wiki.openstreetmap.org/wiki/Slippy_map_tilenames`. El archivo no usa la palabra WGS84.

El manejador de clic en el mismo archivo llama `this.props.onClick({ event, latLng, pixel })` con ese par.

«Marker» no documenta arrastre. El arrastre está en otro componente del mismo paquete. Documentación, «Draggable Overlay» (`https://pigeon-maps.js.org/docs/draggable`), evento `onDragEnd`: «Called when finished dragging: `(anchor: Point) => void`». El ejemplo hace `onDragEnd={setAnchor}` con el estado inicial `[50.879, 4.6997]`.

`src/overlays/Draggable.tsx` llama `onDragEnd` con el resultado de `pixelToLatLng(...)`, el mismo par `[latitud, longitud]`.

`src/index.tsx` exporta `Map`, `Marker`, `Overlay`, `GeoJson`, `GeoJsonLoader`, `GeoJsonFeature`, `Draggable` y `ZoomControl`. No exporta un geocodificador.

### Muchos marcadores

«Marker» muestra dos `<Marker>` dentro de un mismo `<Map>`. Nada en «Map» ni en «Marker» exige un marcador por cada registro. La app renderiza `<Marker>` solo para las propiedades que ya tienen punto.

### Teselas públicas, sin clave

`src/map/Map.tsx`: `const mapUrl = this.props.provider || osm`, con `import { osm } from '../providers'`.

El módulo publicado `lib/providers.esm.js` de `pigeon-maps@0.22.1` define:

```js
function osm(x, y, z) {
  return "https://tile.openstreetmap.org/" + z + "/" + x + "/" + y + ".png";
}
```

Esa es la URL que exige la política de teselas (sección siguiente). No lleva clave.

El mismo archivo exporta además `maptiler`, `stadiamaps`, `stamenToner` y `stamenTerrain`. `maptiler` concatena `?key=` con un `apiKey`. Esas funciones no son el default. La app no debe pasarlas como `provider`.

«Map», opción `provider`, describe la firma `(x, y, z, dpr) => url` y no dice cuál es el default. El default está en el fuente citado, no en esa página.

### No geocodifica

El README, «Installation», «Map», «Marker», «Overlay» y «Draggable Overlay» no describen geocodificación. Los exports de `src/index.tsx` no incluyen un geocodificador. No hay un plugin de geocodificación nombrado en esas páginas: no se instala ninguno.

`GeoJsonLoader` en `src/overlays/GeoJson.tsx` sí hace `fetch(props.link)`. No es un geocodificador, pero es otra petición en tiempo de ejecución. La app no debe usarlo.

### Red al ver el mapa

Con `<Map>` sin `provider` (o con `osm`) y `<Marker>` sin `children`:

- Las teselas salen de `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. «Map» documenta el componente de tesela por defecto `ImgTile`: un `<img src={tile.url}>` sin otra URL.
- El marcador es el SVG empaquetado en el JS del paquete.
- La atribución es HTML del propio componente, no un recurso remoto.
- En `src/map/Map.tsx` no aparecen las cadenas `analytics`, `telemetry`, `beacon`, `geocod` ni `nominatim`.

No hay CSS de un CDN en la página de instalación. No hay worker ni JSON de estilo.

### Atribución y política de uso

`renderAttribution` en `src/map/Map.tsx` pinta, salvo que se pase `attribution={false}`, un bloque abajo a la derecha (`bottom: 0`, `right: 0`) con:

- el prefijo enlazado «Pigeon» hacia `https://pigeon-maps.js.org/`, luego ` | `, salvo `attributionPrefix={false}`;
- ` © ` + enlace «OpenStreetMap» hacia `https://www.openstreetmap.org/copyright` + ` contributors`.

El texto de atribución de OpenStreetMap que muestra por defecto es `© OpenStreetMap contributors`, con «OpenStreetMap» enlazado a la página de copyright. «Map», opción `attribution`, dice que se puede pasar un nodo React o `false` para ocultarla. Ocultarla incumple la política de teselas.

Política de teselas de `tile.openstreetmap.org`, OpenStreetMap Foundation, `https://operations.osmfoundation.org/policies/tiles/`:

- Sección «1. Correct tile URL»: hay que usar exactamente `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. Otros subdominios pueden retirarse. No usar la URL `http://`.
- «Quick summary» y sección «2. Attribution and licensing»: atribución visible, «Typically: © OpenStreetMap contributors», y un enlace a las Attribution Guidelines. No esconderla bajo la UI, detrás de un interruptor ni fuera de pantalla.
- «Permitted usage»: vista interactiva normal, pidiendo solo las teselas del viewport. No está permitido el bulk download ni el uso offline (sección «4. Prohibited: bulk downloading (“scraping”) and offline use»).
- Sección «3.1 Identification»: en la web el navegador envía su `User-Agent` y se espera un `Referer`. No poner una `Referrer-Policy` que impida enviar el `Referer`. La nota de «3.2 Caching» dice que los navegadores modernos, con la configuración por defecto, ya cumplen los requisitos técnicos de caché e identificación de esa sección.
- Sección «6. Privacy»: no enviar datos personales o confidenciales a los servicios de OSMF. La plantilla de tesela no tiene un campo de dirección. Esta nota no afirma que el viewport sea anónimo: la política no lo dice.
- Sección «7. Changes and enforcement»: no hay SLA; el acceso puede cortarse sin aviso.

La guía de atribución, `https://osmfoundation.org/wiki/Licence/Attribution_Guidelines`, sección «Attribution text»: las formas históricas `© OpenStreetMap contributors` y `© OpenStreetMap` son aceptables, y «OpenStreetMap» debe enlazar a `openstreetmap.org/copyright` si el texto no incluye ya la licencia. Sección «Interactive maps»: el crédito va en una esquina del mapa. La introducción dice que la guía ODbL «does not concern internal uses». Esa frase no anula la política de teselas, que sí exige atribución visible para este servidor.

Un CRM local de un operador, viendo el mapa a mano, encaja en el ejemplo permitido de vista interactiva si solo pide las teselas del viewport, deja la atribución visible y no precarga ni descarga zonas. La política no nombra un CRM. No promete que el servicio siga disponible.

### Licencia

`LICENSE.md` del repositorio y el campo `license` de `package.json`: MIT. Copyright (c) 2016 Marius Andra. El texto concede usar, copiar y modificar el software, con la obligación de conservar el aviso de copyright y el permiso.

## Leaflet y react-leaflet

Hay dos «actuales» y no coinciden.

**Docs del sitio, 10 de diciembre de 2026.** `https://react-leaflet.js.org/docs/start-installation/`, secciones «Leaflet prerequisites» y «Using a package registry». El sitio dice que antes hay que seguir la guía rápida de Leaflet, y luego:

```bash
npm install react@rc react-dom@rc leaflet
npm install react-leaflet@next
```

Ese mismo día el registro npm dio:

- `leaflet` dist-tag `latest`: `1.9.4`. Dist-tag `beta`: `2.0.0-beta.6`.
- `react-leaflet` dist-tag `latest`: `5.0.0`, peer `leaflet` `^1.9.0`, licencia `Hippocratic-2.1`.
- `react-leaflet` dist-tag `next`: `6.0.0-beta.1`, peer `leaflet` exactamente `2.0.0-beta.5` (sin rango), licencia `Hippocratic-2.1`, dependencia `@react-leaflet/core` `^4.0.0-beta.1`.

La guía rápida actual de Leaflet, `https://leafletjs.com/examples/quick-start/`, sección «Using a bundler», instala `leaflet@2.0.0-beta.6` y nombra Vite. El `import` de CSS de esa guía es `import 'leaflet/styles.css'`.

Tres instrucciones distintas fijan tres Leaflet: `1.9.4` si se ejecuta `npm install leaflet`, `2.0.0-beta.6` si se sigue la guía rápida, y `2.0.0-beta.5` si se cumple el peer de `react-leaflet@next`. Esta nota no trata ese trío como un stack instalable. No se comprobó si `2.0.0-beta.5` acepta el API que documenta la referencia de `2.0.0-beta.6`.

La referencia en `https://leafletjs.com/reference` abre diciendo que refleja Leaflet `2.0.0-beta.6`, un prerelease, y que el API puede cambiar antes de `2.0.0`.

Lo que esa guía rápida sí documenta, para Leaflet 2 y no para el peer de react-leaflet 5:

- Vite, CSS `leaflet/styles.css`, y `new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' })`. Dice que Leaflet no trae código de un proveedor concreto y que las teselas de OpenStreetMap sirven para programar, pero que en producción hay que leer la política de teselas.
- Marcador: `new Marker([51.5, -0.09]).addTo(map)`.
- Clic: `map.on('click', onMapClick)` y `e.latlng`. «LatLng» en la referencia: latitud y longitud en grados, propiedades `lat` y `lng`. El CRS por defecto del mapa es `EPSG3857`. La clase `LatLng` no dice «WGS84».
- Arrastre: opción `draggable` (default `false`) y evento `dragend`. `getLatLng()` devuelve la posición geográfica.
- `attributionControl` del mapa, default `true`.
- `TileLayer`, opción `referrerPolicy`, default `'strict-origin-when-cross-origin'`. El texto dice que, para teselas de `tile.openstreetmap.org` o `tile.osm.org`, no hay que cambiar ese valor.

El ejemplo de react-leaflet en `https://react-leaflet.js.org/docs/start-setup/` usa otra URL: `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png`. La política, sección «1. Correct tile URL», pide la URL sin `{s}`. El componente acepta la URL que le pase la app; copiar el ejemplo no cumple la política.

`https://react-leaflet.js.org/docs/example-draggable-marker/` y `https://react-leaflet.js.org/docs/api-components/` («Marker», comportamiento «Evented») documentan `position`, `draggable` y `eventHandlers`, y en `dragend` llaman a `marker.getLatLng()`. Eso es el punto que la app puede guardar. No exige un marcador por cada dato: cada `<Marker>` es un hijo que la app decide renderizar.

**Iconos y red.** Leaflet `1.9.4`, archivo `src/layer/marker/Icon.Default.js` en el tag `v1.9.4`, sigue detectando la ruta de `marker-icon.png` a partir del CSS. El issue `https://github.com/Leaflet/Leaflet/issues/4968` describe el fallo con webpack. La página de plugins, `https://leafletjs.com/plugins.html`, sección del plugin `leaflet-defaulticon-compatibility`, dice que lee los iconos desde el CSS para bundlers que reescriben URL (nombra webpack, no Vite) y que corrige el `#4968`. Ese plugin sería otro paquete.

La guía `https://github.com/Leaflet/Leaflet/blob/main/MIGRATION.md`, sección «5. Delete your default marker icon workaround», dice que en 1.x el arreglo habitual es importar `leaflet/dist/images/marker-icon.png`, `marker-icon-2x.png` y `marker-shadow.png`, y que en 2.0 el marcador por defecto es un SVG en línea y ese arreglo hay que borrarlo. El changelog de `2.0.0-beta.1` en `https://github.com/Leaflet/Leaflet/blob/main/CHANGELOG.md` dice lo mismo: el SVG acaba con el problema del `#4968` y no pide configuración del bundler.

Conclusión para este par: los docs actuales no dan un install único. El par npm `react-leaflet@5.0.0` más `leaflet@1.9.4` solo mantiene la red en teselas si la app aplica el import de PNG documentado en esa guía de migración y no usa ni un CDN de iconos ni la URL con `{s}`. Leaflet `2.0.0-beta.6` por sí solo, sin react-leaflet, sí documenta Vite, la URL de la política y un marcador que no pide imágenes, pero la propia referencia dice que el API puede cambiar, y el binding React publicado no declara esa versión como peer. No se recomienda.

Geocodificación: no está en el núcleo. `https://leafletjs.com/plugins.html`, sección «Geocoding», la define como servicios externos y lista plugins aparte (Leaflet GeoSearch, Leaflet Control Geocoder, y otros). No se instalan.

Licencia de Leaflet `1.9.4`: archivo `LICENSE` del tag `v1.9.4`, BSD 2-Clause, copyright 2010-2023 Volodymyr Agafonkin y 2010-2011 CloudMade. Esta nota no abrió el archivo `LICENSE` del tag `v2.0.0-beta.6`. La licencia de react-leaflet en npm es `Hippocratic-2.1`; no se contrastó el texto completo de esa licencia con este CRM.

## MapLibre GL JS y react-map-gl

`npm view maplibre-gl` el mismo día: `latest` `6.22.0`, licencia `BSD-3-Clause`. `react-map-gl`: `latest` `8.1.3`, licencia `MIT`. `npm view @vis.gl/react-maplibre` devolvió también `8.1.3`, descripción «React components for Maplibre GL JS», peer `maplibre-gl` `>=4.0.0`. La página usada para el binding es la de react-map-gl, que es la que nombra el encargo.

**Inicio que no cumple.** `https://maplibre.org/maplibre-gl-js/docs/`, «Quickstart», crea el mapa con `style: 'https://demotiles.maplibre.org/globe.json'` y carga CSS y JS desde `unpkg.com`. Ese JSON de estilo es una petición distinta de las teselas, y el estilo que apunte ahí puede arrastrar más recursos.

`https://visgl.github.io/react-map-gl/docs/get-started`, «Installation» y «Example», tiene dos installs. El de MapLibre es `npm install react-map-gl maplibre-gl` y el ejemplo importa `Map` desde `react-map-gl/maplibre` con:

```text
mapStyle="https://api.maptiler.com/maps/streets/style.json?key=get_your_own_key"
```

Eso es una clave y un estilo remoto. La misma página, «Styling», dice que el CSS puede importarse desde `maplibre-gl/dist/maplibre-gl.css` o enlazarse desde unpkg. El import del paquete es el que empaqueta Vite. El `<link>` de unpkg no cumple la regla de red.

**Configuración que sí limita la red a las teselas.** `https://maplibre.org/maplibre-gl-js/docs/examples/add-a-raster-tile-source/`, «Add a raster tile source», pasa `style` como objeto, no como URL. La fuente es `type: 'raster'`, `tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png']`, `tileSize: 256`, `attribution: "© OpenStreetMap contributors"`. No hay propiedades `glyphs` ni `sprite`. El ejemplo en sí carga la librería desde unpkg; eso es el HTML de demostración, no la vía npm.

La especificación de estilo, `https://maplibre.org/maplibre-style-spec/root/`, secciones `sprite` y `glyphs`: ambas son opcionales. `glyphs` solo entra si la propiedad está puesta y hay texto con `text-field`. Un estilo raster sin esas claves no las pide. Un estilo vectorial alojado sí.

`https://maplibre.org/maplibre-gl-js/docs/`, «Installation», pestaña Vite: hay que llamar `setWorkerUrl` con un import `maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url`. Eso mete el worker en el bundle. Sin eso, un bundler no resuelve el worker. La guía de migración v5 a v6, `https://maplibre.org/maplibre-gl-js/docs/guides/v5-to-v6-migration-guide/`, sección «`setWorkerUrl()` is bundler-only», dice lo mismo.

Clic: `https://maplibre.org/maplibre-gl-js/docs/API/classes/MapMouseEvent/`, propiedad `lngLat`, «The geographic location on the map of the mouse cursor.» `https://maplibre.org/maplibre-gl-js/docs/API/classes/LngLat/`: longitud y latitud en grados, «based on the WGS84 (EPSG:4326) standard», orden longitud, latitud.

Geocodificador: `https://maplibre.org/maplibre-gl-js/docs/examples/geocode-with-nominatim/`, «Geocode with Nominatim», carga aparte `@maplibre/maplibre-gl-geocoder` y llama a `nominatim.openstreetmap.org`. No está en el mapa por defecto. No se instala.

Conclusión: MapLibre puede cumplir las restricciones solo si no se usa el `style` URL del quickstart ni el ejemplo MapTiler de react-map-gl, el estilo es el objeto raster de ese ejemplo, el CSS y el worker van en el bundle, y no se añade el geocoder. El inicio recomendado en los docs no cumple. Por eso no es la elección.

## OpenLayers

`npm view ol version` devolvió `10.11.0`. Licencia en ese resultado: `BSD-2-Clause`.

`https://openlayers.org/doc/quickstart.html`, «Quick Start» y «Set up a new project»: `npm create ol-app` y un servidor de desarrollo en el puerto 5173. «The script» dice que el ejemplo importa CSS porque usa Vite, y que en una aplicación ya existente se instala con `npm install ol`. No nombra React. No añade otro framework: el mapa se monta sobre un `div`. El script de esa página es `new OSM()` dentro de un `TileLayer`, sin clave.

`src/ol/source/OSM.js` del tag `v10.11.0` (`https://github.com/openlayers/openlayers/blob/v10.11.0/src/ol/source/OSM.js`):

- URL por defecto `https://tile.openstreetmap.org/{z}/{x}/{y}.png`.
- `ATTRIBUTION` es `© ` más un enlace a `https://www.openstreetmap.org/copyright` con el texto OpenStreetMap, más ` contributors.`
- `attributionsCollapsible: false`.
- `referrerPolicy` por defecto `'origin-when-cross-origin'`. La política de teselas prohíbe una política que impida enviar el `Referer`. Este valor envía el origen en peticiones cross-origin; la política no dice que exija la URL completa. Esta nota no lo marca como incumplimiento.

`src/ol/control/defaults.js` del mismo tag: el control de atribución entra por defecto (`attribution` default `true`).

Clic: `https://openlayers.org/en/v10.11.0/apidoc/module-ol_MapBrowserEvent-MapBrowserEvent.html`, miembro `coordinate`: «in the user projection if one is set. Otherwise it will be in the view projection.» El quick start centra la vista en `[0, 0]`, que en ese ejemplo es la proyección de la vista, no un par latitud/longitud.

`https://openlayers.org/en/v10.11.0/apidoc/module-ol_proj.html`:

- `toLonLat`: convierte a longitud y latitud, `[longitud, latitud]`. Si no se pasa proyección, el default es Web Mercator, `EPSG:3857`.
- `useGeographic()`: «Use geographic coordinates (WGS-84 datum) in API methods.»

La app puede guardar el `coordinate` del clic solo después de `toLonLat`, o usar `useGeographic()` para que el API hable en WGS-84. El evento, sin eso, no es latitud/longitud.

Una búsqueda de `geocod` bajo `site:openlayers.org/en/v10.11.0` no devolvió páginas. El quick start no geocodifica. Esta nota no nombra un plugin oficial de geocodificación de OpenLayers porque esa búsqueda no lo mostró. No hay que añadir uno.

El quick start no dibuja marcadores. Esta nota no cita un ejemplo de marcador de OpenLayers. El paquete no exige una marca por registro: el quick start crea el mapa sin ninguna. Para no pedir iconos a un CDN haría falta un estilo sin URL de imagen (la página de iconos no se abrió). Se deja como hueco: no se verificó aquí el ejemplo oficial de icono.

OpenLayers cumple teselas, atribución, Vite y ausencia de clave. Se deja atrás frente a pigeon-maps porque el clic no es el par que la app quiere guardar y porque el quick start no es un componente React.

## Mapbox GL y Google Maps

No pasan la regla de no usar clave.

Mapbox GL JS, `https://docs.mapbox.com/mapbox-gl-js/example/simple-map/`, «Display a map on a webpage»: «The string value for `accessToken` should be a valid access token from a Mapbox user account.» El ejemplo trae `accessToken: 'YOUR_MAPBOX_ACCESS_TOKEN'` y dice que el fragmento no funciona hasta sustituirlo por un token de `https://account.mapbox.com`. También carga CSS y JS desde `api.mapbox.com`. `npm view mapbox-gl version` devolvió `3.37.0`.

react-map-gl, misma página «Get Started», ejemplo Mapbox: prop `mapboxAccessToken` y `mapStyle="mapbox://styles/mapbox/streets-v9"`.

Google Maps JavaScript API, `https://developers.google.com/maps/documentation/javascript/get-api-key`, «Set up the Maps JavaScript API» y «Get an API key for use with Maps JavaScript API»: hace falta una clave, y el ejemplo de «Make an API request» carga `https://maps.googleapis.com/maps/api/js?key=API_KEY&libraries=maps`. Hay una Maps Demo Key para prototipos; sigue siendo una clave, y la página dice que no es para producción. No cumple.

## Recomendación

Usar solo el paquete npm `pigeon-maps`. El 10 de diciembre de 2026 la versión `latest` del registro es `0.22.1`. Es el paquete del propio proyecto, repositorio `https://github.com/mariusandra/pigeon-maps`, instalación en `https://pigeon-maps.js.org/docs/installation` (sección «Installation»): `npm install --save pigeon-maps` e `import { Map, Marker, Draggable } from "pigeon-maps"`. No lleva otra librería de mapas ni un binding aparte. La página de instalación no nombra Vite; en la app React que ya usa Vite el import basta, y no hay CSS de terceros que cargar.

Teselas: no pasar `provider`. `Map` usa la función `osm` del paquete, y el archivo publicado `lib/providers.esm.js` de `pigeon-maps@0.22.1` devuelve `https://tile.openstreetmap.org/{z}/{x}/{y}.png`. Esa es la URL exacta de la política `https://operations.osmfoundation.org/policies/tiles/`, sección «1. Correct tile URL». No lleva clave.

Atribución que la política pide, sección «2. Attribution and licensing»: visible en el mapa, forma típica `© OpenStreetMap contributors`. La guía `https://osmfoundation.org/wiki/Licence/Attribution_Guidelines`, «Attribution text», acepta esa forma histórica y pide que «OpenStreetMap» enlace a `https://www.openstreetmap.org/copyright`. El componente ya lo pinta abajo a la derecha, con el prefijo `Pigeon | `. No pasar `attribution={false}`.

Coordenadas que guarda la app: el par `[latitud, longitud]` en grados. `onClick` lo entrega en `latLng`. `Draggable` lo entrega en `onDragEnd`. `src/types.ts` describe `Point` como `[latitude, longitude]`. El fuente no dice «WGS84». El orden es latitud primero, no el orden GeoJSON.

La app no debe añadir: un geocodificador (el paquete no trae uno y los docs leídos no nombran un plugin), una clave de API, una URL de icono en un CDN (el marcador por defecto es un SVG dentro del JS), `GeoJsonLoader` (hace `fetch` de `link`), ni los providers `maptiler` (exige clave), `stamenToner`, `stamenTerrain` o `stadiamaps`.

Cumple todas las restricciones cerradas. La política de teselas no garantiza que el servicio siga en pie: es best-effort y puede cortarse.
