import { expect, test } from '@playwright/test'
import { comoOperador, entrar, listadoPropiedades, registrarPropiedad, reiniciarPrueba } from './crm'

test('los datos de prueba siguen después de reiniciar el stack', async ({ page }) => {
  test.setTimeout(300_000)
  await comoOperador(page)
  await registrarPropiedad(page, { tipo: 'Casa', calleNumero: 'Calle Persistida' })
  reiniciarPrueba()
  await page.goto('/')
  await entrar(page)
  await expect(listadoPropiedades(page)).toContainText('Calle Persistida')
})
