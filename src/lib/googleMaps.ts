import { setOptions, importLibrary } from '@googlemaps/js-api-loader'

let initialized = false

export function initGoogleMaps(): boolean {
  const key = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined
  if (!key) return false
  if (!initialized) {
    setOptions({ key, language: 'es' })
    initialized = true
  }
  return true
}

export { importLibrary }
