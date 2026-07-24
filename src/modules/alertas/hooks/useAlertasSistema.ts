import { useQuery } from '@tanstack/react-query'
import { getAlertasSistemaHoy } from '../api'

export function useAlertasSistemaHoy() {
  return useQuery({
    queryKey: ['alertas-sistema', 'hoy'],
    queryFn: getAlertasSistemaHoy,
  })
}
