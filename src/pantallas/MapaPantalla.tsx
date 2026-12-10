import { useEffect, useState } from 'react'
import { listarPropiedades } from '../api'
import { MapaDePropiedades } from '../mapa'
import type { Propiedad } from '../tipos'

export function MapaPantalla() {
  const [propiedades, setPropiedades] = useState<Propiedad[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    listarPropiedades().then(setPropiedades).catch((fallo: Error) => setError(fallo.message))
  }, [])

  return (
    <main>
      <h1>Mapa</h1>
      {error ? (
        <p className="alerta" role="alert">
          {error}
        </p>
      ) : null}
      <MapaDePropiedades propiedades={propiedades} />
    </main>
  )
}
