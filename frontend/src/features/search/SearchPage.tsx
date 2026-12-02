import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FormField, inputClass } from '../../components/FormField'
import { getSettings } from '../settings/SettingsPage'
import { geocode, listNiches, runSearch, type Place } from './api'

// Remember the last chosen place so the user does not retype it every time.
const STORAGE_KEY = 'leadsfinder.lastPlace'
const loadPlace = (): Place | null => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')
  } catch {
    return null
  }
}

/** Find businesses near a place and import them as leads. */
export function SearchPage() {
  const queryClient = useQueryClient()
  const [niche, setNiche] = useState('CLINIC')
  const [provider, setProvider] = useState('osm')
  const [radiusKm, setRadiusKm] = useState(5)
  const [place, setPlace] = useState<Place | null>(loadPlace)
  const [placeText, setPlaceText] = useState('')
  const [candidates, setCandidates] = useState<Place[]>([])
  const [locationError, setLocationError] = useState('')

  const niches = useQuery({ queryKey: ['niches'], queryFn: listNiches })
  const settings = useQuery({ queryKey: ['settings'], queryFn: getSettings }) // is a Google key saved?

  const choosePlace = (p: Place) => {
    setPlace(p)
    setCandidates([])
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  }

  // Look up a place name (e.g. "Porto").
  const lookup = useMutation({
    mutationFn: () => geocode(placeText),
    onSuccess: (places) => (places.length === 1 ? choosePlace(places[0]) : setCandidates(places)),
  })

  // "Near me" uses the system location when available.
  const useMyLocation = () => {
    setLocationError('')
    if (!navigator.geolocation) return setLocationError('Location is not available. Search a place by name instead.')
    navigator.geolocation.getCurrentPosition(
      (pos) => choosePlace({ label: 'My location', latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => setLocationError('Could not get your location. Search a place by name instead.'),
      { timeout: 10_000 },
    )
  }

  const search = useMutation({
    mutationFn: () => runSearch({ niche, latitude: place!.latitude, longitude: place!.longitude, radiusKm, provider }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leads'] }), // new leads must show up in the lists
  })

  return (
    <section className="max-w-xl space-y-5">
      <h2 className="text-2xl font-semibold">Find leads</h2>

      <FormField label="Business type">
        <select className={inputClass} value={niche} onChange={(e) => setNiche(e.target.value)}>
          {niches.data?.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}
        </select>
      </FormField>

      <FormField label="Data source">
        <select className={inputClass} value={provider} onChange={(e) => setProvider(e.target.value)}>
          <option value="osm">OpenStreetMap (free)</option>
          <option value="google" disabled={!settings.data?.googleConfigured}>
            Google Places{settings.data?.googleConfigured ? ' (uses your quota)' : ' (add a key in Settings)'}
          </option>
        </select>
      </FormField>

      <div className="space-y-2">
        <span className="block text-sm font-medium text-slate-700">Where</span>
        <div className="flex gap-2">
          <input className={inputClass} placeholder="City or address, e.g. Porto" value={placeText} maxLength={200}
            onChange={(e) => setPlaceText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && placeText.trim() && lookup.mutate()} />
          <button className="rounded border px-3 text-sm disabled:opacity-50" disabled={!placeText.trim() || lookup.isPending}
            onClick={() => lookup.mutate()}>Find</button>
          <button className="rounded border px-3 text-sm" onClick={useMyLocation}>Near me</button>
        </div>
        {lookup.isError && <p className="text-sm text-red-600">Place search failed. Try again in a moment.</p>}
        {lookup.isSuccess && lookup.data.length === 0 && <p className="text-sm text-slate-500">No place found.</p>}
        {locationError && <p className="text-sm text-red-600">{locationError}</p>}
        {candidates.length > 1 && (
          <ul className="rounded border bg-white text-sm">
            {candidates.map((c, i) => (
              <li key={i}><button className="w-full p-2 text-left hover:bg-slate-100" onClick={() => choosePlace(c)}>{c.label}</button></li>
            ))}
          </ul>
        )}
        {place && <p className="text-sm text-slate-600">Selected: <strong>{place.label}</strong></p>}
      </div>

      <FormField label={`Radius: ${radiusKm} km`}>
        <input type="range" min={1} max={50} value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))} className="w-full" />
      </FormField>

      <button className="rounded bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700 disabled:opacity-50"
        disabled={!place || search.isPending} onClick={() => search.mutate()}>
        {search.isPending ? 'Searching...' : 'Search'}
      </button>

      {search.isError && <p className="text-sm text-red-600">Search failed (the map service may be busy). Try again in a minute.</p>}
      {search.isSuccess && (
        <p className="rounded bg-green-50 p-3 text-sm text-green-800">
          Found {search.data.found} businesses: {search.data.added} new, {search.data.skipped} already saved.{' '}
          <Link to="/leads" className="underline">View leads</Link>
        </p>
      )}
    </section>
  )
}
