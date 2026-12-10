import { expect, test, type Page } from '@playwright/test'
import { abrirPropiedad, comoOperador, listadoPropiedades, registrarPropiedad } from './crm'

async function marcarPunto(page: Page): Promise<string> {
  await page.getByRole('group', { name: 'Mapa para marcar el punto' }).click()
  await expect(page.getByText(/^Punto: /)).not.toHaveText('Punto: Sin punto')
  return (await page.getByText(/^Punto: /).textContent()) ?? ''
}

test('el operador marca el punto y el CRM lo guarda como latitud y longitud', async ({ page }) => {
  await comoOperador(page)
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Localidad').fill('Marcada')
  const punto = await marcarPunto(page)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await abrirPropiedad(page, /Marcada/)
  await expect(page.getByText(punto)).toBeVisible()
})

test('el operador mueve el punto', async ({ page }) => {
  await comoOperador(page)
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Localidad').fill('Movida')
  const antes = await marcarPunto(page)
  const pin = page.getByLabel('Punto marcado')
  const caja = await pin.boundingBox()
  if (!caja) throw new Error('No se ve el punto.')
  await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2)
  await page.mouse.down()
  await page.mouse.move(caja.x + 90, caja.y + 50)
  await page.mouse.up()
  await expect(page.getByText(/^Punto: /)).not.toHaveText(antes)
  const despues = (await page.getByText(/^Punto: /).textContent()) ?? ''
  await page.getByRole('button', { name: 'Guardar' }).click()
  await abrirPropiedad(page, /Movida/)
  await expect(page.getByText(despues)).toBeVisible()
})

test('la dirección no sale de la máquina y el mapa solo pide las teselas públicas', async ({ page }) => {
  await comoOperador(page)
  const externos: string[] = []
  page.on('request', (pedido) => {
    const url = pedido.url()
    let host = ''
    try {
      host = new URL(url).hostname
    } catch {
      return
    }
    if (host === '127.0.0.1' || host === 'localhost') return
    externos.push(`${url} ${pedido.postData() ?? ''}`)
  })
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Calle y número').fill('CalleSecreta 404')
  await marcarPunto(page)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(listadoPropiedades(page)).toContainText('CalleSecreta')
  const tesela = page.waitForRequest((pedido) => pedido.url().includes('tile.openstreetmap.org'))
  await page.getByRole('navigation').getByRole('button', { name: 'Mapa' }).click()
  await tesela
  expect(externos.length).toBeGreaterThan(0)
  for (const pedido of externos) {
    expect(new URL(pedido.split(' ')[0]).hostname).toBe('tile.openstreetmap.org')
    expect(pedido).not.toContain('CalleSecreta')
  }
  await expect(page.getByRole('link', { name: 'OpenStreetMap' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'OpenStreetMap' })).toHaveAttribute(
    'href',
    'https://www.openstreetmap.org/copyright',
  )
})

test('el mapa muestra las propiedades con punto y la que no tiene sigue en el listado', async ({ page }) => {
  await comoOperador(page)
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Localidad').fill('Con punto')
  await marcarPunto(page)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await registrarPropiedad(page, { tipo: 'Terreno', localidad: 'Sin punto' })
  await expect(listadoPropiedades(page)).toContainText('Con punto')
  await expect(listadoPropiedades(page)).toContainText('Sin punto')
  await page.getByRole('button', { name: 'Mapa' }).click()
  const enElMapa = page.getByRole('list', { name: 'Propiedades en el mapa' })
  await expect(enElMapa).toContainText('Con punto')
  await expect(enElMapa).not.toContainText('Sin punto')
  await expect(page.locator('.marcador-propiedad')).toHaveCount(1)
})

test('al dejar el punto vacío la propiedad deja de dibujarse y sigue en el listado', async ({ page }) => {
  await comoOperador(page)
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Localidad').fill('Se quita')
  await marcarPunto(page)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await abrirPropiedad(page, /Se quita/)
  await page.getByRole('button', { name: 'Quitar punto' }).click()
  await expect(page.getByText('Punto: Sin punto')).toBeVisible()
  await page.getByRole('button', { name: 'Guardar' }).click()
  await expect(listadoPropiedades(page)).toContainText('Se quita')
  await page.getByRole('button', { name: 'Mapa' }).click()
  await expect(page.getByRole('list', { name: 'Propiedades en el mapa' })).not.toContainText('Se quita')
  await expect(page.locator('.marcador-propiedad')).toHaveCount(0)
})

test('los filtros del listado no cambian qué propiedades se dibujan', async ({ page }) => {
  await comoOperador(page)
  await page.getByRole('button', { name: 'Registrar propiedad' }).click()
  await page.getByLabel('Tipo').selectOption({ label: 'Casa' })
  await page.getByLabel('Localidad').fill('Visible en el mapa')
  await marcarPunto(page)
  await page.getByRole('button', { name: 'Guardar' }).click()
  await registrarPropiedad(page, { tipo: 'Departamento', localidad: 'Solo listado' })
  await page.getByLabel('Tipo').selectOption({ label: 'Departamento' })
  await expect(listadoPropiedades(page)).not.toContainText('Visible en el mapa')
  await page.getByRole('button', { name: 'Mapa' }).click()
  await expect(page.getByRole('list', { name: 'Propiedades en el mapa' })).toContainText('Visible en el mapa')
})
