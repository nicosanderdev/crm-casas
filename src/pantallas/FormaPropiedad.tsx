import { useEffect, useState, type FormEvent } from 'react'
import { crearVinculo, corregirRol, guardarPropiedad, listarPersonas, listarPropiedades, vinculosDePropiedad } from '../api'
import { textoPunto } from '../formato'
import { MapaParaMarcar } from '../mapa'
import type { Persona, Propiedad, Punto, Rol, TipoPropiedad, VinculoPersona } from '../tipos'

const vacia: Omit<Propiedad, 'id'> = {
  tipo: 'casa',
  calleNumero: '',
  localidad: '',
  region: '',
  pais: '',
  referencia: '',
  dormitorios: 0,
  banos: 0,
  garage: false,
  piscina: false,
  barbacoa: false,
  alquiler: null,
  venta: null,
  punto: null,
}

function entero(texto: string): number {
  if (!/^\d+$/.test(texto.trim())) throw new Error('Dormitorios y baños tienen que ser números enteros, cero incluido.')
  return Number(texto)
}

function armarValor(monto: string, moneda: string, nombre: string): Propiedad['alquiler'] {
  const hayMonto = monto.trim() !== ''
  const hayMoneda = moneda === 'USD' || moneda === 'UYU'
  if (!hayMonto && !hayMoneda) return null
  if (!hayMonto || !hayMoneda) throw new Error(`El ${nombre} necesita monto y moneda, o quedar vacío.`)
  if (!/^\d+(\.\d+)?$/.test(monto.trim())) throw new Error(`El ${nombre} tiene que ser un número.`)
  return { monto: monto.trim(), moneda }
}

export function FormaPropiedad({ id, onVolver }: { id: string | null; onVolver: () => void }) {
  const [tipo, setTipo] = useState<TipoPropiedad | ''>('')
  const [calleNumero, setCalleNumero] = useState('')
  const [localidad, setLocalidad] = useState('')
  const [region, setRegion] = useState('')
  const [pais, setPais] = useState('')
  const [referencia, setReferencia] = useState('')
  const [dormitorios, setDormitorios] = useState('0')
  const [banos, setBanos] = useState('0')
  const [garage, setGarage] = useState(false)
  const [piscina, setPiscina] = useState(false)
  const [barbacoa, setBarbacoa] = useState(false)
  const [alquiler, setAlquiler] = useState('')
  const [monedaAlquiler, setMonedaAlquiler] = useState('')
  const [venta, setVenta] = useState('')
  const [monedaVenta, setMonedaVenta] = useState('')
  const [punto, setPunto] = useState<Punto | null>(null)
  const [listo, setListo] = useState(id == null)
  const [error, setError] = useState('')
  const [personas, setPersonas] = useState<Persona[]>([])
  const [vinculos, setVinculos] = useState<VinculoPersona[]>([])
  const [personaId, setPersonaId] = useState('')
  const [rol, setRol] = useState<Rol | ''>('')

  useEffect(() => {
    if (!id) return
    let vigente = true
    listarPropiedades()
      .then((propiedades) => {
        if (!vigente) return
        const propiedad = propiedades.find((item) => item.id === id)
        if (!propiedad) throw new Error('No se encontró la propiedad.')
        cargar(propiedad)
        setListo(true)
      })
      .catch((fallo: Error) => {
        if (vigente) setError(fallo.message)
      })
    vinculosDePropiedad(id)
      .then((lista) => {
        if (vigente) setVinculos(lista)
      })
      .catch((fallo: Error) => {
        if (vigente) setError(fallo.message)
      })
    listarPersonas()
      .then((lista) => {
        if (vigente) setPersonas(lista)
      })
      .catch((fallo: Error) => {
        if (vigente) setError(fallo.message)
      })
    return () => {
      vigente = false
    }
  }, [id])

  function cargar(propiedad: Propiedad) {
    setTipo(propiedad.tipo)
    setCalleNumero(propiedad.calleNumero)
    setLocalidad(propiedad.localidad)
    setRegion(propiedad.region)
    setPais(propiedad.pais)
    setReferencia(propiedad.referencia)
    setDormitorios(String(propiedad.dormitorios))
    setBanos(String(propiedad.banos))
    setGarage(propiedad.garage)
    setPiscina(propiedad.piscina)
    setBarbacoa(propiedad.barbacoa)
    setAlquiler(propiedad.alquiler?.monto ?? '')
    setMonedaAlquiler(propiedad.alquiler?.moneda ?? '')
    setVenta(propiedad.venta?.monto ?? '')
    setMonedaVenta(propiedad.venta?.moneda ?? '')
    setPunto(propiedad.punto)
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault()
    setError('')
    try {
      if (tipo !== 'casa' && tipo !== 'departamento' && tipo !== 'terreno' && tipo !== 'otro') {
        throw new Error('El tipo es obligatorio.')
      }
      const datos = {
        ...vacia,
        tipo,
        calleNumero,
        localidad,
        region,
        pais,
        referencia,
        dormitorios: entero(dormitorios),
        banos: entero(banos),
        garage,
        piscina,
        barbacoa,
        alquiler: armarValor(alquiler, monedaAlquiler, 'valor de alquiler'),
        venta: armarValor(venta, monedaVenta, 'valor de venta'),
        punto,
      }
      await guardarPropiedad(id ? { ...datos, id } : datos)
      onVolver()
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo guardar.')
    }
  }

  async function vincular() {
    if (!id || !personaId || (rol !== 'dueno' && rol !== 'ocupante' && rol !== 'proveedor')) {
      setError('Elegí la persona y el rol.')
      return
    }
    setError('')
    try {
      await crearVinculo(personaId, id, rol)
      setVinculos(await vinculosDePropiedad(id))
      setPersonaId('')
      setRol('')
    } catch (fallo) {
      setError(fallo instanceof Error ? fallo.message : 'No se pudo vincular.')
    }
  }

  async function cambiarRol(vinculoId: string, siguiente: Rol) {
    await corregirRol(vinculoId, siguiente)
    if (id) setVinculos(await vinculosDePropiedad(id))
  }

  return (
    <main>
      <h1>Propiedad</h1>
      <button type="button" onClick={onVolver}>
        Volver
      </button>
      <form onSubmit={(evento) => void guardar(evento)}>
        <label>
          Tipo
          <select required value={tipo} onChange={(evento) => setTipo(evento.target.value as TipoPropiedad | '')}>
            <option value="">Elegir</option>
            <option value="casa">Casa</option>
            <option value="departamento">Departamento</option>
            <option value="terreno">Terreno</option>
            <option value="otro">Otro</option>
          </select>
        </label>
        <label>
          Calle y número
          <input value={calleNumero} onChange={(evento) => setCalleNumero(evento.target.value)} />
        </label>
        <label>
          Localidad
          <input value={localidad} onChange={(evento) => setLocalidad(evento.target.value)} />
        </label>
        <label>
          Región
          <input value={region} onChange={(evento) => setRegion(evento.target.value)} />
        </label>
        <label>
          País
          <input value={pais} onChange={(evento) => setPais(evento.target.value)} />
        </label>
        <label>
          Referencia
          <input value={referencia} onChange={(evento) => setReferencia(evento.target.value)} />
        </label>
        <label>
          Dormitorios
          <input type="number" min={0} step={1} value={dormitorios} onChange={(evento) => setDormitorios(evento.target.value)} />
        </label>
        <label>
          Baños
          <input type="number" min={0} step={1} value={banos} onChange={(evento) => setBanos(evento.target.value)} />
        </label>
        <SiNo nombre="Garage" valor={garage} onChange={setGarage} />
        <SiNo nombre="Piscina" valor={piscina} onChange={setPiscina} />
        <SiNo nombre="Barbacoa" valor={barbacoa} onChange={setBarbacoa} />
        <label>
          Valor de alquiler
          <input value={alquiler} onChange={(evento) => setAlquiler(evento.target.value)} />
        </label>
        <label>
          Moneda del alquiler
          <select value={monedaAlquiler} onChange={(evento) => setMonedaAlquiler(evento.target.value)}>
            <option value="">Sin valor</option>
            <option value="USD">USD</option>
            <option value="UYU">UYU</option>
          </select>
        </label>
        <label>
          Valor de venta
          <input value={venta} onChange={(evento) => setVenta(evento.target.value)} />
        </label>
        <label>
          Moneda de la venta
          <select value={monedaVenta} onChange={(evento) => setMonedaVenta(evento.target.value)}>
            <option value="">Sin valor</option>
            <option value="USD">USD</option>
            <option value="UYU">UYU</option>
          </select>
        </label>
        {listo ? <MapaParaMarcar key={id ?? 'nueva'} punto={punto} onChange={setPunto} /> : null}
        <p>Punto: {textoPunto(punto)}</p>
        <button
          type="button"
          onClick={() => setPunto(null)}
        >
          Quitar punto
        </button>
        <button type="submit">Guardar</button>
      </form>
      {id ? (
        <section aria-label="Personas vinculadas">
          <h2>Personas vinculadas</h2>
          {vinculos.length === 0 ? <p>Sin vínculos</p> : null}
          <ul aria-label="Vínculos de la propiedad">
            {vinculos.map((vinculo) => (
              <li key={vinculo.id}>
                {vinculo.nombre}
                <label>
                  Rol de {vinculo.nombre}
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
            Persona del vínculo
            <select value={personaId} onChange={(evento) => setPersonaId(evento.target.value)}>
              <option value="">Elegir</option>
              {personas.map((persona) => (
                <option key={persona.id} value={persona.id}>
                  {persona.nombre}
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

function SiNo({ nombre, valor, onChange }: { nombre: string; valor: boolean; onChange: (valor: boolean) => void }) {
  return (
    <fieldset>
      <legend>{nombre}</legend>
      <label>
        <input type="radio" name={nombre} checked={valor} onChange={() => onChange(true)} /> Sí
      </label>
      <label>
        <input type="radio" name={nombre} checked={!valor} onChange={() => onChange(false)} /> No
      </label>
    </fieldset>
  )
}

export function RolSelect({ valor, onChange }: { valor: Rol | ''; onChange: (rol: Rol | '') => void }) {
  return (
    <label>
      Rol
      <select required value={valor} onChange={(evento) => onChange(evento.target.value as Rol | '')}>
        <option value="">Elegir</option>
        <option value="dueno">Dueño</option>
        <option value="ocupante">Ocupante</option>
        <option value="proveedor">Proveedor</option>
      </select>
    </label>
  )
}
