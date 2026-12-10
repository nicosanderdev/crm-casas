# Dos stacks locales de Supabase

Investigación contra fuentes primarias el 10 de diciembre de 2026. Cada afirmación cita la página o el archivo que la posee. No se usaron blogs, comparativas ni Stack Overflow como fuente de una afirmación. No se ejecutó `supabase start` ni Docker.

## Pregunta

Cómo correr, en Docker y sin cuenta en la nube, dos stacks locales y persistentes de Supabase (uso y prueba), cada uno con su Postgres, su API y su Auth. Un solo usuario local con email y contraseña, sin registro público. La spec tiene que poder nombrar el mecanismo, los puertos y dónde vive cada juego de datos.

## Veredicto

El mecanismo que cumple las restricciones es el CLI local, con `supabase init` y `supabase start`, en dos directorios. Cada directorio tiene su propio archivo de config y su propio `project_id`. Uso se queda con los puertos que la plantilla de `init` escribe. Prueba usa esos mismos números más 100. Las claves por defecto del CLI son compartidas: hay que sustituirlas, o un token de prueba vale en uso.

| Candidato | Resultado |
| --- | --- |
| CLI, `supabase init` / `supabase start`, dos directorios, puertos y claves distintos | Pasa, con las claves sustituidas. |
| CLI con las claves por defecto del código | No pasa: el secreto JWT, la clave de firma y las claves opacas son las mismas para todos los proyectos locales. |
| `supabase stack` experimental | No pasa como spec que nombra puertos de antemano. Los asigna de un rango y la guía dice que no se cubren con la promesa de compatibilidad. |
| Docker Compose oficial de self-hosting, tag `self-hosted/v0.8.6` | No pasa para dos stacks a la vez: el compose fija el nombre de proyecto y los `container_name`. |

## Qué se tomó como vigente

Para lo que `supabase init` escribe y lo que `supabase start` publica en el host, manda el tag `v3.6.0` de `supabase/cli`, publicado el 2026-12-10. La página del release es `https://github.com/supabase/cli/releases/tag/v3.6.0` y el cuerpo empieza por «Supabase CLI v3.6.0 — 2026-12-10».

Las páginas de docs citadas más abajo tienen estas fechas en el propio documento, cuando la captura las muestra:

- «Supabase CLI», `https://supabase.com/docs/guides/local-development/cli/getting-started`: Updated Dec 3, 2026.
- «Running multiple local projects», `https://supabase.com/docs/guides/local-development/running-multiple-local-projects`: Updated Dec 8, 2026.
- «Self-Hosting with Docker», `https://supabase.com/docs/guides/self-hosting/docker`: Updated Dec 9, 2026.
- «Supabase CLI config», `https://supabase.com/docs/guides/local-development/cli/config`: la captura no muestra una línea «Updated».

Donde esa página de config y la plantilla del tag no dicen lo mismo, esta nota sigue la plantilla y el esquema del tag, y lo marca en el sitio. Tres desacuerdos concretos:

1. La página de config, «Database Config», `db.major_version`, pone el default en 15. La plantilla de `init` en `apps/cli/src/shared/init/project-init.templates.ts` del tag escribe `"major_version": 17`.
2. La página de config todavía documenta `auth.email.enable_signup`. La guía «Migrating to Supabase CLI v3» (`https://supabase.com/docs/guides/local-development/cli/migrating-to-v3`, sección «Deprecated in v3») dice que `enable_signup` dentro de `[auth.email]` y `[auth.sms]` está deprecada y que el nombre nuevo es `enabled`. El esquema del tag, `packages/config/src/core/lib/cli-config/auth/email.ts`, tiene las dos claves. El spec del contenedor GoTrue en el mismo tag lee `email.enable_signup`, no `enabled`. El detalle está en [Registro público y confirmación](#registro-público-y-confirmación).
3. La página de config no lista `auth.jwt_secret`, `auth.signing_keys_path`, `auth.publishable_key`, `auth.anon_key`, `auth.secret_key` ni `auth.service_role_key`. Esas claves están en `packages/config/src/core/lib/cli-config/auth/index.ts` del tag.

`supabase init` en este tag escribe `supabase/config.jsonc`, no `config.toml`. Lo dice la guía «Supabase CLI», sección «Run a local Supabase project»: el comando crea un directorio `supabase` con `config.jsonc`, no inicia sesión y no enlaza un proyecto de la plataforma. La misma sección dice que `supabase config convert --to toml` pasa a `config.toml`. La página «Config file formats» (`https://supabase.com/docs/guides/local-development/cli/config-formats`) dice que un proyecto que ya tiene `config.toml` sigue funcionando, y que `config.json` o `config.jsonc` tienen prioridad sobre `config.toml`. Las claves son las mismas en los dos formatos; lo dice la primera frase de «Supabase CLI config».

## Un stack local, sin cuenta

La guía «Supabase CLI», «Run a local Supabase project», dice que el stack corre en contenedores Docker y que en Windows se instala Docker Desktop. El orden es `supabase init` y después `supabase start`, en el mismo directorio. `init` «doesn't sign you in or connect the directory to a project on the Supabase Platform». La sección «Connect to a hosted project» dice que nada llega a un proyecto alojado hasta que se inicia sesión en el CLI y se enlaza el directorio. `supabase start` no está en esa sección.

La referencia del CLI, `https://supabase.com/docs/reference/cli/supabase-start`, sección `supabase start`, dice que el comando arranca el stack local y que exige la config del directorio (`config.jsonc`, `config.json` o `config.toml`). No lista un token ni `supabase login` entre los requisitos. `supabase login`, en la misma referencia, es el comando que guarda un access token para las Management APIs. En el tag, `apps/cli/src/commands/start/start.gates.ts` no comprueba login: decide qué servicios arrancan según `enabled` y `--exclude`.

Con la config por defecto de la plantilla, `start` publica estos procesos como contenedores distintos. Los nombres salen de `serviceContainerName` en `apps/cli/src/command-internal/docker-ids.ts`: `supabase_<sufijo>_<project_id>`.

| Qué pide la restricción | Contenedor | Cómo se llega desde el host |
| --- | --- | --- |
| Postgres | `supabase_db_<project_id>` | `db.port` publicado a `5432` dentro del contenedor. `apps/cli/src/command-internal/db-bootstrap/postgres.service.ts`, `buildPostgresStartContainerSpec`. |
| API | `supabase_kong_<project_id>` | `api.port` publicado a `8000` (o `8443` si `api.tls.enabled`). `apps/cli/src/commands/start/services/kong.service.ts`. El comentario del archivo dice que Kong es la puerta de enlace y que no tiene flag `enabled` propio. |
| Auth (GoTrue) | `supabase_auth_<project_id>` | Sin puerto de host. El spec solo hace `exposedPorts` del `9999`. `apps/cli/src/commands/start/services/gotrue.service.ts`. La guía «Supabase CLI», «Access your project's services», da Auth como `http://localhost:54321/auth/v1/` en la URL del API. |

`start.gates.ts` arranca Postgres siempre, Kong salvo `--exclude kong`, y GoTrue si `auth.enabled` y no está excluido. La plantilla pone `auth.enabled` y `api.enabled` en true.

La guía también dice que el entorno local incluye Supabase Studio. Studio no forma parte de la interfaz del CRM. El puerto está en la tabla de abajo.

La referencia de `supabase start` dice que conviene tener al menos 7 GB de RAM para arrancar todos los servicios. Esa frase es para un stack. La documentación no da una cifra para dos stacks a la vez.

## Por qué no los otros dos caminos

### `supabase stack` experimental

«Running multiple local projects», primer párrafo y la caja «Experimental»: los comandos `supabase stack` sirven para más de un proyecto local en una máquina, y «Their flags and output can change between releases, and the CLI compatibility promise doesn't cover them».

La misma página, «How local projects stay isolated»: con los puertos por defecto, `supabase start` corre un proyecto local por máquina porque todos los config piden los mismos puertos. Los comandos `stack` asignan puertos del rango 20000 a 32767 y los conservan entre rearranques. «Ports written in your config file are used as written». «don't assume the defaults from the CLI documentation».

Eso no le da a la spec una tabla de puertos antes del primer arranque. Los puertos salen de `supabase status` después. La página también dice que `supabase stop --no-backup` no existe en este modo: borrar datos es `supabase stack destroy`. En el tag, `packages/stack/src/storage/DockerDatabaseStorage.ts` nombra un volumen compartido `supabase-db-<32 hex del state digest>` y mete los datos de cada stack en un subpath `instance-<stackId>-<instanceId>/data`. La guía dice que, si los datos están en un volumen Docker, otros proyectos locales comparten ese volumen y que no hay que borrar el volumen entero.

La identidad de ese modo es directorio, rama de git y `--stack`, no `project_id`. Lo dice la página de config, `project_id`, y la guía de varios proyectos. Una rama distinta crea otro stack. Esta nota no lo recomienda.

### Docker Compose de self-hosting

«Self-Hosting with Docker» es otro camino soportado, distinto del CLI. La instalación manual que documenta clona el tag `self-hosted/v0.8.6`. El quick start con `setup.sh` es solo Linux. La instalación manual vale en cualquier OS con git. No pide cuenta en la nube.

El `docker-compose.yml` de ese tag (`https://github.com/supabase/supabase/blob/self-hosted/v0.8.6/docker/docker-compose.yml`) empieza con `name: supabase` y fija `container_name`, entre otros `supabase-db`, `supabase-auth`, `supabase-envoy` y `supabase-studio`. Dos copias en dos directorios piden los mismos nombres de contenedor en el mismo daemon. La página no documenta quitar esos nombres ni correr dos stacks a la vez.

Los puertos de host que ese compose publica, con los defaults de `.env.example` del mismo tag:

- API, Envoy: `${API_GW_HTTP_PORT:-${KONG_HTTP_PORT:-8000}}:8000`. `.env.example` pone `API_GW_HTTP_PORT=8000`. La guía, «Configure Supabase URLs», dice que la puerta por defecto es Envoy en el puerto 8000. Kong queda como override.
- Postgres y pooler: `${POSTGRES_PORT}:5432` y `${POOLER_PROXY_PORT_TRANSACTION}:6543`. `.env.example` pone `POSTGRES_PORT=5432` y `POOLER_PROXY_PORT_TRANSACTION=6543`.

Los datos de Postgres son el bind `./volumes/db/data:/var/lib/postgresql/data`. La guía, «Uninstalling», dice que `sh reset.sh` borra ese directorio y `volumes/storage`, y que `docker compose down -v` quita los volúmenes de Docker. `sh run.sh stop` para el stack; la tabla de «Managing the stack» no dice que stop borre datos.

`.env.example` trae un `JWT_SECRET` y un `ANON_KEY` de demostración, los dos iguales para quien no los cambie, y `DISABLE_SIGNUP=false` y `ENABLE_EMAIL_AUTOCONFIRM=false`. La guía, «Configuring and securing Supabase», dice que no hay que arrancar con esos defaults y que `utils/generate-keys.sh` escribe secretos en `.env`. Aun generando claves por directorio, los `container_name` fijos impiden el segundo stack. Por eso este camino se descarta.

La misma guía, «Architecture», dice una frase de licencias: si la herramienta ya existe con licencia MIT, Apache 2, PostgreSQL o equivalente, Supabase la usa. Esta nota no fue a buscar más textos de licencia.

## Dos directorios y `project_id`

Hacen falta dos directorios. En cada uno, `supabase init`. La página de config, `project_id`, dice que la cadena distingue proyectos en el mismo host y que, si no se pone, `init` usa el nombre del directorio de trabajo. En el tag, `sanitizeProjectId` (`apps/cli/src/shared/config/project-id.ts`) deja `uso` y `prueba` iguales: solo cambia caracteres fuera de `[a-zA-Z0-9_.-]`, quita un prefijo `_.-` y corta a 40.

Hay que escribirlos igual:

- directorio de uso: `project_id` = `uso`
- directorio de prueba: `project_id` = `prueba`

`docker-ids.ts` arma con eso el contenedor `supabase_db_uso` o `supabase_db_prueba`, la red `supabase_network_<project_id>` y el resto de `supabase_<sufijo>_<project_id>`. El sufijo de Mailpit sigue siendo `inbucket`: lo dice `mailpit.service.ts`.

Si los dos `project_id` fueran iguales, los nombres de contenedor y el volumen de Postgres serían los mismos. La guía de varios proyectos dice que el segundo `start` con los puertos por defecto falla por conflicto de puertos. Puertos distintos no bastan si el `project_id` es el mismo, porque el nombre del contenedor choca antes.

No hace falta `supabase login` ni `supabase link`. Enlazar es la sección «Connect to a hosted project», y es lo que esta spec no debe hacer.

## Puertos

La plantilla de `init` en el tag escribe estos puertos sin comentar. `supabase start` publica en el host solo los de la primera tabla, con los servicios que la plantilla deja encendidos (`pooler.enabled` es false; `analytics.enabled`, `studio.enabled` y `local_smtp.enabled` son true).

| Clave | Default de la plantilla | ¿Lo publica `supabase start`? | Dónde está en el tag |
| --- | --- | --- | --- |
| `api.port` | 54321 | Sí. Kong, contenedor 8000. REST, Auth, Storage y Functions cuelgan de esta URL. | `kong.service.ts` |
| `db.port` | 54322 | Sí. Postgres, contenedor 5432. | `postgres.service.ts` |
| `studio.port` | 54323 | Sí. Studio, contenedor 3000. | `studio.service.ts` |
| `local_smtp.port` | 54324 | Sí. Mailpit, contenedor 8025. | `mailpit.service.ts`: «always published as 8025/tcp» |
| `analytics.port` | 54327 | Sí. Logflare, contenedor 4000. | `logflare.service.ts` |

Estos están en la plantilla o en la página de config y `start` no los publica con la plantilla tal cual:

| Clave | Número | Por qué no sale al host en un `start` por defecto |
| --- | --- | --- |
| `db.shadow_port` | 54320 | La plantilla lo escribe. El contenedor shadow de `postgres.service.ts` es efímero (`autoRemove`, sin volumen) y publica ese puerto. `start` no es quien lo deja corriendo: el comentario del spec lo ata al shadow de diff. |
| `db.pooler.port` | 54329 | La plantilla lo escribe y pone `pooler.enabled` en false. `start.gates.ts` solo arranca Supavisor si `db.pooler.enabled`. `supavisor.service.ts` publicaría ese puerto al 6543 en modo `transaction` (el default de la plantilla) o al 5432 en modo `session`. |
| `local_smtp.smtp_port` | 54325 | En la plantilla está comentado. La página de config, `local_smtp.smtp_port`, da 54325. `mailpit.service.ts` lo publica a `1025` solo si está definido y no es 0. |
| `local_smtp.pop3_port` | 54326 | Igual, comentado en la plantilla. La página de config da 54326. Se publica a `1110` solo si está definido y no es 0. |
| `edge_runtime.inspector_port` | 8083 | La plantilla lo escribe. `edge-runtime.service.ts` dice: «only published when inspectMode is set, which start never does». |
| `analytics.vector_port` | 54328 | Está en la página de config, `analytics.vector_port`. No está en la plantilla de `init`. `vector.service.ts` no pone `ports` en el spec del contenedor. El healthcheck interno usa `127.0.0.1:9001`. |

La guía «Supabase CLI», «Access your project's services», imprime Studio en `http://127.0.0.1:54323`, Mailpit en `http://127.0.0.1:54324`, Project URL en `http://127.0.0.1:54321` y Postgres en `postgresql://postgres:postgres@127.0.0.1:54322/postgres`. Esos cuatro coinciden con la plantilla. La página no imprime el puerto de analytics.

La suma de abajo es el default de la plantilla más 100. 100 separa el bloque 54320–54329 de uso del de prueba, y 8083+100 no cae en ese bloque. La documentación no propone el 100: es la aritmética para que los números que sí están escritos no se pisen.

Uso, los que `start` publica:

| Servicio | Puerto |
| --- | --- |
| API (Kong), y por esa URL Auth en `/auth/v1/` | 54321 |
| Postgres | 54322 |
| Studio | 54323 |
| Mailpit | 54324 |
| Analytics | 54327 |

Prueba, las mismas claves, más 100:

| Servicio | Puerto |
| --- | --- |
| API | 54421 |
| Postgres | 54422 |
| Studio | 54423 |
| Mailpit | 54424 |
| Analytics | 54427 |

En el config de prueba hay que mover también los que `start` no publica, para que un `db diff` o encender el pooler no tome el puerto de uso: `db.shadow_port` 54420, `db.pooler.port` 54429, `edge_runtime.inspector_port` 8183. `smtp_port` y `pop3_port` se quedan comentados. Si alguien los descomenta, 54425 y 54426. `analytics.vector_port`, si se escribe, 54428. El código de v3.6.0 no lo publica.

La página de config dice que, después de editar, hay que `supabase stop` y luego `supabase start`.

## Dónde vive cada juego de datos

`postgres.service.ts` monta el volumen con el nombre del contenedor:

`supabase_db_<project_id>:/var/lib/postgresql/data`

- uso: volumen Docker `supabase_db_uso`, contenedor `supabase_db_uso`
- prueba: volumen Docker `supabase_db_prueba`, contenedor `supabase_db_prueba`

No es un bind a un directorio del repo. El shadow no tiene ese bind: su spec pone `binds: []`.

La guía «Supabase CLI», «Stop local services»: «Stopping doesn't reset your local database», y el comando es `supabase stop`. La referencia, `supabase stop`: «All Docker resources are maintained across restarts. Use `--no-backup` flag to reset your local development data between restarts.» El flag `--no-backup` dice «Deletes all data volumes after stopping.» `--all` para todos los proyectos, y «Use with caution with `--no-backup` as it will delete all supabase local projects data.»

En el tag, `apps/cli/src/commands/stop/stop.handler.ts` borra volúmenes solo si va `--no-backup`. El filtro es la etiqueta `com.supabase.cli.project` más el `project_id` de ese directorio, salvo `--all`, que usa la etiqueta sin valor. `docker-ids.ts` dice que esa etiqueta la llevan los contenedores, volúmenes y redes que crea `start`. Un `supabase stop` en el directorio de uso no nombra el `project_id` de prueba. `supabase stop --all --no-backup` sí barre los dos.

La referencia, `supabase db reset`: exige que el stack local esté arrancado, recrea el contenedor Postgres local, aplica `supabase/migrations` y, si existe, `supabase/seed.sql`. «Any other data or schema changes made during local development will be discarded.» El reset local no pide confirmación. No menciona el volumen de otro `project_id`. El contenedor que recrea es el de ese directorio, `supabase_db_<project_id>`.

Uso se rearranca con `supabase stop` y `supabase start` en su directorio, sin `--no-backup` y sin `db reset`. Prueba se vacía con `supabase db reset` en su directorio, con ese stack ya arrancado. Eso no toca `supabase_db_uso`.

La guía «Update the Supabase CLI», en la página del CLI, avisa que `supabase stop --no-backup` borra el esquema y los datos locales. El ejemplo de esa sección es para cambiar de versión del CLI, no para el día a día de uso.

## Registro público y confirmación

El esquema, `auth/index.ts`, describe `auth.enable_signup` así: «Allow/disallow new user signups to your project. Existing users can still sign in.» El default es true. `gotrue.service.ts` lo pasa como `GOTRUE_DISABLE_SIGNUP` con el booleano invertido. `false` en la config deja el registro apagado y, según esa descripción, quien ya existe puede entrar.

`auth.email.enable_confirmations`, en el esquema y en la página de config, default false: «If enabled, users need to confirm their email address before signing in.» `gotrue.service.ts` pone `GOTRUE_MAILER_AUTOCONFIRM` al inverso. Con el default, autoconfirm queda en true: no hay ida y vuelta de correo para poder entrar. La guía «Test auth flows» (`https://supabase.com/docs/guides/auth/testing-auth-flows`, «Test email flows locally») dice lo mismo: la confirmación está apagada en local y encendida en proyectos alojados, así que el registro local no manda correo. Para probar el correo hay que poner `auth.email.enable_confirmations` en true y rearrancar.

La guía «Email templates» (`https://supabase.com/docs/guides/auth/auth-email-templates`) dice que, con las confirmaciones apagadas, el usuario queda confirmado al registrarse y no se envía correo.

`auth.email.enabled` es la clave nueva. El esquema dice que en false no se puede ni registrar ni entrar con email, y que para cortar solo el registro hay que usar `auth.enable_signup = false`. La guía de migración a v3 dice lo mismo, y añade que `enabled = false` también impide entrar a quien ya existe. El contenedor de v3.6.0 no lee `email.enabled`. Lee `email.enable_signup`, que en el esquema sigue existiendo, marcada «Deprecated: use `auth.email.enabled` instead», con default true, y la copia a `GOTRUE_EXTERNAL_EMAIL_ENABLED`.

Para que el usuario entre con email y nadie más se registre, la config que el contenedor de este tag realmente aplica es:

- `auth.enable_signup = false`
- `auth.email.enable_signup = true` (es el default; hace falta que siga en true)
- `auth.email.enable_confirmations = false` (es el default)
- `auth.email.enabled = true`, que es lo que escribe la plantilla. No ponerlo en false: el esquema dice que eso corta también el login, aunque este release del contenedor no lea esa clave.

El teléfono: `gotrue.service.ts` pone `GOTRUE_EXTERNAL_PHONE_ENABLED` desde `auth.sms.enable_signup`, no desde `sms.enabled`. La plantilla escribe `sms.enabled` en false y no escribe `sms.enable_signup`. Esta nota no abrió `sms.ts`. Para alinear el contenedor con «el teléfono está apagado», la spec pone `auth.sms.enable_signup = false`. El corte de cuentas nuevas sigue siendo `auth.enable_signup = false`, que es el que llega a `GOTRUE_DISABLE_SIGNUP`.

`auth.enable_anonymous_sign_ins` default false, en la página de config y en el esquema. El contenedor lo copia a `GOTRUE_EXTERNAL_ANONYMOUS_USERS_ENABLED`.

## Un usuario, con email y contraseña

La guía «Local development workflow» (`https://supabase.com/docs/guides/local-development/cli-workflows`), en el ejemplo de `supabase/seed.sql`, inserta una fila en `auth.users` y dice, en el comentario del propio ejemplo: no tiene contraseña, así que no sirve para entrar. «To create a login-capable user, use the Auth admin API or the local Studio.»

Esa es la recomendación que los docs dan para un usuario que pueda iniciar sesión. El email de ejemplo `test@example.com` es del ejemplo, no una elección de producto. El email y la contraseña los elige quien opera el stack.

La página de la API JavaScript, `https://supabase.com/docs/reference/javascript/auth-admin-createuser`, título «JavaScript: createUser»: «Creates a new user. This function should only be called on a server. Never expose your `service_role` key in the browser.» El ejemplo «With custom user metadata» manda `email` y `password`. El ejemplo «Auto-confirm the user's email» manda `email_confirm: true` y no muestra contraseña en ese bloque. La página Python, `https://supabase.com/docs/reference/python/auth-admin-createuser`, dice que `create_user()` no envía correo de confirmación, y que `email_confirm: true` marca el correo como verificado. Las dos páginas no dicen si `enable_signup = false` bloquea esta llamada de admin. `GOTRUE_DISABLE_SIGNUP` es la variable del registro público; esta nota no encontró en esas páginas una frase que ate el admin a esa variable.

Studio es el otro camino que nombra el workflow. La guía del CLI dice que el stack local lo incluye. No es la interfaz del CRM. Esta nota no encontró una frase que diga si Studio puede crear el usuario con el registro público apagado.

`seed.sql` se commitea. La tabla de «The `./supabase`» en esa guía marca `seed.sql` como «Yes» en Commit. Por eso la contraseña no va ahí: el propio comentario dice que esa fila no puede usarse para entrar, y el archivo es de los que se commitean. El usuario queda en `auth.users` de la base de ese stack, dentro del volumen `supabase_db_<project_id>`, después de la llamada admin (o después de crearlo en el Studio de ese stack).

Hay que hacerlo una vez en uso y una vez en prueba. Son dos bases. `supabase db reset` tira la base de ese directorio y vuelve a sembrar. El usuario creado por la API admin desaparece con el reset, porque el seed documentado no lo recrea con contraseña. Después de resetear prueba, se repite la llamada admin en prueba. Uso no se resetea.

La guía «Seeding your database» (`https://supabase.com/docs/guides/local-development/seeding-your-database`) dice que el seed corre la primera vez en `supabase start` y en cada `supabase db reset`, después de las migraciones. No muestra un `INSERT` en `auth.users` con contraseña.

## Claves, para que un token de prueba no valga en uso

Si no se cambia nada, los dos stacks comparten claves. Está en `packages/stack/src/Defaults.ts` del tag:

- `DEFAULT_LOCAL_JWT_SECRET`
- `DEFAULT_SIGNING_KEY`, una clave ES256 con el material privado en el código
- `DEFAULT_LOCAL_PUBLISHABLE_KEY`
- `DEFAULT_LOCAL_SECRET_KEY`

Los cuatro literales están en ese archivo y son los mismos para todo proyecto local que no los sustituya. Esta nota no los copia.

`apps/cli/src/shared/stack-constants.ts` reexporta el secreto, la publishable y la secret. `resolveJwtSecret` en `apps/cli/src/command-internal/config-validate.ts` usa ese secreto cuando `auth.jwt_secret` falta o está vacío, y rechaza uno de menos de 16 caracteres. `resolveLocalJwks` en `local-config-values.ts` publica la clave ES256 por defecto salvo que `auth.signing_keys_path` apunte a un archivo que sí se lee. El comentario de esa función dice que `GOTRUE_JWT_KEYS` firma con la misma clave por defecto. `gotrue.service.ts` escribe `GOTRUE_JWT_SECRET` y `GOTRUE_JWT_KEYS`. Kong, en `kong.service.ts`, compara el header `apikey` con la publishable y la secret configuradas y las cambia por el JWT anon o service role de ese stack. Si las dos cadenas opacas son las del default, el mismo `apikey` entra en los dos Kong.

Con `signing_keys_path` puesto, `resolveSignedKey` firma anon y service role con la primera clave del archivo, no con el secreto HS256 compartido. Sin ese path, anon y service role salen de `generateLocalJwt` con el secreto. El emisor fijo de ese JWT local es `supabase-demo` (`local-jwt.ts`).

La plantilla comenta `signing_keys_path` con «DO NOT commit your signing keys file to git.» `config-validate.ts` nombra el comando que crea el archivo que falta: `supabase gen signing-key --append`. El path relativo se resuelve como `<workdir>/supabase/<path>` (`resolveSigningKeysPath`). Esta nota no leyó el generador: no afirma cómo elige los bytes. Cada directorio tiene que generar el suyo y no copiar el archivo al otro. Si los dos archivos tienen la misma clave, el aislamiento no existe.

`jwt_secret`, `publishable_key`, `secret_key`, `anon_key` y `service_role_key` están envueltos en `secret()` en el esquema. `secret()` en `packages/config/src/core/lib/resolve/env.ts` marca el campo como secreto; no obliga a la forma `env(VAR)`. La sustitución `env(NOMBRE)` sí corre sobre los strings normales, y estos campos lo son. La guía del workflow, tabla de `./supabase`, dice que la config se commitea, que por defecto no trae secretos, y que un valor sensible se referencia con `env()` en vez de pegarlo. El archivo de firma no se commitea, por el comentario de la plantilla. `.temp` está en el gitignore que `init` escribe (`INIT_GITIGNORE_TEMPLATE` en el mismo archivo de plantillas). El archivo de claves de firma no entra en ese gitignore por el solo hecho de existir: hay que no añadirlo.

Anon y service role no hace falta fijarlos a mano si el `signing_keys_path` de cada stack es distinto: `resolveSignedKey` los deriva. Publishable y secret sí hay que sustituirlos, porque si no se quedan en las constantes de `Defaults.ts` y Kong las acepta en los dos stacks.

La contraseña de Postgres del contenedor de `start` es la literal `postgres` (`POSTGRES_PASSWORD` en `postgres.service.ts`). Es la misma en los dos stacks. No es un token de sesión. Cada una apunta a un puerto y a un volumen distintos. La guía del CLI imprime esa URL con `postgres:postgres`.

## Qué apunta la app React

La guía del CLI da la forma de la URL local: `http://127.0.0.1:54321` como Project URL, con REST en `/rest/v1`, Auth en `/auth/v1/`, Storage en `/storage/v1/` y Functions en `/functions/v1`. En prueba el host y el camino son los mismos y el puerto es 54421.

«Test auth flows», paso 3: la app sustituye la URL del proyecto y la clave publishable por las que imprime `supabase status`. El ejemplo usa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. La misma página dice: «Variable names depend on your framework.» No nombra Vite ni un prefijo `VITE_`. Esta nota no inventa el nombre de la variable de la app React. Son dos pares, uno por stack: la URL `http://127.0.0.1:<api.port>` de ese stack y la publishable de ese stack. La anon key es el JWT que Kong asocia a esa publishable; PostgREST verifica el JWT con las claves de ese stack.

`supabase status` en el directorio correspondiente imprime las URLs y las claves de ese stack. La referencia, `supabase status`, no añade un token de nube.

## Recomendación

Dos directorios, uno `uso` y otro `prueba`. En cada uno, `supabase init` y luego `supabase start`, sin `supabase login` y sin `supabase link`. `init` deja `supabase/config.jsonc`. Si la spec quiere TOML, `supabase config convert --to toml` en cada directorio, y no dejar los dos formatos a la vez: un `config.jsonc` gana al `config.toml`. Las claves de abajo están en notación TOML; en JSONC son las mismas.

`project_id` = `uso` en un directorio y `prueba` en el otro.

Puertos que `start` publica. Uso, los de la plantilla. Prueba, esos números más 100.

| | uso | prueba |
| --- | --- | --- |
| API, Kong (`api.port`). Auth en `http://127.0.0.1:<puerto>/auth/v1/` | 54321 | 54421 |
| Postgres (`db.port`) | 54322 | 54422 |
| Studio (`studio.port`). Arranca. No es la UI del CRM. | 54323 | 54423 |
| Mailpit (`local_smtp.port`) | 54324 | 54424 |
| Analytics (`analytics.port`) | 54327 | 54427 |

En prueba, además, `db.shadow_port` = 54420, `db.pooler.port` = 54429 e `edge_runtime.inspector_port` = 8183, aunque `start` no los publique con la plantilla. El pooler se queda en `enabled` = false. `smtp_port` y `pop3_port` siguen comentados.

Datos: volumen Docker `supabase_db_uso` y volumen Docker `supabase_db_prueba`, los dos montados en `/var/lib/postgresql/data` de su contenedor. `supabase stop` en un directorio no borra el volumen. `supabase stop --no-backup` en ese directorio sí borra los volúmenes de ese `project_id`. `supabase stop --all --no-backup` borra los de todos. `supabase db reset` en el directorio de prueba, con ese stack arrancado, recrea solo esa base. Uso no se resetea y no se para con `--no-backup`.

Registro y correo, en los dos configs:

- `auth.enable_signup` = false
- `auth.email.enable_signup` = true
- `auth.email.enabled` = true
- `auth.email.enable_confirmations` = false
- `auth.sms.enable_signup` = false
- `auth.enable_anonymous_sign_ins` = false

Claves, distintas en cada directorio, porque las de `Defaults.ts` son compartidas:

- `auth.jwt_secret` = `env(USO_JWT_SECRET)` y `env(PRUEBA_JWT_SECRET)`, cada uno con 16 caracteres o más después de sustituir
- `auth.signing_keys_path` apuntando a un archivo dentro de `supabase/` de ese directorio, creado con `supabase gen signing-key --append`, sin commitear el archivo y sin copiarlo al otro directorio
- `auth.publishable_key` y `auth.secret_key` con `env(...)` y valores distintos. No dejar las constantes `DEFAULT_LOCAL_PUBLISHABLE_KEY` y `DEFAULT_LOCAL_SECRET_KEY` de `Defaults.ts`

Anon y service role se derivan de la clave de firma de ese archivo. No hace falta repetirlos en la config. La app React de cada stack apunta a `http://127.0.0.1:<api.port>` y a la publishable de ese stack. Los nombres de las variables de entorno dependen del framework; los docs no fijan los de una app React con Vite.

El usuario: una llamada de servidor a `auth.admin.createUser` con el email y la contraseña que elija quien opera, y `email_confirm: true`, usando la secret key de ese stack, una vez en uso y una vez en prueba. No va la contraseña en `seed.sql`. El otro camino que los docs nombran es el Studio de ese stack, que no es la UI del CRM. Tras `supabase db reset` en prueba, se repite la llamada solo en prueba.

No hacer: `supabase link`, `supabase login` para este arranque, el mismo `project_id` en los dos, los puertos por defecto en los dos, `supabase stop --no-backup` o `db reset` contra uso, `supabase stop --all --no-backup`, `auth.enable_signup` = true, commitear el archivo de firma o dejar las claves por defecto de `Defaults.ts`.

Con esa config el stack cumple las restricciones cerradas. Sin sustituir las claves, no las cumple: un token firmado con la clave compartida verifica en los dos. El Compose de self-hosting y el `supabase stack` experimental no son el mecanismo de esta spec, por las razones de arriba. Studio sí arranca, en el puerto de la tabla, y queda fuera del producto.
