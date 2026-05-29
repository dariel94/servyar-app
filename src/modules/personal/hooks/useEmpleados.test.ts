import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import type { Empleado } from '../types'

// ── Mock the api module (not pb directly) ────────────────────────────────────
// Hook tests mock at the api layer so we can focus on React Query behaviour:
// query keys, enabled conditions, mutation side effects (cache invalidation).

vi.mock('../api', () => ({
  getEmpleados: vi.fn(),
  getEmpleado: vi.fn(),
  createEmpleado: vi.fn(),
  updateEmpleado: vi.fn(),
  deleteEmpleado: vi.fn(),
  linkUsuarioEmpleado: vi.fn(),
  getEmpleadoByUsuario: vi.fn(),
}))

import * as api from '../api'
import {
  useEmpleados,
  useEmpleado,
  useCreateEmpleado,
  useUpdateEmpleado,
  useDeleteEmpleado,
  useLinkUsuario,
  useEmpleadoByUsuario,
  empleadosKeys,
} from './useEmpleados'

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeEmpleado(overrides: Partial<Empleado> = {}): Empleado {
  return {
    id: 'emp1',
    collectionId: 'empleados',
    collectionName: 'empleados',
    created: '',
    updated: '',
    legajo_num: 'L001',
    nombre: 'Juan',
    apellido: 'Pérez',
    dni: '12345678',
    cuil: '20-12345678-9',
    fecha_nacimiento: '1990-01-01',
    nacionalidad: 'Argentina',
    estado_civil: 'soltero',
    domicilio: 'Calle Falsa 123',
    telefono: '1122334455',
    email: 'juan@example.com',
    fecha_ingreso: '2020-06-01',
    puesto: 'Vigilador',
    categoria: 'A',
    jornada: 'completa',
    obra_social: 'OSECAC',
    estado: 'activo',
    fecha_vencimiento_preocupacional: '',
    fecha_baja: '',
    motivo_baja: '',
    observaciones: '',
    antecedentes: '',
    referencias: '',
    foto: '',
    ...overrides,
  }
}

/** Creates an isolated QueryClient + wrapper per test to avoid state leakage */
function createWrapper() {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  const Wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: qc }, children)
  return { wrapper: Wrapper, qc }
}

beforeEach(() => {
  vi.clearAllMocks()
})

// ── empleadosKeys ─────────────────────────────────────────────────────────────

describe('empleadosKeys', () => {
  it('all key is ["empleados"]', () => {
    expect(empleadosKeys.all).toEqual(['empleados'])
  })

  it('list key includes search term', () => {
    expect(empleadosKeys.list('foo')).toEqual(['empleados', 'list', 'foo'])
  })

  it('detail key includes id', () => {
    expect(empleadosKeys.detail('emp1')).toEqual(['empleados', 'detail', 'emp1'])
  })
})

// ── useEmpleados ──────────────────────────────────────────────────────────────

describe('useEmpleados', () => {
  it('returns data on success', async () => {
    const employees = [makeEmpleado()]
    vi.mocked(api.getEmpleados).mockResolvedValue(employees)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleados(), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(employees)
  })

  it('passes the search string to the api function', async () => {
    vi.mocked(api.getEmpleados).mockResolvedValue([])

    const { wrapper } = createWrapper()
    renderHook(() => useEmpleados('perez'), { wrapper })

    await waitFor(() => expect(vi.mocked(api.getEmpleados)).toHaveBeenCalledWith('perez'))
  })

  it('uses empty string as default search', async () => {
    vi.mocked(api.getEmpleados).mockResolvedValue([])

    const { wrapper } = createWrapper()
    renderHook(() => useEmpleados(), { wrapper })

    await waitFor(() => expect(vi.mocked(api.getEmpleados)).toHaveBeenCalledWith(''))
  })

  it('exposes error state when the api call fails', async () => {
    vi.mocked(api.getEmpleados).mockRejectedValue(new Error('server down'))

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleados(), { wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toBeInstanceOf(Error)
  })

  it('is initially in loading state', () => {
    vi.mocked(api.getEmpleados).mockReturnValue(new Promise(() => {})) // never resolves

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleados(), { wrapper })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined()
  })
})

// ── useEmpleado ───────────────────────────────────────────────────────────────

describe('useEmpleado', () => {
  it('fetches a single employee by id', async () => {
    const emp = makeEmpleado()
    vi.mocked(api.getEmpleado).mockResolvedValue(emp)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleado('emp1'), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(emp)
    expect(vi.mocked(api.getEmpleado)).toHaveBeenCalledWith('emp1')
  })

  it('is disabled (does not fetch) when id is empty string', async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleado(''), { wrapper })

    // Give React Query a tick to run — it should NOT have called the api
    await new Promise(r => setTimeout(r, 10))
    expect(result.current.fetchStatus).toBe('idle')
    expect(vi.mocked(api.getEmpleado)).not.toHaveBeenCalled()
  })
})

// ── useCreateEmpleado ─────────────────────────────────────────────────────────

describe('useCreateEmpleado', () => {
  it('calls createEmpleado with the FormData and returns the new record', async () => {
    const newEmp = makeEmpleado({ id: 'emp-new' })
    vi.mocked(api.createEmpleado).mockResolvedValue(newEmp)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useCreateEmpleado(), { wrapper })

    const fd = new FormData()
    fd.append('nombre', 'Ana')
    result.current.mutate(fd)

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.createEmpleado)).toHaveBeenCalledWith(fd)
    expect(result.current.data).toEqual(newEmp)
  })

  it('exposes error when mutation fails', async () => {
    vi.mocked(api.createEmpleado).mockRejectedValue(new Error('create failed'))

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useCreateEmpleado(), { wrapper })

    result.current.mutate(new FormData())
    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error).toBeInstanceOf(Error)
  })

  it('invalidates the empleados query key on success', async () => {
    const newEmp = makeEmpleado()
    vi.mocked(api.createEmpleado).mockResolvedValue(newEmp)

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useCreateEmpleado(), { wrapper })

    result.current.mutate(new FormData())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['empleados'] })
  })
})

// ── useUpdateEmpleado ─────────────────────────────────────────────────────────

describe('useUpdateEmpleado', () => {
  it('calls updateEmpleado with id and FormData', async () => {
    const updated = makeEmpleado({ nombre: 'Carlos' })
    vi.mocked(api.updateEmpleado).mockResolvedValue(updated)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useUpdateEmpleado('emp1'), { wrapper })

    const fd = new FormData()
    fd.append('nombre', 'Carlos')
    result.current.mutate(fd)

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.updateEmpleado)).toHaveBeenCalledWith('emp1', fd)
  })

  it('invalidates empleados keys on success', async () => {
    vi.mocked(api.updateEmpleado).mockResolvedValue(makeEmpleado())

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useUpdateEmpleado('emp1'), { wrapper })

    result.current.mutate(new FormData())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['empleados'] })
  })
})

// ── useDeleteEmpleado ─────────────────────────────────────────────────────────

describe('useDeleteEmpleado', () => {
  it('calls deleteEmpleado with the id', async () => {
    vi.mocked(api.deleteEmpleado).mockResolvedValue(true)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useDeleteEmpleado(), { wrapper })

    result.current.mutate('emp1')
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.deleteEmpleado)).toHaveBeenCalledWith('emp1')
  })

  it('invalidates empleados keys on success', async () => {
    vi.mocked(api.deleteEmpleado).mockResolvedValue(true)

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useDeleteEmpleado(), { wrapper })

    result.current.mutate('emp1')
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['empleados'] })
  })
})

// ── useLinkUsuario ────────────────────────────────────────────────────────────

describe('useLinkUsuario', () => {
  it('links a user account to an employee', async () => {
    vi.mocked(api.linkUsuarioEmpleado).mockResolvedValue(makeEmpleado({ usuario: 'u1' }))

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useLinkUsuario('emp1'), { wrapper })

    result.current.mutate('u1')
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.linkUsuarioEmpleado)).toHaveBeenCalledWith('emp1', 'u1')
  })

  it('unlinks by passing null', async () => {
    vi.mocked(api.linkUsuarioEmpleado).mockResolvedValue(makeEmpleado())

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useLinkUsuario('emp1'), { wrapper })

    result.current.mutate(null)
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.linkUsuarioEmpleado)).toHaveBeenCalledWith('emp1', null)
  })

  it('invalidates only the specific employee detail key', async () => {
    vi.mocked(api.linkUsuarioEmpleado).mockResolvedValue(makeEmpleado())

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useLinkUsuario('emp1'), { wrapper })

    result.current.mutate('u1')
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: ['empleados', 'detail', 'emp1'],
    })
  })
})

// ── useEmpleadoByUsuario ──────────────────────────────────────────────────────

describe('useEmpleadoByUsuario', () => {
  it('fetches the employee linked to a user', async () => {
    const emp = makeEmpleado({ usuario: 'u1' })
    vi.mocked(api.getEmpleadoByUsuario).mockResolvedValue(emp)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleadoByUsuario('u1'), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(emp)
  })

  it('returns null data when no employee is linked', async () => {
    vi.mocked(api.getEmpleadoByUsuario).mockResolvedValue(null)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleadoByUsuario('ghost'), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toBeNull()
  })

  it('is disabled when usuarioId is empty string', async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useEmpleadoByUsuario(''), { wrapper })

    await new Promise(r => setTimeout(r, 10))
    expect(result.current.fetchStatus).toBe('idle')
    expect(vi.mocked(api.getEmpleadoByUsuario)).not.toHaveBeenCalled()
  })
})
