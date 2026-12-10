import { campoContiene, fragmentoDe } from './texto'
import type { FiltrosPropiedad, Moneda, Persona, Propiedad, Valor } from './tipos'

function cumpleTope(valor: Valor, tope: { monto: number; moneda: Moneda }): boolean {
  if (!valor) return false
  if (valor.moneda !== tope.moneda) return false
  return Number(valor.monto) <= tope.monto
}

function direccionContiene(propiedad: Propiedad, fragmento: string): boolean {
  return [
    propiedad.calleNumero,
    propiedad.localidad,
    propiedad.region,
    propiedad.pais,
    propiedad.referencia,
  ].some((parte) => campoContiene(parte, fragmento))
}

export function filtrarPropiedades(
  propiedades: Propiedad[],
  filtros: FiltrosPropiedad,
  texto: string,
): Propiedad[] {
  const fragmento = fragmentoDe(texto)
  return propiedades.filter((propiedad) => {
    if (filtros.tipo && propiedad.tipo !== filtros.tipo) return false
    if (filtros.dormitoriosMin != null && propiedad.dormitorios < filtros.dormitoriosMin) return false
    if (filtros.banosMin != null && propiedad.banos < filtros.banosMin) return false
    if (filtros.garage != null && propiedad.garage !== filtros.garage) return false
    if (filtros.piscina != null && propiedad.piscina !== filtros.piscina) return false
    if (filtros.barbacoa != null && propiedad.barbacoa !== filtros.barbacoa) return false
    if (filtros.topeAlquiler && !cumpleTope(propiedad.alquiler, filtros.topeAlquiler)) return false
    if (filtros.topeVenta && !cumpleTope(propiedad.venta, filtros.topeVenta)) return false
    if (fragmento && !direccionContiene(propiedad, fragmento)) return false
    return true
  })
}

function personaContiene(persona: Persona, fragmento: string): boolean {
  return [persona.nombre, persona.notas, ...persona.vias.map((via) => via.valor)].some((campo) =>
    campoContiene(campo, fragmento),
  )
}

export function filtrarPersonas(personas: Persona[], etiqueta: string, texto: string): Persona[] {
  const buscada = etiqueta.trim()
  const fragmento = fragmentoDe(texto)
  return personas.filter((persona) => {
    if (buscada && !persona.etiquetas.some((item) => item.texto === buscada)) return false
    if (fragmento && !personaContiene(persona, fragmento)) return false
    return true
  })
}
