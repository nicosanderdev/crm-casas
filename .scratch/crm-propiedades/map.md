# Mapa del CRM local de propiedades

## Destination

Una especificación del CRM personal y local de personas y propiedades, precisa para construirla sin volver a decidir qué es el producto: datos, filtros, etiquetas, vínculos, precios opcionales y un mapa. Construir la app queda fuera de este mapa.

## Notes

- Dominio en [GLOSSARY.md](../../GLOSSARY.md). Cada ticket de conversación consulta las skills grilling y domain-modeling. Cada ticket de investigación consulta la skill research.
- Interfaz en español. React con Vite. Supabase y Postgres en Docker, dos stacks locales (uso y prueba), sin cuenta en la nube. Un solo usuario local con contraseña y sin registro público.
- El mapa es el único componente de terceros.

Producto ya cerrado en el trazado. No reabrir:

- **Vínculo** muchos a muchos con **Rol** (dueño, ocupante, proveedor). Persona y propiedad pueden existir sin vínculo.
- **Cadencia** en la persona. El último contacto es la **Interacción** más reciente. Cada interacción guarda fecha, nota y, si aplica, la vía usada.
- Varias **Vías de contacto** por persona, una principal, de tipo teléfono, email u otro.
- Sin bolsa de atributos clave-valor. Lo que no tiene campo va a notas o a una **Etiqueta**.
- **Dirección** en partes: calle y número, localidad, región, país, referencia.
- El punto del mapa lo marca la persona. Sin punto, la propiedad no se dibuja. La dirección no se envía a un geocodificador. El fondo puede usar teselas públicas.
- Filtros de propiedad: tipo (casa, departamento, terreno u otro); dormitorios y baños por “al menos”; garage, piscina y barbacoa por sí o no.
- **Valor de alquiler** y **Valor de venta** opcionales, cada uno con moneda USD o UYU. El tope de precio se compara solo dentro de la misma moneda.
- La clasificación, incluido el interés (“más interesado”, “menos interesado”), son **Etiquetas** libres en la persona.

## Decisions so far

<!-- the index: one line per closed ticket, enough to judge relevance, then zoom the link for the detail the ticket holds -->

- [Componente de mapa para las propiedades](issues/01-componente-de-mapa.md): el mapa es `pigeon-maps`, con las teselas públicas de OpenStreetMap y sin clave; el CRM guarda el par `[latitud, longitud]` que marca el operador.
- [Dos stacks locales de Supabase](issues/02-dos-stacks-locales-de-supabase.md): CLI `supabase start` en dos directorios, sin cuenta en la nube; uso en el puerto 54321 y prueba en el 54421; datos en `supabase_db_uso` y `supabase_db_prueba`, con claves distintas para que la sesión no cruce.

## Not yet specified

- Qué pasa al borrar o archivar una persona o una propiedad, y qué ocurre con sus vínculos e interacciones.
- Si un rol nuevo lo agrega el usuario en la app, o solo entra al cambiar la especificación.
- Cómo se recorren las pantallas: alta de persona, de propiedad, del vínculo, de una interacción y el mapa.

## Out of scope

- Fotos de las propiedades. Quedó fuera desde el principio.
- Cuenta de Supabase en la nube. Todo es local.
- Respaldo automático. Es otro esfuerzo, cuando el CRM exista.
- Envío de promociones o campañas.
- Exportar CSV, conectar un portal de alquileres y armar un pipeline de venta. El uso comercial es filtrar dentro del CRM.
- Una feature de propuestas, o un nivel de interés distinto de las etiquetas.
- Superficie, año, material, plantas y estado de obra.
- Geocodificador externo.
- Varios usuarios, invitaciones o permisos.
