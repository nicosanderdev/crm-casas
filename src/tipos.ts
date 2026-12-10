export type TipoPropiedad = 'casa' | 'departamento' | 'terreno' | 'otro'
export type Moneda = 'USD' | 'UYU'
export type TipoVia = 'telefono' | 'email' | 'otro'
export type Rol = 'dueno' | 'ocupante' | 'proveedor'

export type Direccion = {
  calleNumero: string
  localidad: string
  region: string
  pais: string
  referencia: string
}

export type Valor = { monto: string; moneda: Moneda } | null
export type Punto = { latitud: number; longitud: number }

export type Propiedad = {
  id: string
  tipo: TipoPropiedad
  calleNumero: string
  localidad: string
  region: string
  pais: string
  referencia: string
  dormitorios: number
  banos: number
  garage: boolean
  piscina: boolean
  barbacoa: boolean
  alquiler: Valor
  venta: Valor
  punto: Punto | null
}

export type Via = {
  id: string
  tipo: TipoVia
  valor: string
  principal: boolean
}

export type Etiqueta = { id: string; texto: string }

export type Interaccion = {
  id: string
  fecha: string
  nota: string
  viaId: string | null
}

export type Persona = {
  id: string
  nombre: string
  notas: string
  cadencia: string | null
  vias: Via[]
  etiquetas: Etiqueta[]
  interacciones: Interaccion[]
}

export type VinculoPersona = {
  id: string
  rol: Rol
  personaId: string
  nombre: string
}

export type VinculoPropiedad = {
  id: string
  rol: Rol
  propiedadId: string
  resumen: string
}

export type FiltrosPropiedad = {
  tipo: TipoPropiedad | ''
  dormitoriosMin: number | null
  banosMin: number | null
  garage: boolean | null
  piscina: boolean | null
  barbacoa: boolean | null
  topeAlquiler: { monto: number; moneda: Moneda } | null
  topeVenta: { monto: number; moneda: Moneda } | null
}

export const filtrosVacios: FiltrosPropiedad = {
  tipo: '',
  dormitoriosMin: null,
  banosMin: null,
  garage: null,
  piscina: null,
  barbacoa: null,
  topeAlquiler: null,
  topeVenta: null,
}

export function esRol(valor: string): valor is Rol {
  return valor === 'dueno' || valor === 'ocupante' || valor === 'proveedor'
}

export function ultimoContacto(interacciones: { fecha: string }[]): string | null {
  if (interacciones.length === 0) return null
  return interacciones.map((interaccion) => interaccion.fecha).sort().at(-1) ?? null
}
