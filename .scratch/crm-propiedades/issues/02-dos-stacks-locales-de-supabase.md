# Dos stacks locales de Supabase

Type: research
Status: resolved

## Question

¿Cómo se corren, en Docker y sin cuenta en la nube, dos stacks locales y persistentes de Supabase (uso y prueba), cada uno con su Postgres, su API y su Auth?

Hace falta un solo usuario local con email y contraseña, y sin registro público. La spec tiene que poder nombrar el mecanismo, los puertos y dónde vive cada juego de datos.

## Answer

Dos directorios, uno de uso y otro de prueba. En cada uno, `supabase init` y `supabase start`, sin `supabase login` y sin `supabase link`. `project_id` es `uso` y `prueba`. El CLI vigente de esta nota es el tag `v3.6.0`; `init` escribe `supabase/config.jsonc`. Las fuentes están en [la nota de investigación](../research/02-dos-stacks-locales-de-supabase.md).

Puertos que `start` publica. Prueba es el default de la plantilla más 100.

| | uso | prueba |
| --- | --- | --- |
| API (Kong). Auth en `http://127.0.0.1:<puerto>/auth/v1/` | 54321 | 54421 |
| Postgres | 54322 | 54422 |
| Studio. Arranca y no es la interfaz del CRM. | 54323 | 54423 |
| Mailpit | 54324 | 54424 |
| Analytics | 54327 | 54427 |

En prueba también se mueven `db.shadow_port` a 54420, `db.pooler.port` a 54429 e `edge_runtime.inspector_port` a 8183. El pooler queda apagado.

Los datos viven en los volúmenes Docker `supabase_db_uso` y `supabase_db_prueba`. `supabase stop` conserva el volumen de ese directorio. `supabase db reset` y `supabase stop --no-backup` solo tocan ese directorio. Uso no se resetea ni se para con `--no-backup`.

El registro público queda apagado (`auth.enable_signup` = false). La confirmación de correo queda apagada y el login por email sigue habilitado. El usuario de cada stack lo crea quien opera, una vez por stack, con `auth.admin.createUser` (email y contraseña elegidos ahí, `email_confirm: true`). La contraseña no va en `seed.sql`. Tras un reset de prueba se repite la llamada solo en prueba.

Las claves por defecto del CLI son compartidas, así que no se usan. Cada stack tiene su `jwt_secret`, su archivo de firma (`supabase gen signing-key --append`, sin commitearlo y sin copiarlo) y sus claves publishable y secret. La app de uso apunta a `http://127.0.0.1:54321` y a la publishable de uso; la de prueba, a `http://127.0.0.1:54421` y a la publishable de prueba.

El Compose de self-hosting no corre dos stacks: fija `container_name`. `supabase stack` es experimental y no deja los puertos escritos de antemano.
