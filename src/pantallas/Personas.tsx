import { useEffect, useState } from 'react'
import { listarPersonas } from '../api'
import { filtrarPersonas } from '../filtros'
import { textoPersona } from '../formato'
import type { Persona } from '../tipos'

export function Personas({ onAbrir }: { onAbrir: (id: string | null) => void }) {
  const [personas, setPersonas] = useState<Persona[]>([])
  const [texto, setTexto] = useState('')
  const [etiqueta, setEtiqueta] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    listarPersonas().then(setPersonas).catch((fallo: Error) => setError(fallo.message))
  }, [])

  const visibles = filtrarPersonas(personas, etiqueta, texto)

  return (
    <main>
      <h1>Personas</h1>
      <button type="button" onClick={() => onAbrir(null)}>
        Registrar persona
      </button>
      <label>
        Buscar
        <input value={texto} onChange={(evento) => setTexto(evento.target.value)} />
      </label>
      <label>
        Etiqueta del filtro
        <input value={etiqueta} onChange={(evento) => setEtiqueta(evento.target.value)} />
      </label>
      {error ? (
        <p className="alerta" role="alert">
          {error}
        </p>
      ) : null}
      <ul aria-label="Listado de personas">
        {visibles.map((persona) => (
          <li key={persona.id}>
            <button type="button" onClick={() => onAbrir(persona.id)}>
              {textoPersona(persona)}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
