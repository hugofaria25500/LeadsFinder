import { useQuery } from '@tanstack/react-query'
import 'leaflet/dist/leaflet.css'
import { useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { apiFetch } from '../../api/client'
import { FormField } from '../../components/FormField'
import { STATUS_LABEL, type LeadStatus } from '../leads/types'
import { distanceKm, type LatLng } from './geo'

interface MapPoint extends LatLng {
  id: number
  name: string
  opportunityScore: number
  status: LeadStatus
}

// The place chosen on the "Find leads" screen is reused as the centre of the map.
function savedCenter(): LatLng | null {
  try {
    return JSON.parse(localStorage.getItem('leadsfinder.lastPlace') ?? 'null')
  } catch {
    return null
  }
}

const colorFor = (score: number) => (score >= 60 ? '#16a34a' : score >= 35 ? '#d97706' : '#64748b')

/** Leads as coloured dots on an OpenStreetMap map: green = hot, amber = decent, grey = low score. */
export function MapPage() {
  const [minScore, setMinScore] = useState(0)
  const [maxKm, setMaxKm] = useState(50)
  const center = useMemo(savedCenter, [])

  const { data = [], isPending, isError } = useQuery({
    queryKey: ['map'],
    queryFn: () => apiFetch<MapPoint[]>('/api/leads/map'),
  })

  // Filter in the browser: instant, and the list is small (capped at 2000 by the server).
  const visible = data.filter(
    (p) => p.opportunityScore >= minScore && (!center || distanceKm(center, p) <= maxKm),
  )
  const mapCenter: [number, number] = center
    ? [center.latitude, center.longitude]
    : data[0] ? [data[0].latitude, data[0].longitude] : [39.5, -8] // default: Portugal

  return (
    <section className="flex h-full flex-col gap-3">
      <div className="flex items-end gap-6">
        <h2 className="text-2xl font-semibold">Map</h2>
        <FormField label={`Min score: ${minScore}`}>
          <input type="range" min={0} max={100} value={minScore} onChange={(e) => setMinScore(Number(e.target.value))} />
        </FormField>
        {center && (
          <FormField label={`Within ${maxKm} km of your search place`}>
            <input type="range" min={1} max={50} value={maxKm} onChange={(e) => setMaxKm(Number(e.target.value))} />
          </FormField>
        )}
        <p className="pb-2 text-sm text-slate-500">{visible.length} of {data.length} leads</p>
      </div>

      {isPending && <p className="text-sm text-slate-500">Loading...</p>}
      {isError && <p className="text-sm text-red-600">Could not load the map data.</p>}
      {!isPending && data.length === 0 && (
        <p className="text-sm text-slate-500">No leads with a location yet. Use <Link to="/search" className="underline">Find leads</Link>.</p>
      )}

      <MapContainer center={mapCenter} zoom={12} className="min-h-[28rem] flex-1 rounded border border-slate-200">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {visible.map((p) => (
          <CircleMarker key={p.id} center={[p.latitude, p.longitude]} radius={8}
            pathOptions={{ color: colorFor(p.opportunityScore), fillOpacity: 0.7 }}>
            <Popup>
              {/* Text only: React escapes the lead name, so it cannot inject HTML into the popup. */}
              <Link to={`/leads/${p.id}`} className="font-medium">{p.name}</Link>
              <br />
              Score {p.opportunityScore} · {STATUS_LABEL[p.status]}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </section>
  )
}
