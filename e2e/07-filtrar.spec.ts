import { expect, test } from '@playwright/test'
import { comoOperador, listadoPropiedades, registrarPropiedad } from './crm'

async function cargar(page: import('@playwright/test').Page) {
  await comoOperador(page)
  await registrarPropiedad(page, {
    tipo: 'Casa',
    localidad: 'Pocitos',
    dormitorios: '2',
    banos: '1',
    garage: 'Sí',
    piscina: 'No',
    barbacoa: 'Sí',
    alquiler: '1000',
    monedaAlquiler: 'USD',
    venta: '200000',
    monedaVenta: 'USD',
  })
  await registrarPropiedad(page, {
    tipo: 'Casa',
    localidad: 'Centro',
    dormitorios: '4',
    banos: '3',
    garage: 'No',
    piscina: 'Sí',
    barbacoa: 'No',
    alquiler: '900',
    monedaAlquiler: 'UYU',
    venta: '150000',
    monedaVenta: 'UYU',
  })
  await registrarPropiedad(page, {
    tipo: 'Departamento',
    localidad: 'Malvín',
    dormitorios: '2',
    banos: '2',
    garage: 'Sí',
    piscina: 'Sí',
    barbacoa: 'Sí',
    venta: '1000',
    monedaVenta: 'USD',
  })
  await registrarPropiedad(page, {
    tipo: 'Terreno',
    localidad: 'Canelones',
    dormitorios: '0',
    banos: '0',
  })
}

test('filtrar por tipo muestra solo ese tipo', async ({ page }) => {
  await cargar(page)
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Pocitos')
  await expect(listado).toContainText('Centro')
  await expect(listado).not.toContainText('Malvín')
  await expect(listado).not.toContainText('Canelones')
})

test('un mínimo de dormitorios o de baños incluye esa cantidad o más', async ({ page }) => {
  await cargar(page)
  await page.getByLabel('Dormitorios, al menos').fill('3')
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Centro')
  await expect(listado).not.toContainText('Pocitos')
  await expect(listado).not.toContainText('Malvín')
  await page.getByLabel('Dormitorios, al menos').fill('')
  await page.getByLabel('Baños, al menos').fill('2')
  await expect(listado).toContainText('Centro')
  await expect(listado).toContainText('Malvín')
  await expect(listado).not.toContainText('Pocitos')
  await expect(listado).not.toContainText('Canelones')
})

test('garage, piscina y barbacoa se filtran por sí o por no', async ({ page }) => {
  await cargar(page)
  await page.getByLabel('Garage').selectOption({ label: 'Sí' })
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Pocitos')
  await expect(listado).toContainText('Malvín')
  await expect(listado).not.toContainText('Centro')
  await page.getByLabel('Piscina').selectOption({ label: 'No' })
  await expect(listado).toContainText('Pocitos')
  await expect(listado).not.toContainText('Malvín')
  await page.getByLabel('Barbacoa').selectOption({ label: 'Sí' })
  await expect(listado).toContainText('Pocitos')
})

test('un tope de alquiler en una moneda no toma otra moneda ni un valor ausente', async ({ page }) => {
  await cargar(page)
  await page.getByLabel('Tope de alquiler', { exact: true }).fill('1000')
  await page.getByLabel('Moneda del tope de alquiler').selectOption({ label: 'USD' })
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Pocitos')
  await expect(listado).not.toContainText('Centro')
  await expect(listado).not.toContainText('Malvín')
  await page.getByLabel('Tope de alquiler', { exact: true }).fill('999')
  await expect(listado).not.toContainText('Pocitos')
})

test('un tope de venta aplica el mismo criterio y no restringe el alquiler', async ({ page }) => {
  await cargar(page)
  await page.getByLabel('Tope de venta', { exact: true }).fill('1000')
  await page.getByLabel('Moneda del tope de venta').selectOption({ label: 'USD' })
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Malvín')
  await expect(listado).not.toContainText('Pocitos')
  await expect(listado).not.toContainText('Centro')
  await page.getByLabel('Tope de venta', { exact: true }).fill('')
  await page.getByLabel('Moneda del tope de venta').selectOption({ label: 'Cualquiera' })
  await page.getByLabel('Tope de alquiler', { exact: true }).fill('1000')
  await page.getByLabel('Moneda del tope de alquiler').selectOption({ label: 'USD' })
  await expect(listado).toContainText('Pocitos')
  await expect(listado).toContainText('venta 200000 USD')
})

test('un filtro sin elegir no restringe y los elegidos se cumplen juntos', async ({ page }) => {
  await cargar(page)
  const listado = listadoPropiedades(page)
  await expect(listado).toContainText('Pocitos')
  await expect(listado).toContainText('Centro')
  await expect(listado).toContainText('Malvín')
  await expect(listado).toContainText('Canelones')
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Dormitorios, al menos').fill('2')
  await page.getByLabel('Garage').selectOption({ label: 'Sí' })
  await expect(listado).toContainText('Pocitos')
  await expect(listado).not.toContainText('Centro')
  await expect(listado).not.toContainText('Malvín')
  await expect(listado).not.toContainText('Canelones')
})
