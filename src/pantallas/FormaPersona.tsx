import { useEffect, useState, type FormEvent } from 'react'
import {
  crearVinculo,
  corregirRol,
  guardarPersona,
  listarPersonas,
  listarPropiedades,
  vinculosDePersona,
} from '../api'
import { etiquetaRol, formatoFecha, resumenDireccion } from '../formato'
import { RolSelect } from './FormaPropiedad'
import type { Etiqueta, Interaccion, Persona, Propiedad, Rol, TipoVia, Via, VinculoPropiedad } from '../tipos'
import { ultimoContacto } from '../tipos'

function nuevaId(): string {
  return `nueva-${crypto.randomUUID()}`
}

export function FormaPersona({ id, onVolver }: { id: string | null; onVolver: () => void }) {
  const [nombre, setNombre] = useState('')
  const [notas, setNotas] = useState('')
  const [cadencia, setCadencia] = useState('')
  const [vias, setVias] = useState<Via[]>([])
  const [etiquetas, setEtiquetas] = useState<Etiqueta[]>([])
  const [interacciones, setInteracciones] = useState<Interaccion[]>([])
  const [tipoVia, setTipoVia] = useState<TipoVia>('telefono')
  const [valorVia, setValorVia] = useState('')
  const [textoEtiqueta, setTextoEtiqueta] = useState('')
  const [fecha, setFecha] = useState('')
  const [notaInteraccion, setNotaInteraccion] = useState('')
  const [viaInteraccion, setViaInteraccion] = useState('')
  const [propiedades, setPropiedades] = useState<Propiedad[]>([])
  const [vinculos, setVinculos] = useState<VinculoPropiedad[]>([])
  const [propiedadId, setPropiedadId] = useState('')
  const [rol, setRol] = useState<Rol | ''>('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    let vigente = true
    listarPersonas()
      .then((personas) => {
        if (!vigente) return
        const persona = personas.find((item) => item.id === id)
        if (!persona) throw new Error('No se encontró la persona.')
        cargar(persona)
      })
      .catch((fallo: Error) => {
        if (vigente) setError(fallo.message)
      })
    listarPropiedades()
      .then((lista) => {
        if (vigente) setPropiedades(lista)
      })
      .catch((fallo: Error) => {
        if (vigente) setError(fallo.message)
      })
    vinculosDePersona(id)
      .then((lista) => {
        if (vigente) setVinculos(lista)
      })
      .catch((fallo: Error) => {
        if (vigente) setError(fallo.message)
      })
    return () => {
      vigente = false
    }
  }, [id])

  function cargar(persona: Persona) {
    setNombre(persona.nombre)
    setNotas(persona.notas)
    setCadencia(persona.cadencia ?? '')
    setVias(persona.vias)
    setEtiquetas(persona.etiquetas)
    setInteracciones(persona.interacciones)
  }

  function agregarVia() {
    const valor = valorVia.trim()
    if (!valor) return
    setVias((actuales) => [
      ...actuales,
      { id: nuevaId(), tipo: tipoVia, valor, principal: actuales.length === 0 },
    ])
    setValorVia('')
  }

  function agregarEtiqueta() {
    const texto = textoEtiqueta.trim()
    if (!texto) return
    setEtiquetas((actuales) => [...actuales, { id: nuevaId(), texto }])
    setTextoEtiqueta('')
  }

  function anotarInteraccion() {
    if (!fecha) return
    setInteracciones((actuales) => [
      ...actuales,
      { id: nuevaId(), fecha, nota: notaInteraccion, viaId: viaInteraccion || null },
    ])
    setFecha('')
    setNotaInteraccion('')
    setViaInteraccion('')
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setError('')
    try {
      if (etiquetas.some((etiqueta) => etiqueta.texto.trim() === '')) {
        throw new Error('La etiqueta no puede quedar vacía.')
      }
      await guardarPersona({
        id: id ?? undefined,
        nombre,
        notas,
        cadencia,
        vias,
        etiquetas,
        interacciones,
      })
      onVolver()
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar.')
    }
  }

  async function vincular() {
    if (!id || !propiedadId || (rol !== 'dueno' && rol !== 'ocupante' && rol !== 'proveedor')) {
      setError('Elegí la propiedad y el rol.')
      return
    }
    try {
      await crearVinculo(id, propiedadId, rol)
      setVinculos(await vinculosDePersona(id))
      setPropiedadId('')
      setRol('')
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo vincular.')
    }
  }

  async function cambiarRol(vinculoId: string, siguiente: Rol) {
    await corregirRol(vinculoId, siguiente)
    if (id) setVinculos(await vinculosDePersona(id))
  }

  const ultimo = ultimoContacto({
    id: id ?? '',
    nombre,
    notas,
    cadencia: cadencia.trim() ? cadencia : null,
    vias,
    etiquetas,
    interacciones,
  })

  return (
    <main>
      <h1>Persona</h1>
      <button type="button" onClick={onVolver}>
        Volver
      </button>
      <form onSubmit={(evento) => void guardar(evento)}>
        <label>
          Nombre
          <input required value={nombre} onChange={(evento) => setNombre(evento.target.value)} />
        </label>
        <label>
          Notas
          <textarea value={notas} onChange={(evento) => setNotas(evento.target.value)} />
        </label>
        <label>
          Cadencia
          <input value={cadencia} onChange={(evento) => setCadencia(evento.target.value)} />
        </label>
        <p>{ultimo ? `Último contacto: ${formatoFecha(ultimo)}` : 'Sin último contacto'}</p>
        <h2>Vías de contacto</h2>
        {vias.length === 0 ? <p>Sin vías</p> : null}
        <ul aria-label="Vías">
          {vias.map((via) => (
            <li key={via.id}>
              <label>
                Tipo de {via.valor}
                <select
                  value={via.tipo}
                  onChange={(evento) =>
                    setVias((actuales) =>
                      actuales.map((item) =>
                        item.id === via.id ? { ...item, tipo: evento.target.value as TipoVia } : item,
                      ),
                    )
                  }
                >
                  <option value="telefono">Teléfono</option>
                  <option value="email">Email</option>
                  <option value="otro">Otro</option>
                </select>
              </label>
              <label>
                Valor de {via.valor}
                <input
                  value={via.valor}
                  onChange={(evento) =>
                    setVias((actuales) =>
                      actuales.map((item) => (item.id === via.id ? { ...item, valor: evento.target.value } : item)),
                    )
                  }
                />
              </label>
              <label>
                <input
                  type="radio"
                  name="principal"
                  checked={via.principal}
                  onChange={() =>
                    setVias((actuales) => actuales.map((item) => ({ ...item, principal: item.id === via.id })))
                  }
                />
                Principal {via.valor}
              </label>
            </li>
          ))}
        </ul>
        <label>
          Tipo de la vía
          <select value={tipoVia} onChange={(evento) => setTipoVia(evento.target.value as TipoVia)}>
            <option value="telefono">Teléfono</option>
            <option value="email">Email</option>
            <option value="otro">Otro</option>
          </select>
        </label>
        <label>
          Valor de la vía
          <input value={valorVia} onChange={(evento) => setValorVia(evento.target.value)} />
        </label>
        <button type="button" onClick={agregarVia}>
          Agregar vía
        </button>
        <h2>Etiquetas</h2>
        <ul aria-label="Etiquetas">
          {etiquetas.map((etiqueta) => (
            <li key={etiqueta.id}>
              <label>
                Texto de la etiqueta
                <input
                  value={etiqueta.texto}
                  onChange={(evento) =>
                    setEtiquetas((actuales) =>
                      actuales.map((item) => (item.id === etiqueta.id ? { ...item, texto: evento.target.value } : item)),
                    )
                  }
                />
              </label>
            </li>
          ))}
        </ul>
        <label>
          Etiqueta
          <input value={textoEtiqueta} onChange={(evento) => setTextoEtiqueta(evento.target.value)} />
        </label>
        <button type="button" onClick={agregarEtiqueta}>
          Agregar etiqueta
        </button>
        <h2>Interacciones</h2>
        <ul aria-label="Interacciones">
          {interacciones.map((interaccion) => (
            <li key={interaccion.id}>
              <label>
                Fecha
                <input
                  type="date"
                  value={interaccion.fecha}
                  onChange={(evento) =>
                    setInteracciones((actuales) =>
                      actuales.map((item) =>
                        item.id === interaccion.id ? { ...item, fecha: evento.target.value } : item,
                      ),
                    )
                  }
                />
              </label>
              <label>
                Nota de la interacción
                <input
                  value={interaccion.nota}
                  onChange={(evento) =>
                    setInteracciones((actuales) =>
                      actuales.map((item) => (item.id === interaccion.id ? { ...item, nota: evento.target.value } : item)),
                    )
                  }
                />
              </label>
              <label>
                Vía de la interacción
                <select
                  value={interaccion.viaId ?? ''}
                  onChange={(evento) =>
                    setInteracciones((actuales) =>
                      actuales.map((item) =>
                        item.id === interaccion.id ? { ...item, viaId: evento.target.value || null } : item,
                      ),
                    )
                  }
                >
                  <option value="">Sin vía</option>
                  {vias.map((via) => (
                    <option key={via.id} value={via.id}>
                      {via.valor}
                    </option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
        <label>
          Fecha de la interacción
          <input type="date" value={fecha} onChange={(evento) => setFecha(evento.target.value)} />
        </label>
        <label>
          Nota para anotar
          <input value={notaInteraccion} onChange={(evento) => setNotaInteraccion(evento.target.value)} />
        </label>
        <label>
          Vía para anotar
          <select value={viaInteraccion} onChange={(evento) => setViaInteraccion(evento.target.value)}>
            <option value="">Sin vía</option>
            {vias.map((via) => (
              <option key={via.id} value={via.id}>
                {via.valor}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={anotarInteraccion}>
          Anotar interacción
        </button>
        <button type="submit">Guardar</button>
      </form>
      {id ? (
        <section aria-label="Propiedades vinculadas">
          <h2>Propiedades vinculadas</h2>
          {vinculos.length === 0 ? <p>Sin vínculos</p> : null}
          <ul aria-label="Vínculos de la persona">
            {vinculos.map((vinculo) => (
              <li key={vinculo.id}>
                {vinculo.resumen} · {etiquetaRol(vinculo.rol)}
                <label>
                  Rol en {vinculo.resumen}
                  <select value={vinculo.rol} onChange={(evento) => void cambiarRol(vinculo.id, evento.target.value as Rol)}>
                    <option value="dueno">Dueño</option>
                    <option value="ocupante">Ocupante</option>
                    <option value="proveedor">Proveedor</option>
                  </select>
                </label>
              </li>
            ))}
          </ul>
          <label>
            Propiedad del vínculo
            <select value={propiedadId} onChange={(evento) => setPropiedadId(evento.target.value)}>
              <option value="">Elegir</option>
              {propiedades.map((propiedad) => (
                <option key={propiedad.id} value={propiedad.id}>
                  {resumenDireccion(propiedad)}
                </option>
              ))}
            </select>
          </label>
          <RolSelect valor={rol} onChange={setRol} />
          <button type="button" onClick={() => void vincular()}>
            Vincular
          </button>
        </section>
      ) : null}
      {error ? (
        <p className="alerta" role="alert">
          {error}
        </p>
      ) : null}
    </main>
  )
}
