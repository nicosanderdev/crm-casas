import { supabase } from './cliente'
import { resumenDireccion } from './formato'
import type {
  Etiqueta,
  Interaccion,
  Moneda,
  Persona,
  Propiedad,
  Punto,
  Rol,
  TipoPropiedad,
  TipoVia,
  Valor,
  Via,
  VinculoPersona,
  VinculoPropiedad,
} from './tipos'

type FilaValor = string | number | null

type FilaPropiedad = {
  id: string
  tipo: TipoPropiedad
  calle_numero: string
  localidad: string
  region: string
  pais: string
  referencia: string
  dormitorios: number
  banos: number
  garage: boolean
  piscina: boolean
  barbacoa: boolean
  alquiler_monto: FilaValor
  alquiler_moneda: Moneda | null
  venta_monto: FilaValor
  venta_moneda: Moneda | null
  latitud: number | null
  longitud: number | null
}

type FilaVia = { id: string; tipo: TipoVia; valor: string; principal: boolean }
type FilaEtiqueta = { id: string; texto: string }
type FilaInteraccion = { id: string; fecha: string; nota: string; via_id: string | null }

type FilaPersona = {
  id: string
  nombre: string
  notas: string
  cadencia: string | null
  vias: FilaVia[] | null
  etiquetas: FilaEtiqueta[] | null
  interacciones: FilaInteraccion[] | null
}

const columnasPropiedad =
  'id, tipo, calle_numero, localidad, region, pais, referencia, dormitorios, banos, garage, piscina, barbacoa, alquiler_monto, alquiler_moneda, venta_monto, venta_moneda, latitud, longitud'

const columnasPersona = `
  id, nombre, notas, cadencia,
  vias (id, tipo, valor, principal),
  etiquetas (id, texto),
  interacciones (id, fecha, nota, via_id)
`

function montoLimpio(monto: FilaValor): string {
  const texto = String(monto)
  if (!texto.includes('.')) return texto
  return texto.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '')
}

function valorDe(monto: FilaValor, moneda: Moneda | null): Valor {
  if (monto == null || moneda == null) return null
  return { monto: montoLimpio(monto), moneda }
}

function puntoDe(latitud: number | null, longitud: number | null): Punto | null {
  if (latitud == null || longitud == null) return null
  return { latitud, longitud }
}

function mapPropiedad(fila: FilaPropiedad): Propiedad {
  return {
    id: fila.id,
    tipo: fila.tipo,
    calleNumero: fila.calle_numero,
    localidad: fila.localidad,
    region: fila.region,
    pais: fila.pais,
    referencia: fila.referencia,
    dormitorios: fila.dormitorios,
    banos: fila.banos,
    garage: fila.garage,
    piscina: fila.piscina,
    barbacoa: fila.barbacoa,
    alquiler: valorDe(fila.alquiler_monto, fila.alquiler_moneda),
    venta: valorDe(fila.venta_monto, fila.venta_moneda),
    punto: puntoDe(fila.latitud, fila.longitud),
  }
}

function mapPersona(fila: FilaPersona): Persona {
  return {
    id: fila.id,
    nombre: fila.nombre,
    notas: fila.notas,
    cadencia: fila.cadencia,
    vias: fila.vias ?? [],
    etiquetas: fila.etiquetas ?? [],
    interacciones: (fila.interacciones ?? [])
      .map((interaccion) => ({
        id: interaccion.id,
        fecha: interaccion.fecha,
        nota: interaccion.nota,
        viaId: interaccion.via_id,
      }))
      .sort((a, b) => a.fecha.localeCompare(b.fecha)),
  }
}

function columnasValor(valor: Valor): { monto: number | null; moneda: Moneda | null } {
  if (!valor) return { monto: null, moneda: null }
  return { monto: Number(valor.monto), moneda: valor.moneda }
}

export async function listarPropiedades(): Promise<Propiedad[]> {
  const { data, error } = await supabase.from('propiedades').select(columnasPropiedad).order('id')
  if (error) throw error
  return (data as FilaPropiedad[]).map(mapPropiedad)
}

export async function guardarPropiedad(propiedad: Propiedad | Omit<Propiedad, 'id'>): Promise<void> {
  const alquiler = columnasValor(propiedad.alquiler)
  const venta = columnasValor(propiedad.venta)
  const fila = {
    tipo: propiedad.tipo,
    calle_numero: propiedad.calleNumero,
    localidad: propiedad.localidad,
    region: propiedad.region,
    pais: propiedad.pais,
    referencia: propiedad.referencia,
    dormitorios: propiedad.dormitorios,
    banos: propiedad.banos,
    garage: propiedad.garage,
    piscina: propiedad.piscina,
    barbacoa: propiedad.barbacoa,
    alquiler_monto: alquiler.monto,
    alquiler_moneda: alquiler.moneda,
    venta_monto: venta.monto,
    venta_moneda: venta.moneda,
    latitud: propiedad.punto?.latitud ?? null,
    longitud: propiedad.punto?.longitud ?? null,
  }
  if ('id' in propiedad) {
    const { error } = await supabase.from('propiedades').update(fila).eq('id', propiedad.id)
    if (error) throw error
    return
  }
  const { error } = await supabase.from('propiedades').insert(fila)
  if (error) throw error
}

export async function listarPersonas(): Promise<Persona[]> {
  const { data, error } = await supabase.from('personas').select(columnasPersona).order('id')
  if (error) throw error
  return (data as FilaPersona[]).map(mapPersona)
}

export async function guardarPersona(persona: Omit<Persona, 'id'> & { id?: string }): Promise<void> {
  const nombre = persona.nombre.trim()
  if (!nombre) throw new Error('El nombre es obligatorio.')
  const cadencia = persona.cadencia?.trim() ? persona.cadencia.trim() : null
  const notas = persona.notas
  let id = persona.id

  if (!id) {
    const { data, error } = await supabase
      .from('personas')
      .insert({ nombre, notas, cadencia })
      .select('id')
      .single()
    if (error) throw error
    id = data.id
  } else {
    const { error } = await supabase.from('personas').update({ nombre, notas, cadencia }).eq('id', id)
    if (error) throw error
  }

  if (!id) throw new Error('No se pudo registrar la persona.')

  const vias = persona.vias.map((via) => ({
    id: via.id.startsWith('nueva-') ? null : via.id,
    tipo: via.tipo,
    valor: via.valor.trim(),
    principal: via.principal,
  }))
  const { data: ids, error: errorVias } = await supabase.rpc('guardar_vias', {
    p_persona: id,
    p_vias: vias,
  })
  if (errorVias) throw errorVias

  const idPorLocal = new Map<string, string>()
  const devueltos = ids as string[]
  persona.vias.forEach((via, indice) => {
    const nuevo = devueltos[indice]
    if (nuevo) idPorLocal.set(via.id, nuevo)
  })

  await guardarEtiquetas(id, persona.etiquetas)
  await guardarInteracciones(id, persona.interacciones, idPorLocal)
}

async function guardarEtiquetas(personaId: string, etiquetas: Etiqueta[]): Promise<void> {
  for (const etiqueta of etiquetas) {
    const texto = etiqueta.texto.trim()
    if (etiqueta.id.startsWith('nueva-')) {
      const { error } = await supabase.from('etiquetas').insert({ persona_id: personaId, texto })
      if (error) throw error
    } else {
      const { error } = await supabase.from('etiquetas').update({ texto }).eq('id', etiqueta.id).eq('persona_id', personaId)
      if (error) throw error
    }
  }
}

async function guardarInteracciones(
  personaId: string,
  interacciones: Interaccion[],
  idPorLocal: Map<string, string>,
): Promise<void> {
  for (const interaccion of interacciones) {
    const viaId = interaccion.viaId ? (idPorLocal.get(interaccion.viaId) ?? interaccion.viaId) : null
    const fila = { fecha: interaccion.fecha, nota: interaccion.nota, via_id: viaId }
    if (interaccion.id.startsWith('nueva-')) {
      const { error } = await supabase.from('interacciones').insert({ ...fila, persona_id: personaId })
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('interacciones')
        .update(fila)
        .eq('id', interaccion.id)
        .eq('persona_id', personaId)
      if (error) throw error
    }
  }
}

function nombreEmbebido(valor: { nombre: string } | { nombre: string }[] | null): string {
  if (Array.isArray(valor)) return valor[0]?.nombre ?? ''
  return valor?.nombre ?? ''
}

export async function vinculosDePropiedad(propiedadId: string): Promise<VinculoPersona[]> {
  const { data, error } = await supabase
    .from('vinculos')
    .select('id, rol, persona_id, personas (nombre)')
    .eq('propiedad_id', propiedadId)
  if (error) throw error
  return (data ?? []).map((fila) => ({
    id: fila.id as string,
    rol: fila.rol as Rol,
    personaId: fila.persona_id as string,
    nombre: nombreEmbebido(fila.personas as { nombre: string } | { nombre: string }[] | null),
  }))
}

export async function vinculosDePersona(personaId: string): Promise<VinculoPropiedad[]> {
  const { data, error } = await supabase
    .from('vinculos')
    .select('id, rol, propiedad_id, propiedades (tipo, calle_numero, localidad, region, pais, referencia)')
    .eq('persona_id', personaId)
  if (error) throw error
  return (data ?? []).map((fila) => {
    const propiedad = Array.isArray(fila.propiedades) ? fila.propiedades[0] : fila.propiedades
    const resumen = propiedad
      ? resumenDireccion({
          id: '',
          tipo: propiedad.tipo,
          calleNumero: propiedad.calle_numero,
          localidad: propiedad.localidad,
          region: propiedad.region,
          pais: propiedad.pais,
          referencia: propiedad.referencia,
          dormitorios: 0,
          banos: 0,
          garage: false,
          piscina: false,
          barbacoa: false,
          alquiler: null,
          venta: null,
          punto: null,
        })
      : 'Sin dirección'
    return {
      id: fila.id as string,
      rol: fila.rol as Rol,
      propiedadId: fila.propiedad_id as string,
      resumen,
    }
  })
}

export async function crearVinculo(personaId: string, propiedadId: string, rol: Rol): Promise<void> {
  const { error } = await supabase.from('vinculos').insert({
    persona_id: personaId,
    propiedad_id: propiedadId,
    rol,
  })
  if (error) throw error
}

export async function corregirRol(vinculoId: string, rol: Rol): Promise<void> {
  const { error } = await supabase.from('vinculos').update({ rol }).eq('id', vinculoId)
  if (error) throw error
}

export type { Via }
