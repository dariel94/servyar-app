import { useEffect, useRef, useState } from 'react'
import { MapPin, Loader2 } from 'lucide-react'
import { initGoogleMaps, importLibrary } from '../../lib/googleMaps'

export interface AddressResult {
  address: string
  lat: string
  lng: string
}

interface Props {
  defaultValue?: string
  onSelect: (result: AddressResult) => void
  placeholder?: string
}

const inputBase =
  'w-full border border-stone-200 rounded-xl py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500'

export default function AddressAutocomplete({
  defaultValue = '',
  onSelect,
  placeholder = 'Escribí la dirección…',
}: Props) {
  const inputRef    = useRef<HTMLInputElement>(null)
  const onSelectRef = useRef(onSelect)
  const [value, setValue]     = useState(defaultValue)
  const [loading, setLoading] = useState(false)
  const hasKey = initGoogleMaps()

  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])

  useEffect(() => {
    if (!hasKey || !inputRef.current) return

    setLoading(true)
    importLibrary('places')
      .then((placesLib: google.maps.PlacesLibrary) => {
        setLoading(false)
        if (!inputRef.current) return

        const ac = new placesLib.Autocomplete(inputRef.current, {
          types: ['address'],
          componentRestrictions: { country: 'ar' },
          fields: ['formatted_address', 'geometry'],
        })

        ac.addListener('place_changed', () => {
          const place = ac.getPlace()
          if (!place.geometry?.location) return
          const result: AddressResult = {
            address: place.formatted_address ?? '',
            lat:     place.geometry.location.lat().toFixed(6),
            lng:     place.geometry.location.lng().toFixed(6),
          }
          setValue(result.address)
          onSelectRef.current(result)
        })
      })
      .catch(() => setLoading(false))
  }, [hasKey])

  // Sin API key → input de texto simple
  if (!hasKey) {
    return (
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={placeholder}
        className={`${inputBase} px-3`}
      />
    )
  }

  return (
    <div className="relative">
      <MapPin
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10"
      />
      <input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder={placeholder}
        className={`${inputBase} pl-9 pr-9`}
      />
      {loading && (
        <Loader2
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 animate-spin"
        />
      )}
    </div>
  )
}
