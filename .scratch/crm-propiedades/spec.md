# CRM local de personas y propiedades

Status: needs-info

## Problem Statement

Quien usa este CRM guarda, en su propia máquina, las personas y las propiedades que le importan, y después no puede responder con lo que tiene anotado: quién cumple qué papel en cada inmueble, dónde queda cada uno, cuándo se habló por última vez y cuáles propiedades encajan con un filtro al estilo de un portal. Hoy ese registro no existe. El repo no tiene aplicación.

## Solution

Un CRM personal y local, en español, para un solo operador. Ahí se registran personas y propiedades, se vinculan con un rol, se anotan vías, cadencia, interacciones y etiquetas, y se filtran las propiedades por tipo, dormitorios, baños, garage, piscina, barbacoa y topes de valor en la misma moneda. El operador marca a mano el punto de cada propiedad y ve en un mapa solo las que tienen punto. Todo corre en la máquina, en dos stacks locales (uso y prueba), con un usuario y contraseña y sin registro público.

## User Stories

1. Como operador del CRM, quiero entrar con el email y la contraseña del único usuario local, para que los datos no queden abiertos en la máquina.
2. Como operador del CRM, quiero que no exista un alta pública de cuentas, para que nadie más pueda crearse un acceso.
3. Como operador del CRM, quiero un stack local de uso y otro de prueba, para que una prueba no toque las propiedades que uso de verdad.
4. Como operador del CRM, quiero que cada stack tenga su propia base, su API y su acceso, para que uso y prueba no compartan datos ni sesión.
5. Como operador del CRM, quiero que los datos de cada stack sigan ahí después de reiniciarlo, para no volver a cargarlos.
6. Como operador del CRM, quiero la interfaz en español, para trabajar en el idioma de estos datos.
7. Como operador del CRM, quiero registrar una propiedad con tipo casa, departamento, terreno u otro, para distinguir qué clase de inmueble es.
8. Como operador del CRM, quiero que el tipo sea obligatorio y uno de esos cuatro, para que el filtro de tipo siempre tenga un valor.
9. Como operador del CRM, quiero guardar la dirección en partes —calle y número, localidad, región, país y referencia—, para leer el lugar escrito sin confundirlo con el punto del mapa.
10. Como operador del CRM, quiero dejar vacía cualquiera de esas partes, para cargar la propiedad aunque la dirección esté incompleta.
11. Como operador del CRM, quiero anotar dormitorios y baños como números, incluido el cero, para filtrarlos y para que un terreno pueda entrar.
12. Como operador del CRM, quiero anotar garage, piscina y barbacoa como sí o no, para filtrar esas comodidades.
13. Como operador del CRM, quiero un valor de alquiler opcional, en USD o en UYU, para guardar el monto solo cuando lo sé.
14. Como operador del CRM, quiero un valor de venta opcional, en USD o en UYU, para guardarlo aparte del alquiler.
15. Como operador del CRM, quiero dejar cualquiera de los dos valores vacío, para que la propiedad exista sin precio.
16. Como operador del CRM, quiero corregir el tipo, la dirección, los dormitorios, los baños, las comodidades, los valores y el punto de una propiedad ya cargada, para mantener los datos al día.
17. Como operador del CRM, quiero ver el listado de propiedades, para recorrer lo cargado.
18. Como operador del CRM, quiero que una propiedad exista sin ninguna persona vinculada, para cargarla antes de saber quién es el dueño.
19. Como operador del CRM, quiero filtrar propiedades por tipo, para ver solo las de la clase que elegí.
20. Como operador del CRM, quiero filtrar dormitorios por “al menos”, para que un mínimo de dos incluya las de tres y las de cuatro.
21. Como operador del CRM, quiero filtrar baños por “al menos”, con el mismo criterio.
22. Como operador del CRM, quiero filtrar garage, piscina y barbacoa por sí o por no, para armar una búsqueda al estilo de un portal.
23. Como operador del CRM, quiero poner un tope de valor de alquiler en una moneda, para ver solo las propiedades que tienen ese valor en esa moneda y no lo superan.
24. Como operador del CRM, quiero poner un tope de valor de venta en una moneda, con el mismo criterio sobre la venta.
25. Como operador del CRM, quiero que un tope en USD no tome montos en UYU, ni al revés, para no mezclar monedas.
26. Como operador del CRM, quiero que una propiedad sin ese valor no cumpla el tope, para no tratar como “hasta tal monto” un valor que no existe.
27. Como operador del CRM, quiero que un tope de alquiler no restrinja el valor de venta, ni al revés, para filtrar cada valor por su lado.
28. Como operador del CRM, quiero dejar un filtro sin elegir, para que ese criterio no restrinja el listado.
29. Como operador del CRM, quiero que los filtros de propiedad que sí elegí se cumplan todos a la vez, para cruzar tipo, cantidades, comodidades y topes.
30. Como operador del CRM, quiero marcar yo el punto de una propiedad, para que la ubicación sea la que yo indico.
31. Como operador del CRM, quiero que ese punto se guarde en el CRM, para no depender de un geocodificador.
32. Como operador del CRM, quiero que la dirección no se envíe a ningún geocodificador, para que los datos del CRM no salgan de la máquina.
33. Como operador del CRM, quiero ver en el mapa todas las propiedades que tienen punto, para ubicarlas juntas.
34. Como operador del CRM, quiero que una propiedad sin punto siga en el listado y no se dibuje en el mapa, para no perder el registro por no haberlo marcado.
35. Como operador del CRM, quiero dejar el punto vacío al corregir la propiedad, para que deje de dibujarse y la propiedad siga existiendo.
36. Como operador del CRM, quiero que el fondo del mapa salga de teselas públicas, para ver el terreno alrededor.
37. Como operador del CRM, quiero que ver el mapa use la red solo para esas teselas, para que el resto de los datos no se suba a un servicio.
38. Como operador del CRM, quiero que el mapa sea el único componente de terceros de la interfaz, para no sumar otros productos externos.
39. Como operador del CRM, quiero varias vías de contacto en una persona, cada una de tipo teléfono, email u otro, para guardar los canales con los que la alcanzo.
40. Como operador del CRM, quiero una persona sin vías, para cargarla antes de tener un teléfono o un email.
41. Como operador del CRM, quiero que, si hay al menos una vía, exactamente una sea la principal, para saber por dónde la alcanzo primero.
42. Como operador del CRM, quiero anotar una cadencia en la persona o dejarla vacía, para recordar el ritmo previsto sin que el CRM lo calcule.
43. Como operador del CRM, quiero que la cadencia no arme avisos ni una próxima fecha, para que siga siendo solo el ritmo anotado.
44. Como operador del CRM, quiero registrar una interacción con fecha y nota, para recordar qué se habló y cuándo.
45. Como operador del CRM, quiero asociar la interacción a una vía de esa misma persona, o dejar la vía vacía, para anotar por dónde fue cuando lo sé.
46. Como operador del CRM, quiero que el último contacto de una persona sea la fecha de su interacción más reciente, para no mantener esa fecha a mano.
47. Como operador del CRM, quiero que una persona sin interacciones no tenga último contacto, para no mostrar una fecha inventada.
48. Como operador del CRM, quiero varias etiquetas libres en una persona, para clasificarla con mis propias palabras.
49. Como operador del CRM, quiero marcar el interés con etiquetas, por ejemplo «más interesado» o «menos interesado», para no tener un campo ni una feature de interés aparte.
50. Como operador del CRM, quiero filtrar personas por una etiqueta, para ver quiénes la tienen.
51. Como operador del CRM, quiero que una persona exista sin propiedades vinculadas, para anotar a alguien antes de relacionarlo con un inmueble.
52. Como operador del CRM, quiero guardar en una etiqueta, o en la nota de una interacción, lo que no tiene campo propio, para no armar una bolsa de atributos clave-valor.
53. Como operador del CRM, quiero vincular una persona y una propiedad con un solo rol, para saber qué papel cumple ahí.
54. Como operador del CRM, quiero que ese rol sea dueño, ocupante o proveedor, para cubrir los papeles de partida.
55. Como operador del CRM, quiero que el rol viva en el vínculo y no en la persona, para que la misma persona sea dueña de un lugar y ocupante de otro.
56. Como operador del CRM, quiero vincular una persona con muchas propiedades, para el caso de quien tiene más de un inmueble.
57. Como operador del CRM, quiero vincular una propiedad con muchas personas, para el caso de un inmueble con más de una persona.
58. Como operador del CRM, quiero ver desde una propiedad las personas vinculadas y el rol de cada una, para saber quién es quién en ese lugar.
59. Como operador del CRM, quiero ver desde una persona las propiedades vinculadas y el rol en cada una, para saber con qué inmuebles se relaciona.
60. Como operador del CRM, quiero corregir una vía, cuál es la principal, la cadencia, la fecha, la nota o la vía de una interacción, el texto de una etiqueta y el rol de un vínculo, para mantener esos datos al día.

## Implementation Decisions

- El producto es un solo operador. El acceso es un usuario local con email y contraseña. No hay pantalla de registro, ni otras cuentas, ni invitaciones, ni permisos.
- Hay dos stacks locales y persistentes, el de uso y el de prueba, cada uno en su directorio. El mecanismo es el CLI de Supabase: `supabase init` y `supabase start`, sin `supabase login` ni `supabase link`. `project_id` es `uso` en un directorio y `prueba` en el otro. Cada stack trae su Postgres, su API y su Auth en Docker. Las imágenes son las que arranca ese CLI.
- Uso publica la API en 54321 (Auth en `http://127.0.0.1:54321/auth/v1/`), Postgres en 54322, Studio en 54323, Mailpit en 54324 y analytics en 54327. Prueba usa esos mismos más 100: 54421, 54422, 54423, 54424 y 54427. En el config de prueba también se mueven `db.shadow_port` a 54420, `db.pooler.port` a 54429 e `edge_runtime.inspector_port` a 8183. El pooler queda apagado. Studio arranca con el stack y no es la interfaz del CRM.
- Los datos de uso viven en el volumen Docker `supabase_db_uso` y los de prueba en `supabase_db_prueba`. `supabase stop` conserva el volumen de ese directorio. `supabase db reset` y `supabase stop --no-backup` solo tocan el directorio en el que se ejecutan. Uso no se resetea ni se para con `--no-backup`.
- El registro público queda apagado. La confirmación de correo queda apagada y el ingreso por email sigue habilitado. No hay alta anónima ni por teléfono. El único usuario de cada stack lo crea quien opera, una vez por stack, con la API admin de Auth: email y contraseña elegidos en esa llamada, correo ya confirmado. La contraseña no va en `seed.sql`. Después de un reset de prueba se vuelve a crear el usuario solo en prueba.
- Las claves por defecto del CLI no se usan: son las mismas en todo proyecto local y un token de un stack valdría en el otro. Cada stack tiene su secreto JWT, su archivo de firma (sin commitearlo y sin copiarlo al otro directorio) y sus claves publishable y secret. La app de uso apunta a `http://127.0.0.1:54321` y a la publishable de uso. La app de prueba apunta a `http://127.0.0.1:54421` y a la publishable de prueba.
- La interfaz es React con Vite, en español. El mapa es el único componente de terceros: el paquete npm `pigeon-maps`. El operador marca el punto a mano y el CRM guarda el par `[latitud, longitud]` que entregan el clic del mapa o el arrastre. La dirección no se geocodifica y no se agrega un geocodificador. El fondo son las teselas públicas por defecto del paquete (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`), sin clave. La atribución de OpenStreetMap queda visible. Al ver el mapa la red se usa solo para esas teselas: no se usa un proveedor que pida clave, ni un cargador que baje otro recurso, ni un icono desde un CDN.
- Una propiedad guarda: tipo obligatorio (casa, departamento, terreno u otro); dirección en cinco partes, cada una vaciable; dormitorios y baños como números, cero permitido; garage, piscina y barbacoa como sí o no; valor de alquiler y valor de venta, cada uno opcional y con su moneda USD o UYU; punto del mapa opcional.
- Los filtros de propiedad vacíos no restringen. Los elegidos se combinan: la propiedad tiene que cumplir todos. Tipo es igualdad. Dormitorios y baños son “al menos”. Garage, piscina y barbacoa son igualdad sobre sí o no. Un tope de alquiler mira solo valores de alquiler de esa moneda; un tope de venta, solo valores de venta de esa moneda. Un valor ausente no cumple un tope. Un tope no arrastra al otro valor.
- El operador puede corregir los datos cerrados de una propiedad, incluidos el punto y dejar el punto vacío. Esta spec no incluye borrar ni archivar.
- Una persona guarda, además de lo que falta decidir sobre su identidad: cadencia vaciable, varias vías, varias etiquetas y sus interacciones. La cadencia es el ritmo que el operador anota. No dispara avisos ni calcula una próxima fecha. El último contacto no se edita: es la fecha de la interacción más reciente, o no existe si no hay interacciones.
- Una vía tiene tipo teléfono, email u otro, y un valor. Con una o más vías, exactamente una es la principal. Sin vías, no hay principal. La primera vía que se carga queda como principal hasta que el operador elija otra.
- Una interacción guarda fecha, nota y, si el operador la indica, una vía de esa misma persona. No guarda una clasificación propia.
- Una etiqueta es un texto libre en la persona. Puede haber varias. El interés es una etiqueta, con ejemplos «más interesado» y «menos interesado», no un campo ni una lista cerrada. Filtrar personas es por una etiqueta: entran las que la tienen.
- No hay bolsa de atributos clave-valor. Lo que no tiene campo va a una etiqueta de la persona o a la nota de una interacción.
- Un vínculo une una persona y una propiedad y tiene un rol: dueño, ocupante o proveedor. La persona y la propiedad pueden existir con cero vínculos. Una persona puede tener muchos vínculos y una propiedad también. Esta spec no dice si el mismo par persona–propiedad admite más de un vínculo.
- Los campos con los que se reconoce a una persona (si el nombre es un solo texto, si tiene notas propias, si entra otro campo fijo) siguen abiertos en «Datos fijos de una persona». El agente no los inventa ni los agrega.
- La búsqueda por texto sigue abierta en «Búsqueda además de los filtros». El agente no agrega un buscador.
- Un rol distinto de dueño, ocupante y proveedor no se crea desde la interfaz. Sumar un rol es cambiar esta spec.
- El recorrido de pantallas (en qué orden se alta una persona, una propiedad, un vínculo, una interacción y el mapa) no está decidido. Cada historia de esta spec tiene que poder hacerse y observarse. El flujo es el mínimo que permite eso. No se diseña un modelo de navegación más allá.
- El seam de prueba es uno: el comportamiento observable de quien usa el CRM contra el stack de prueba. Ahí se mira lo que quedó guardado, lo que devuelve un filtro, si el usuario local entra, si el alta pública no existe, y si una propiedad con punto se marca y una sin punto no aparece en el mapa. La base de prueba y el mapa cumplen ese uso. No hay un segundo seam para la base ni para la biblioteca del mapa.

## Testing Decisions

- Un buen test ejerce el CRM como lo haría el operador, contra el stack de prueba, y afirma el resultado observable. No afirma el texto de las etiquetas de pantalla, el orden de las pantallas, ni los píxeles de las teselas.
- Se prueba el CRM en ese único seam. Entran las reglas ya cerradas: acceso del usuario local y ausencia de alta pública; separación de los datos de prueba respecto del uso; alta y corrección de una propiedad; filtros (tipo, “al menos”, sí o no, tope en la misma moneda, valor ausente, filtros vacíos, combinación); punto presente y ausente; vías con una sola principal; cadencia vacía y sin avisos; último contacto derivado; etiquetas y filtro por una etiqueta; vínculo con rol y existencia sin vínculo.
- No hay pruebas previas en el repo que sirvan de modelo. El primer test de cada comportamiento nace en este seam.
- Las historias de persona, vía, interacción, etiqueta y vínculo se prueban en el mismo seam cuando los campos de identidad de la persona estén escritos en esta spec. Hasta entonces esos tests no se escriben, porque no hay forma acordada de reconocer a la persona.

## Out of Scope

- Fotos de las propiedades.
- Cuenta de Supabase en la nube.
- Respaldo automático.
- Envío de promociones o campañas.
- Exportar CSV, conectar un portal de alquileres y armar un pipeline de venta.
- Una feature de propuestas, o un nivel de interés distinto de las etiquetas.
- Superficie, año, material, plantas y estado de obra.
- Geocodificador externo.
- Varios usuarios, invitaciones o permisos.
- Borrar o archivar una persona, una propiedad, un vínculo, una vía, una interacción o una etiqueta, y qué pasaría con lo que cuelga de ese registro.
- Inventar los campos de identidad de una persona.
- Búsqueda por texto.
- Crear un rol nuevo desde la interfaz.

## Further Notes

- El vocabulario es el del glosario del proyecto: Persona, Propiedad, Valor de alquiler, Valor de venta, Vía de contacto, Interacción, Vínculo, Rol, Cadencia, Etiqueta, Dirección. «Operador del CRM» nombra a la única persona que entra con el usuario local. No es una Persona del registro.
- El seam de este documento es el que se confirmó: uno solo, el uso observable contra el stack de prueba.
- El estado es `needs-info`, no `ready-for-agent`. Falta plegar a esta spec el resultado de «Datos fijos de una persona». «Búsqueda además de los filtros» puede sumar o confirmar la ausencia de búsqueda. Con eso escrito, el estado pasa a `ready-for-agent`. Los resultados de «Componente de mapa para las propiedades» y de «Dos stacks locales de Supabase» ya están en las decisiones de implementación.
- Queda sin decidir, y por eso no está en las historias, si un mismo par persona–propiedad puede tener más de un vínculo.
