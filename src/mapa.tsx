import { useRef, useState } from 'react'
import { Draggable, Map, Marker } from 'pigeon-maps'
import type { Punto, Propiedad } from './tipos'
import { resumenDireccion } from './formato'

export const CENTRO: [number, number] = [-34.9011, -56.1645]

export function fijarCoordenada(valor: number): number {
  return Number(valor.toFixed(5))
}

export function MapaParaMarcar({
  punto,
  onChange,
}: {
  punto: Punto | null
  onChange: (punto: Punto) => void
}) {
  const [centro] = useState(punto)
  const ignoraClick = useRef(false)

  return (
    <div className="mapa" role="group" aria-label="Mapa para marcar el punto">
      <Map
        height={360}
        defaultCenter={centro ? [centro.latitud, centro.longitud] : CENTRO}
        defaultZoom={centro ? 15 : 12}
        onClick={({ latLng }) => {
          if (ignoraClick.current) {
            ignoraClick.current = false
            return
          }
          onChange({ latitud: fijarCoordenada(latLng[0]), longitud: fijarCoordenada(latLng[1]) })
        }}
      >
        {punto ? (
          <Draggable
            anchor={[punto.latitud, punto.longitud]}
            onDragEnd={(latLng) => {
              ignoraClick.current = true
              onChange({ latitud: fijarCoordenada(latLng[0]), longitud: fijarCoordenada(latLng[1]) })
            }}
          >
            <div className="pin" aria-label="Punto marcado" />
          </Draggable>
        ) : null}
      </Map>
    </div>
  )
}

export function MapaDePropiedades({ propiedades }: { propiedades: Propiedad[] }) {
  const conPunto = propiedades.filter((propiedad) => propiedad.punto)

  return (
    <>
      <div className="mapa" role="group" aria-label="Mapa de propiedades">
        <Map height={420} defaultCenter={CENTRO} defaultZoom={12}>
          {conPunto.map((propiedad) => (
            <Marker
              key={propiedad.id}
              anchor={[propiedad.punto!.latitud, propiedad.punto!.longitud]}
              className="marcador-propiedad"
            />
          ))}
        </Map>
      </div>
      <ul aria-label="Propiedades en el mapa">
        {conPunto.map((propiedad) => (
          <li key={propiedad.id}>{resumenDireccion(propiedad)}</li>
        ))}
      </ul>
    </>
  )
}
