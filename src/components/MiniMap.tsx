import { MapContainer, TileLayer, CircleMarker } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { ExternalLink } from 'lucide-react'

interface Props {
  lat: number | string
  lng: number | string
  size?: string  // Tailwind w-* h-* classes, default 'w-24 h-24'
}

export default function MiniMap({ lat, lng, size = 'w-24 h-24' }: Props) {
  const latN = typeof lat === 'string' ? parseFloat(lat) : lat
  const lngN = typeof lng === 'string' ? parseFloat(lng) : lng
  if (!latN || !lngN || isNaN(latN) || isNaN(lngN)) return null

  return (
    <a
      href={`https://maps.google.com/?q=${latN},${lngN}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-block ${size} rounded-xl overflow-hidden relative isolate shrink-0`}
    >
      <MapContainer
        center={[latN, lngN]}
        zoom={15}
        scrollWheelZoom={false}
        dragging={false}
        zoomControl={false}
        attributionControl={false}
        doubleClickZoom={false}
        keyboard={false}
        style={{ height: '100%', width: '100%', pointerEvents: 'none' }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <CircleMarker
          center={[latN, lngN]}
          radius={8}
          pathOptions={{ color: '#0f766e', fillColor: '#0d9488', fillOpacity: 1, weight: 2.5 }}
        />
      </MapContainer>
      <div
        className="absolute bottom-1.5 right-1.5 flex items-center gap-0.5 bg-white/90 backdrop-blur-sm text-[9px] text-slate-600 font-medium px-1 py-0.5 rounded shadow-sm pointer-events-none"
        style={{ zIndex: 1000 }}
      >
        <ExternalLink size={8} />
        Maps
      </div>
    </a>
  )
}
