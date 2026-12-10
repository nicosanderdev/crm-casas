import { randomBytes } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const raiz = process.cwd()

function escribirSiFalta(archivo, contenido) {
  if (!existsSync(archivo)) writeFileSync(archivo, contenido)
}

function leerEnv(archivo) {
  const vars = {}
  if (!existsSync(archivo)) return vars
  for (const linea of readFileSync(archivo, 'utf8').split('\n')) {
    const limpio = linea.trim()
    if (!limpio || limpio.startsWith('#')) continue
    const corte = limpio.indexOf('=')
    if (corte === -1) continue
    vars[limpio.slice(0, corte)] = limpio.slice(corte + 1)
  }
  return vars
}

function secretoDe(nombre) {
  return [
    `${nombre}_JWT_SECRET=${randomBytes(32).toString('hex')}`,
    `${nombre}_PUBLISHABLE_KEY=sb_publishable_${randomBytes(24).toString('base64url')}`,
    `${nombre}_SECRET_KEY=sb_secret_${randomBytes(32).toString('base64url')}`,
    'OPENAI_API_KEY=local',
    'SUPABASE_AUTH_SMS_TWILIO_AUTH_TOKEN=local',
    'SUPABASE_AUTH_EXTERNAL_APPLE_SECRET=local',
    'S3_HOST=localhost',
    'S3_REGION=local',
    'S3_ACCESS_KEY=local',
    'S3_SECRET_KEY=local',
    '',
  ].join('\n')
}

async function estaArriba(url) {
  try {
    const respuesta = await fetch(`${url}/auth/v1/health`)
    return respuesta.ok
  } catch {
    return false
  }
}

function comando(args) {
  const resultado = spawnSync('npx', args, { cwd: raiz, stdio: 'inherit', shell: true })
  if (resultado.status !== 0) {
    process.exit(resultado.status ?? 1)
  }
}

function copiarMigracion() {
  const origen = path.join(raiz, 'db', 'migrations', '20261210160000_crm.sql')
  for (const dir of ['uso', 'prueba']) {
    const destino = path.join(raiz, dir, 'supabase', 'migrations')
    mkdirSync(destino, { recursive: true })
    copyFileSync(origen, path.join(destino, '20261210160000_crm.sql'))
  }
}

function asegurarFirma(dir) {
  const archivo = path.join(raiz, dir, 'supabase', 'signing_keys.json')
  if (existsSync(archivo)) return
  comando(['supabase', 'gen', 'signing-key', '--append', '--workdir', dir, '--yes'])
}

async function asegurarOperador(url, secret, email, password) {
  const respuesta = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      apikey: secret,
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
  })
  if (respuesta.ok) return
  const cuerpo = await respuesta.text()
  if (/already|exists|registered/i.test(cuerpo)) return
  throw new Error(`No se pudo crear el operador en ${url}: ${respuesta.status} ${cuerpo}`)
}

const stacks = [
  { dir: 'uso', nombre: 'USO', url: 'http://127.0.0.1:54321', modo: 'uso' },
  { dir: 'prueba', nombre: 'PRUEBA', url: 'http://127.0.0.1:54421', modo: 'prueba' },
]

for (const stack of stacks) {
  escribirSiFalta(path.join(raiz, stack.dir, 'supabase', '.env'), secretoDe(stack.nombre))
}

escribirSiFalta(
  path.join(raiz, 'operador.env'),
  `OPERATOR_EMAIL=operador@example.com\nOPERATOR_PASSWORD=${randomBytes(18).toString('base64url')}\n`,
)

copiarMigracion()

for (const stack of stacks) {
  asegurarFirma(stack.dir)
  const env = leerEnv(path.join(raiz, stack.dir, 'supabase', '.env'))
  writeFileSync(
    path.join(raiz, `.env.${stack.modo}`),
    `VITE_SUPABASE_URL=${stack.url}\nVITE_SUPABASE_PUBLISHABLE_KEY=${env[`${stack.nombre}_PUBLISHABLE_KEY`]}\n`,
  )
}

async function crearOperador(stack) {
  const env = leerEnv(path.join(raiz, stack.dir, 'supabase', '.env'))
  const operador = leerEnv(path.join(raiz, 'operador.env'))
  await asegurarOperador(
    stack.url,
    env[`${stack.nombre}_SECRET_KEY`],
    operador.OPERATOR_EMAIL,
    operador.OPERATOR_PASSWORD,
  )
}

async function esperarListo(url) {
  let seguidos = 0
  for (let intento = 0; intento < 40; intento += 1) {
    if (await estaArriba(url)) {
      seguidos += 1
      if (seguidos >= 2) return
    } else {
      seguidos = 0
    }
    await new Promise((resolver) => setTimeout(resolver, 500))
  }
  throw new Error(`El stack no respondió en ${url}`)
}

if (process.argv.includes('--reset-prueba')) {
  const prueba = stacks.find((stack) => stack.dir === 'prueba')
  comando(['supabase', 'db', 'reset', '--workdir', 'prueba', '--yes'])
  await esperarListo(prueba.url)
  let ultimo = 'sin respuesta'
  for (let intento = 0; intento < 10; intento += 1) {
    try {
      await crearOperador(prueba)
      ultimo = ''
      break
    } catch (error) {
      ultimo = error instanceof Error ? error.message : String(error)
      await new Promise((resolver) => setTimeout(resolver, 1000))
    }
  }
  if (ultimo) throw new Error(ultimo)
  await esperarListo(prueba.url)
} else {
  for (const stack of stacks) {
    if (await estaArriba(stack.url)) continue
    comando(['supabase', 'start', '--workdir', stack.dir, '--yes'])
  }
  for (const stack of stacks) {
    await crearOperador(stack)
  }
}
