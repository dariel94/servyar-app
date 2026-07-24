import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getConfiguracion, updateConfiguracion } from '../api'

export function useConfiguracion() {
  return useQuery({
    queryKey: ['configuracion_sistema'],
    queryFn:  getConfiguracion,
  })
}

export function useUpdateConfiguracion(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (ips_permitidas: string) => updateConfiguracion(id, ips_permitidas),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['configuracion_sistema'] }),
  })
}
