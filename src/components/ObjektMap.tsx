import { useEffect, useRef } from 'react'

// Leaflet-Detailkarte für ein einzelnes Objekt — Basemap + Marker.
// Wird nur clientseitig initialisiert (dynamischer Import).

export default function ObjektMap({
  lat,
  lng,
  titel,
  color = '#B7410E',
  geschaetzt = false,
}: {
  lat: number
  lng: number
  titel: string
  color?: string
  geschaetzt?: boolean
}) {
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !mapRef.current) return

    let map: any

    import('leaflet').then((L) => {
      const lib = L.default
      if (!mapRef.current) return

      map = lib
        .map(mapRef.current, {
          zoomControl: true,
          scrollWheelZoom: false,
        })
        .setView([lat, lng], geschaetzt ? 12 : 16)

      lib
        .tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
          maxZoom: 19,
        })
        .addTo(map)

      const marker = lib
        .circleMarker([lat, lng], {
          radius: 10,
          color: '#fff',
          weight: 2,
          fillColor: color,
          fillOpacity: 0.95,
        })
        .addTo(map)

      marker.bindTooltip(geschaetzt ? `${titel} (ungefähre Lage)` : titel, {
        direction: 'top',
        offset: [0, -10],
        className: 'bezirk-tooltip',
      })

      if (geschaetzt) {
        lib
          .circle([lat, lng], {
            radius: 1500,
            color,
            weight: 1.5,
            dashArray: '6 6',
            fillColor: color,
            fillOpacity: 0.08,
          })
          .addTo(map)
      }
    })

    return () => {
      if (map) map.remove()
    }
  }, [lat, lng, titel, color, geschaetzt])

  return <div ref={mapRef} className="h-[380px] w-full" />
}
