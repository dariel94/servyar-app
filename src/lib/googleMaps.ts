import { setOptions, importLibrary } from '@googlemaps/js-api-loader'

let initialized = false

export function initGoogleMaps(): boolean {
  const key = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined
  if (!key) return false
  if (!initialized) {
    setOptions({ key, language: 'es', region: 'AR', v: 'weekly' })
    initialized = true
  }
  return true
}

export { importLibrary }
