import { expect, test } from '@playwright/test'
import {
  comoOperador,
  listadoPropiedades,
  propiedadesDe,
  registrarPropiedad,
  resetearPrueba,
  tokenDe,
} from './crm'
import { stack } from './entorno'

test('el operador entra con el email y la contraseña del usuario de prueba', async ({ page }) => {
  await comoOperador(page)
  await expect(page.getByRole('heading', { name: 'Propiedades' })).toBeVisible()
})

test('no hay alta pública de cuentas', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /registr|crear cuenta|sign up/i })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /registr|crear cuenta|sign up/i })).toHaveCount(0)

  const prueba = stack('prueba')
  const alta = await request.post(`${prueba.url}/auth/v1/signup`, {
    headers: { apikey: prueba.publishable },
    data: { email: 'nadie@example.com', password: 'una-clave-distinta' },
  })
  expect(alta.ok()).toBeFalsy()

  const ingreso = await request.post(`${prueba.url}/auth/v1/token?grant_type=password`, {
    headers: { apikey: prueba.publishable },
    data: { email: 'nadie@example.com', password: 'una-clave-distinta' },
  })
  expect(ingreso.ok()).toBeFalsy()
})

test('la interfaz está en español', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible()
  await expect(page.getByText(/sign in|sign up|password/i)).toHaveCount(0)
})

test('uso y prueba tienen cada uno su API', async ({ page }) => {
  const vistas: string[] = []
  page.on('request', (pedido) => vistas.push(pedido.url()))
  await comoOperador(page)
  expect(vistas.some((url) => url.startsWith('http://127.0.0.1:54421/'))).toBeTruthy()
  expect(vistas.some((url) => url.includes(':54321'))).toBeFalsy()

  const uso = await fetch(`${stack('uso').url}/auth/v1/health`)
  const prueba = await fetch(`${stack('prueba').url}/auth/v1/health`)
  expect(uso.ok).toBeTruthy()
  expect(prueba.ok).toBeTruthy()
})

test('una sesión de un stack no vale en el otro', async () => {
  const tokenUso = await tokenDe('uso')
  const tokenPrueba = await tokenDe('prueba')
  const enPrueba = await propiedadesDe('prueba', tokenUso)
  const enUso = await propiedadesDe('uso', tokenPrueba)
  expect(enPrueba.startsWith('401')).toBeTruthy()
  expect(enUso.startsWith('401')).toBeTruthy()
})

test('una prueba no toca las propiedades de uso', async ({ page }) => {
  const tokenUso = await tokenDe('uso')
  const antes = await propiedadesDe('uso', tokenUso)
  await comoOperador(page)
  await registrarPropiedad(page, { tipo: 'Casa', calleNumero: 'Calle Solo Prueba' })
  await expect(listadoPropiedades(page)).toContainText('Calle Solo Prueba')
  const despues = await propiedadesDe('uso', tokenUso)
  expect(despues).toBe(antes)
  expect(despues).not.toContain('Calle Solo Prueba')
})

test('después de resetear prueba el usuario vuelve a existir solo ahí', async ({ page }) => {
  test.setTimeout(180000)
  const tokenUso = await tokenDe('uso')
  const antes = await propiedadesDe('uso', tokenUso)
  await resetearPrueba()
  await comoOperador(page)
  await expect(page.getByRole('button', { name: 'Registrar propiedad' })).toBeVisible()
  const despues = await propiedadesDe('uso', await tokenDe('uso'))
  expect(despues).toBe(antes)
})
