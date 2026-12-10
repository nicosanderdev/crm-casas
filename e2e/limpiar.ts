import { stack } from './entorno'

const tablas = ['vinculos', 'interacciones', 'etiquetas', 'vias', 'personas', 'propiedades']

export async function limpiar(): Promise<void> {
  const prueba = stack('prueba')
  for (const tabla of tablas) {
    const respuesta = await fetch(`${prueba.url}/rest/v1/${tabla}?id=not.is.null`, {
      method: 'DELETE',
      headers: {
        apikey: prueba.secret,
        Authorization: `Bearer ${prueba.secret}`,
        Prefer: 'return=minimal',
      },
    })
    if (!respuesta.ok) {
      throw new Error(`No se pudo vaciar ${tabla}: ${respuesta.status} ${await respuesta.text()}`)
    }
  }
}
