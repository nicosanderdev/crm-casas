import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './cliente'
import { FormaPersona } from './pantallas/FormaPersona'
import { FormaPropiedad } from './pantallas/FormaPropiedad'
import { Ingreso } from './pantallas/Ingreso'
import { MapaPantalla } from './pantallas/MapaPantalla'
import { Personas } from './pantallas/Personas'
import { Propiedades } from './pantallas/Propiedades'

type Pantalla =
  | { nombre: 'propiedades' }
  | { nombre: 'propiedad'; id: string | null }
  | { nombre: 'personas' }
  | { nombre: 'persona'; id: string | null }
  | { nombre: 'mapa' }

export function App() {
  const [sesion, setSesion] = useState<Session | null>(null)
  const [sesionConsultada, setSesionConsultada] = useState(false)
  const [pantalla, setPantalla] = useState<Pantalla>({ nombre: 'propiedades' })

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session)
      setSesionConsultada(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_evento, siguiente) => {
      setSesion(siguiente)
      setSesionConsultada(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (!sesionConsultada) return <p>Cargando…</p>
  if (!sesion) return <Ingreso />

  return (
    <>
      <header>
        <nav aria-label="Secciones">
          <button type="button" onClick={() => setPantalla({ nombre: 'propiedades' })}>
            Propiedades
          </button>
          <button type="button" onClick={() => setPantalla({ nombre: 'personas' })}>
            Personas
          </button>
          <button type="button" onClick={() => setPantalla({ nombre: 'mapa' })}>
            Mapa
          </button>
          <button
            type="button"
            onClick={() => {
              void supabase.auth.signOut()
              setPantalla({ nombre: 'propiedades' })
            }}
          >
            Salir
          </button>
        </nav>
      </header>
      {pantalla.nombre === 'propiedades' ? (
        <Propiedades onAbrir={(id) => setPantalla({ nombre: 'propiedad', id })} />
      ) : null}
      {pantalla.nombre === 'propiedad' ? (
        <FormaPropiedad id={pantalla.id} onVolver={() => setPantalla({ nombre: 'propiedades' })} />
      ) : null}
      {pantalla.nombre === 'personas' ? (
        <Personas onAbrir={(id) => setPantalla({ nombre: 'persona', id })} />
      ) : null}
      {pantalla.nombre === 'persona' ? (
        <FormaPersona id={pantalla.id} onVolver={() => setPantalla({ nombre: 'personas' })} />
      ) : null}
      {pantalla.nombre === 'mapa' ? <MapaPantalla /> : null}
    </>
  )
}
