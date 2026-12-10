import { useEffect, useState } from 'react'
import { listarPropiedades } from '../api'
import { filtrarPropiedades } from '../filtros'
import { textoPropiedad } from '../formato'
import { filtrosVacios, type FiltrosPropiedad, type Moneda, type Propiedad, type TipoPropiedad } from '../tipos'

function enteroOVacio(texto: string): number | null {
  if (texto.trim() === '') return null
  return Number(texto)
}

function tope(monto: string, moneda: string): { monto: number; moneda: Moneda } | null {
  if (monto.trim() === '' || (moneda !== 'USD' && moneda !== 'UYU')) return null
  return { monto: Number(monto), moneda }
}

function siNo(texto: string): boolean | null {
  if (texto === 'si') return true
  if (texto === 'no') return false
  return null
}

export function Propiedades({ onAbrir }: { onAbrir: (id: string | null) => void }) {
  const [propiedades, setPropiedades] = useState<Propiedad[]>([])
  const [filtros, setFiltros] = useState<FiltrosPropiedad>(filtrosVacios)
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const [dormitorios, setDormitorios] = useState('')
  const [banos, setBanos] = useState('')
  const [garage, setGarage] = useState('')
  const [piscina, setPiscina] = useState('')
  const [barbacoa, setBarbacoa] = useState('')
  const [topeAlquiler, setTopeAlquiler] = useState('')
  const [monedaAlquiler, setMonedaAlquiler] = useState('')
  const [topeVenta, setTopeVenta] = useState('')
  const [monedaVenta, setMonedaVenta] = useState('')

  useEffect(() => {
    listarPropiedades().then(setPropiedades).catch((fallo: Error) => setError(fallo.message))
  }, [])

  useEffect(() => {
    setFiltros({
      tipo: filtros.tipo,
      dormitoriosMin: enteroOVacio(dormitorios),
      banosMin: enteroOVacio(banos),
      garage: siNo(garage),
      piscina: siNo(piscina),
      barbacoa: siNo(barbacoa),
      topeAlquiler: tope(topeAlquiler, monedaAlquiler),
      topeVenta: tope(topeVenta, monedaVenta),
    })
  }, [dormitorios, banos, garage, piscina, barbacoa, topeAlquiler, monedaAlquiler, topeVenta, monedaVenta, filtros.tipo])

  const visibles = filtrarPropiedades(propiedades, filtros, texto)

  return (
    <main>
      <h1>Propiedades</h1>
      <button type="button" onClick={() => onAbrir(null)}>
        Registrar propiedad
      </button>
      <label>
        Buscar
        <input value={texto} onChange={(evento) => setTexto(evento.target.value)} />
      </label>
      <label>
        Tipo
        <select
          value={filtros.tipo}
          onChange={(evento) => setFiltros({ ...filtros, tipo: evento.target.value as TipoPropiedad | '' })}
        >
          <option value="">Cualquiera</option>
          <option value="casa">Casa</option>
          <option value="departamento">Departamento</option>
          <option value="terreno">Terreno</option>
          <option value="otro">Otro</option>
        </select>
      </label>
      <label>
        Dormitorios, al menos
        <input type="number" min={0} value={dormitorios} onChange={(evento) => setDormitorios(evento.target.value)} />
      </label>
      <label>
        Baños, al menos
        <input type="number" min={0} value={banos} onChange={(evento) => setBanos(evento.target.value)} />
      </label>
      <Comodidad nombre="Garage" valor={garage} onChange={setGarage} />
      <Comodidad nombre="Piscina" valor={piscina} onChange={setPiscina} />
      <Comodidad nombre="Barbacoa" valor={barbacoa} onChange={setBarbacoa} />
      <label>
        Tope de alquiler
        <input value={topeAlquiler} onChange={(evento) => setTopeAlquiler(evento.target.value)} />
      </label>
      <label>
        Moneda del tope de alquiler
        <select value={monedaAlquiler} onChange={(evento) => setMonedaAlquiler(evento.target.value)}>
          <option value="">Cualquiera</option>
          <option value="USD">USD</option>
          <option value="UYU">UYU</option>
        </select>
      </label>
      <label>
        Tope de venta
        <input value={topeVenta} onChange={(evento) => setTopeVenta(evento.target.value)} />
      </label>
      <label>
        Moneda del tope de venta
        <select value={monedaVenta} onChange={(evento) => setMonedaVenta(evento.target.value)}>
          <option value="">Cualquiera</option>
          <option value="USD">USD</option>
          <option value="UYU">UYU</option>
        </select>
      </label>
      {error ? (
        <p className="alerta" role="alert">
          {error}
        </p>
      ) : null}
      <ul aria-label="Listado de propiedades">
        {visibles.map((propiedad) => (
          <li key={propiedad.id}>
            <button type="button" onClick={() => onAbrir(propiedad.id)}>
              {textoPropiedad(propiedad)}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

function Comodidad({
  nombre,
  valor,
  onChange,
}: {
  nombre: string
  valor: string
  onChange: (valor: string) => void
}) {
  return (
    <label>
      {nombre}
      <select value={valor} onChange={(evento) => onChange(evento.target.value)}>
        <option value="">Cualquiera</option>
        <option value="si">Sí</option>
        <option value="no">No</option>
      </select>
    </label>
  )
}
