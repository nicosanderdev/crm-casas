import { spawnSync } from 'node:child_process'
import { expect, type Page } from '@playwright/test'
import { operador, stack } from './entorno'
import { limpiar } from './limpiar'

export async function entrar(page: Page): Promise<void> {
  const credenciales = operador()
  await page.goto('/')
  if (await page.getByRole('button', { name: 'Registrar propiedad' }).isVisible().catch(() => false)) return
  await page.getByLabel('Email').fill(credenciales.email)
  await page.getByLabel('Contraseña').fill(credenciales.password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await expect(page.getByRole('button', { name: 'Registrar propiedad' })).toBeVisible()
}

export async function comoOperador(page: Page): Promise<void> {
  await limpiar()
  await entrar(page)
}

type DatosPropiedad = {
  tipo?: 'Casa' | 'Departamento' | 'Terreno' | 'Otro'
  calleNumero?: string
  localidad?: string
  region?: string
  pais?: string
  referencia?: string
  dormitorios?: string
  banos?: string
  garage?: 'Sí' | 'No'
  piscina?: 'Sí' | 'No'
  barbacoa?: 'Sí' | 'No'
  alquiler?: string
  monedaAlquiler?: 'USD' | 'UYU' | 'Sin valor'
  venta?: string
  monedaVenta?: 'USD' | 'UYU' | 'Sin valor'
}

export async function completarPropiedad(page: Page, datos: DatosPropiedad): Promise<void> {
  if (datos.tipo) await page.getByLabel('Tipo').selectOption({ label: datos.tipo })
  if (datos.calleNumero != null) await page.getByLabel('Calle y número').fill(datos.calleNumero)
  if (datos.localidad != null) await page.getByLabel('Localidad').fill(datos.localidad)
  if (datos.region != null) await page.getByLabel('Región').fill(datos.region)
  if (datos.pais != null) await page.getByLabel('País').fill(datos.pais)
  if (datos.referencia != null) await page.getByLabel('Referencia').fill(datos.referencia)
  if (datos.dormitorios != null) await page.getByLabel('Dormitorios').fill(datos.dormitorios)
  if (datos.banos != null) await page.getByLabel('Baños').fill(datos.banos)
  if (datos.garage) await page.getByRole('group', { name: 'Garage' }).getByRole('radio', { name: datos.garage }).check()
  if (datos.piscina) await page.getByRole('group', { name: 'Piscina' }).getByRole('radio', { name: datos.piscina }).check()
  if (datos.barbacoa) await page.getByRole('group', { name: 'Barbacoa' }).getByRole('radio', { name: datos.barbacoa }).check()
  if (datos.alquiler != null) await page.getByLabel('Valor de alquiler').fill(datos.alquiler)
  if (datos.monedaAlquiler) await page.getByLabel('Moneda del alquiler').selectOption({ label: datos.monedaAlquiler })
  if (datos.venta != null) await page.getByLabel('Valor de venta').fill(datos.venta)
  if (datos.monedaVenta) await page.getByLabel('Moneda de la venta').selectOption({ label: datos.monedaVenta })
}

export async function registrarPropiedad(page: Page, datos: DatosPropiedad): Promise<void> {
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await completarPropiedad(page, datos)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('heading', { name: 'Propiedades' })).toBeVisible()
}

export function listadoPropiedades(page: Page) {
  return page.getByRole('list', { name: 'Listado de propiedades' })
}

export function listadoPersonas(page: Page) {
  return page.getByRole('list', { name: 'Listado de personas' })
}

export async function abrirPropiedad(page: Page, texto: string | RegExp): Promise<void> {
  await listadoPropiedades(page).getByRole('button', { name: texto }).click()
  await expect(page.getByRole('heading', { name: 'Propiedad' })).toBeVisible()
  await expect(page.getByLabel('Tipo')).not.toHaveValue('')
}

type DatosPersona = {
  nombre?: string
  notas?: string
  cadencia?: string
}

export async function completarPersona(page: Page, datos: DatosPersona): Promise<void> {
  if (datos.nombre != null) await page.getByLabel('Nombre').fill(datos.nombre)
  if (datos.notas != null) await page.getByLabel('Notas').fill(datos.notas)
  if (datos.cadencia != null) await page.getByLabel('Cadencia').fill(datos.cadencia)
}

export async function registrarPersona(page: Page, datos: DatosPersona): Promise<void> {
  await page.getByRole('button', { name: 'Registrar persona' }).click()
  await completarPersona(page, datos)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('heading', { name: 'Personas' })).toBeVisible()
}

export async function abrirPersona(page: Page, texto: string | RegExp): Promise<void> {
  await page.getByRole('button', { name: 'Personas' }).click()
  await listadoPersonas(page).getByRole('button', { name: texto }).click()
  await expect(page.getByRole('heading', { name: 'Persona' })).toBeVisible()
  await expect(page.getByLabel('Nombre')).not.toHaveValue('')
}

export async function agregarVia(page: Page, tipo: 'Teléfono' | 'Email' | 'Otro', valor: string): Promise<void> {
  await page.getByLabel('Tipo de la vía').selectOption({ label: tipo })
  await page.getByLabel('Valor de la vía').fill(valor)
  await page.getByRole('button', { name: 'Agregar vía' }).click()
}

export async function tokenDe(nombre: 'uso' | 'prueba'): Promise<string> {
  const destino = stack(nombre)
  const credenciales = operador()
  const respuesta = await fetch(`${destino.url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: destino.publishable, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: credenciales.email, password: credenciales.password }),
  })
  const cuerpo = (await respuesta.json()) as { access_token?: string }
  if (!respuesta.ok || !cuerpo.access_token) {
    throw new Error(`No hubo sesión en ${nombre}`)
  }
  return cuerpo.access_token
}

export async function propiedadesDe(nombre: 'uso' | 'prueba', token: string): Promise<string> {
  const destino = stack(nombre)
  const respuesta = await fetch(`${destino.url}/rest/v1/propiedades?select=calle_numero,localidad`, {
    headers: { apikey: destino.publishable, Authorization: `Bearer ${token}` },
  })
  return `${respuesta.status} ${await respuesta.text()}`
}

export async function resetearPrueba(): Promise<void> {
  const resultado = spawnSync('node', ['scripts/preparar.mjs', '--reset-prueba'], {
    shell: true,
    stdio: 'inherit',
  })
  if (resultado.status !== 0) throw new Error('No se pudo resetear el stack de prueba.')
  const prueba = stack('prueba')
  for (let intento = 0; intento < 30; intento += 1) {
    try {
      const respuesta = await fetch(`${prueba.url}/auth/v1/health`)
      if (respuesta.ok) return
    } catch {
      // El API todavía está volviendo después del reset.
    }
    await new Promise((resolver) => setTimeout(resolver, 1000))
  }
  throw new Error('El stack de prueba no volvió después del reset.')
}

export function reiniciarPrueba(): void {
  const parar = spawnSync('npx', ['supabase', 'stop', '--workdir', 'prueba', '--yes'], {
    shell: true,
    stdio: 'inherit',
  })
  if (parar.status !== 0) throw new Error('No se pudo parar el stack de prueba.')
  const arrancar = spawnSync('npx', ['supabase', 'start', '--workdir', 'prueba', '--yes'], {
    shell: true,
    stdio: 'inherit',
  })
  if (arrancar.status !== 0) throw new Error('No se pudo arrancar el stack de prueba.')
}
