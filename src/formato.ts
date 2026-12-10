import type { Direccion, Persona, Propiedad, Punto, Rol, TipoPropiedad, TipoVia } from './tipos'
import { ultimoContacto } from './tipos'

export function etiquetaTipo(tipo: TipoPropiedad): string {
  if (tipo === 'casa') return 'Casa'
  if (tipo === 'departamento') return 'Departamento'
  if (tipo === 'terreno') return 'Terreno'
  return 'Otro'
}

export function etiquetaVia(tipo: TipoVia): string {
  if (tipo === 'telefono') return 'Teléfono'
  if (tipo === 'email') return 'Email'
  return 'Otro'
}

export function etiquetaRol(rol: Rol): string {
  if (rol === 'dueno') return 'Dueño'
  if (rol === 'ocupante') return 'Ocupante'
  return 'Proveedor'
}

export function resumenDireccion(direccion: Direccion): string {
  const partes = [
    direccion.calleNumero,
    direccion.localidad,
    direccion.region,
    direccion.pais,
    direccion.referencia,
  ].filter((parte) => parte.trim() !== '')
  return partes.join(', ') || 'Sin dirección'
}

export function formatoFecha(iso: string): string {
  const [anio, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${anio}`
}

export function textoPunto(punto: Punto | null): string {
  if (!punto) return 'Sin punto'
  return `${punto.latitud.toFixed(5)}, ${punto.longitud.toFixed(5)}`
}

function siNo(valor: boolean): string {
  return valor ? 'sí' : 'no'
}

function textoValor(nombre: string, valor: Propiedad['alquiler']): string {
  if (!valor) return `${nombre} sin valor`
  return `${nombre} ${valor.monto} ${valor.moneda}`
}

export function textoPropiedad(propiedad: Propiedad): string {
  return [
    etiquetaTipo(propiedad.tipo),
    resumenDireccion(propiedad),
    `${propiedad.dormitorios} dormitorios`,
    `${propiedad.banos} baños`,
    `garage ${siNo(propiedad.garage)}`,
    `piscina ${siNo(propiedad.piscina)}`,
    `barbacoa ${siNo(propiedad.barbacoa)}`,
    textoValor('alquiler', propiedad.alquiler),
    textoValor('venta', propiedad.venta),
  ].join(' · ')
}

export function textoPersona(persona: Persona): string {
  const vias =
    persona.vias.map((via) => `${etiquetaVia(via.tipo)} ${via.valor}${via.principal ? ' principal' : ''}`).join(', ') ||
    'ninguna'
  const etiquetas = persona.etiquetas.map((etiqueta) => etiqueta.texto).join(', ') || 'ninguna'
  const ultimo = ultimoContacto(persona.interacciones)
  return [
    persona.nombre,
    `notas ${persona.notas.trim() ? persona.notas : 'vacías'}`,
    `vías ${vias}`,
    `etiquetas ${etiquetas}`,
    `cadencia ${persona.cadencia ?? 'vacía'}`,
    ultimo ? `último contacto ${formatoFecha(ultimo)}` : 'sin último contacto',
  ].join(' · ')
}
