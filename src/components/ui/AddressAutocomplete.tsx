import { useEffect, useRef, useState } from 'react'
import { Loader2, MapPin } from 'lucide-react'
import { initGoogleMaps, importLibrary } from '../../lib/googleMaps'

export interface AddressResult {
  address: string
  lat: string
  lng: string
}

interface Props {
  defaultValue?: string
  name?: string
  onChange?: (value: string) => void
  onSelect: (result: AddressResult) => void
  placeholder?: string
}

const inputBase =
  'w-full border border-stone-200 rounded-xl py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500'

export default function AddressAutocomplete({
  defaultValue = '',
  name,
  onChange,
  onSelect,
  placeholder = 'Escribí la dirección…',
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const onChangeRef = useRef(onChange)
  const onSelectRef = useRef(onSelect)
  const valueRef = useRef(defaultValue)
  const [value, setValue] = useState(defaultValue)
  const [loading, setLoading] = useState(false)
  const [ready, setReady] = useState(false)
  const [apiError, setApiError] = useState(false)
  const hasKey = initGoogleMaps()

  useEffect(() => { onChangeRef.current = onChange }, [onChange])
  useEffect(() => { onSelectRef.current = onSelect }, [onSelect])

  function updateValue(nextValue: string) {
    valueRef.current = nextValue
    setValue(nextValue)
    onChangeRef.current?.(nextValue)
  }

  useEffect(() => {
    if (!hasKey || !hostRef.current) return

    let disposed = false
    let autocomplete: google.maps.places.PlaceAutocompleteElement | undefined

    setLoading(true)
    importLibrary('places')
      .then((placesLib: google.maps.PlacesLibrary) => {
        if (disposed || !hostRef.current) return

        autocomplete = new placesLib.PlaceAutocompleteElement({
          includedRegionCodes: ['ar'],
          name: name ?? null,
          placeholder,
          requestedLanguage: 'es',
          requestedRegion: 'ar',
        })
        autocomplete.value = valueRef.current
        autocomplete.className = 'servyar-address-autocomplete'

        autocomplete.addEventListener('input', () => {
          if (autocomplete) updateValue(autocomplete.value)
        })
        autocomplete.addEventListener('gmp-error', () => setApiError(true))
        autocomplete.addEventListener('gmp-select', async event => {
          const place = event.placePrediction.toPlace()
          await place.fetchFields({ fields: ['formattedAddress', 'location'] })
          if (!place.location) return

          const result: AddressResult = {
            address: place.formattedAddress ?? autocomplete?.value ?? '',
            lat: place.location.lat().toFixed(6),
            lng: place.location.lng().toFixed(6),
          }
          if (autocomplete) autocomplete.value = result.address
          updateValue(result.address)
          onSelectRef.current(result)
        })

        hostRef.current.replaceChildren(autocomplete)
        setReady(true)
        setLoading(false)
      })
      .catch(() => {
        if (!disposed) {
          setApiError(true)
          setLoading(false)
        }
      })

    return () => {
      disposed = true
      autocomplete?.remove()
    }
  }, [hasKey, name, placeholder])

  const showPlainInput = !hasKey || apiError || !ready

  return (
    <div className="relative">
      <MapPin
        size={15}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none z-10"
      />
      <div ref={hostRef} className={showPlainInput ? 'hidden' : undefined} />
      {showPlainInput && (
        <input
          name={name}
          value={value}
          onChange={event => updateValue(event.target.value)}
          placeholder={placeholder}
          className={`${inputBase} pl-9 pr-9`}
          autoComplete="off"
        />
      )}
      {loading && (
        <Loader2
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 animate-spin"
        />
      )}
    </div>
  )
}
