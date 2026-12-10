import { expect, test } from '@playwright/test'
import { abrirPropiedad, comoOperador, completarPropiedad, listadoPropiedades, registrarPropiedad } from './crm'

test('el tipo es obligatorio y es casa, departamento, terreno u otro', async ({ page }) => {
  await comoOperador(page)
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Calle y número').fill('Sin tipo')
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(page.getByRole('heading', { name: 'Propiedad' })).toBeVisible()
  await page.getByRole('button', { name: 'Volver' }).click()
  await expect(listadoPropiedades(page)).not.toContainText('Sin tipo')

  for (const tipo of ['Casa', 'Departamento', 'Terreno', 'Otro'] as const) {
    await registrarPropiedad(page, { tipo, localidad: tipo })
  }
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Casa')
  await expect(listado).toContainText('Departamento')
  await expect(listado).toContainText('Terreno')
  await expect(listado).toContainText('Otro')
  const opciones = page.getByLabel('Tipo').locator('option')
  await expect(opciones).toHaveText(['Cualquiera', 'Casa', 'Departamento', 'Terreno', 'Otro'])
})

test('la dirección guarda cada parte y cualquiera puede quedar vacía', async ({ page }) => {
  await comoOperador(page)
  await registrarPropiedad(page, { tipo: 'Casa', localidad: 'Pocitos' })
  await abrirPropiedad(page, /Pocitos/)
  await expect(page.getByLabel('Calle y número')).toHaveValue('')
  await expect(page.getByLabel('Localidad')).toHaveValue('Pocitos')
  await expect(page.getByLabel('Región')).toHaveValue('')
  await expect(page.getByLabel('País')).toHaveValue('')
  await expect(page.getByLabel('Referencia')).toHaveValue('')
  await completarPropiedad(page, {
    calleNumero: 'Ellauri 123',
    region: 'Montevideo',
    pais: 'Uruguay',
    referencia: 'esquina',
  })
  await page.getByRole('button', { name: 'Guardar' }).click()
  await abrirPropiedad(page, /Ellauri/)
  await expect(page.getByLabel('Calle y número')).toHaveValue('Ellauri 123')
  await expect(page.getByLabel('Región')).toHaveValue('Montevideo')
  await expect(page.getByLabel('País')).toHaveValue('Uruguay')
  await expect(page.getByLabel('Referencia')).toHaveValue('esquina')
})

test('dormitorios y baños admiten el cero', async ({ page }) => {
  await comoOperador(page)
  await registrarPropiedad(page, { tipo: 'Terreno', localidad: 'Baldío', dormitorios: '0', banos: '0' })
  await expect(listadoPropiedades(page)).toContainText('0 dormitorios')
  await expect(listadoPropiedades(page)).toContainText('0 baños')
  await abrirPropiedad(page, /Baldío/)
  await expect(page.getByLabel('Dormitorios')).toHaveValue('0')
  await expect(page.getByLabel('Baños')).toHaveValue('0')
})

test('garage, piscina y barbacoa se anotan como sí o no', async ({ page }) => {
  await comoOperador(page)
  await registrarPropiedad(page, {
    tipo: 'Casa',
    localidad: 'Con comodidades',
    garage: 'Sí',
    piscina: 'No',
    barbacoa: 'Sí',
  })
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('garage sí')
  await expect(listado).toContainText('piscina no')
  await expect(listado).toContainText('barbacoa sí')
})

test('el alquiler y la venta son opcionales y cada uno tiene su moneda', async ({ page }) => {
  await comoOperador(page)
  await registrarPropiedad(page, {
    tipo: 'Departamento',
    localidad: 'Con venta',
    venta: '90000',
    monedaVenta: 'UYU',
  })
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('alquiler sin valor')
  await expect(listado).toContainText('venta 90000 UYU')
  await abrirPropiedad(page, /Con venta/)
  await completarPropiedad(page, { alquiler: '1200', monedaAlquiler: 'USD', venta: '', monedaVenta: 'Sin valor' })
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(listadoPropiedades(page)).toContainText('alquiler 1200 USD')
  await expect(listadoPropiedades(page)).toContainText('venta sin valor')
})

test('la propiedad aparece en el listado sin personas vinculadas', async ({ page }) => {
  await comoOperador(page)
  await registrarPropiedad(page, { tipo: 'Casa', localidad: 'Sola' })
  await abrirPropiedad(page, /Sola/)
  await expect(page.getByText('Sin vínculos')).toBeVisible()
})

test('el operador corrige el tipo, la dirección, las cantidades, las comodidades y los valores', async ({ page }) => {
  await comoOperador(page)
  await registrarPropiedad(page, {
    tipo: 'Casa',
    localidad: 'Vieja',
    dormitorios: '1',
    banos: '1',
    garage: 'No',
    alquiler: '500',
    monedaAlquiler: 'USD',
  })
  await abrirPropiedad(page, /Vieja/)
  await completarPropiedad(page, {
    tipo: 'Departamento',
    localidad: 'Nueva',
    dormitorios: '3',
    banos: '2',
    garage: 'Sí',
    piscina: 'Sí',
    barbacoa: 'No',
    alquiler: '800',
    monedaAlquiler: 'UYU',
  })
  await page.getByRole('button', { name: 'Guardar' }).click()
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Departamento')
  await expect(listado).toContainText('Nueva')
  await expect(listado).toContainText('3 dormitorios')
  await expect(listado).toContainText('2 baños')
  await expect(listado).toContainText('garage sí')
  await expect(listado).toContainText('piscina sí')
  await expect(listado).toContainText('alquiler 800 UYU')
  await expect(listado).not.toContainText('Vieja')
})
