import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import type { Presupuesto } from '../types'

// ── Mock the api module ───────────────────────────────────────────────────────

vi.mock('../api', () => ({
  getPresupuestos: vi.fn(),
  getPresupuesto: vi.fn(),
  createPresupuesto: vi.fn(),
  updatePresupuesto: vi.fn(),
  deletePresupuesto: vi.fn(),
}))

import * as api from '../api'
import {
  usePresupuestos,
  usePresupuesto,
  useCreatePresupuesto,
  useUpdatePresupuesto,
  useDeletePresupuesto,
} from './usePresupuestos'

// ── Helpers ───────────────────────────────────────────────────────────────────

function makePresupuesto(overrides: Partial<Presupuesto> = {}): Presupuesto {
  return {
    id: 'pres1',
    collectionId: 'presupuestos',
    collectionName: 'presupuestos',
    created: '2026-01-01',
    updated: '2026-01-01',
    cliente: 'cliente1',
    nombre: 'Presupuesto de prueba',
    fecha: '2026-01-15',
    fecha_validez: '2026-02-15',
    estado: 'borrador',
    items: [],
    monto_total: 0,
    observaciones: '',
    notas_internas: '',
    ...overrides,
  }
}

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

// ── usePresupuestos ───────────────────────────────────────────────────────────

describe('usePresupuestos', () => {
  it('returns a list of presupuestos on success', async () => {
    const list = [makePresupuesto()]
    vi.mocked(api.getPresupuestos).mockResolvedValue(list)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePresupuestos(), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(list)
  })

  it('starts in loading state', () => {
    vi.mocked(api.getPresupuestos).mockReturnValue(new Promise(() => {}))

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePresupuestos(), { wrapper })

    expect(result.current.isLoading).toBe(true)
    expect(result.current.data).toBeUndefined()
  })

  it('exposes error state when the api call fails', async () => {
    vi.mocked(api.getPresupuestos).mockRejectedValue(new Error('server down'))

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePresupuestos(), { wrapper })

    await waitFor(() => expect(result.current.isError).toBe(true))
  })

  it('uses the ["presupuestos"] query key', async () => {
    vi.mocked(api.getPresupuestos).mockResolvedValue([])

    const { wrapper, qc } = createWrapper()
    renderHook(() => usePresupuestos(), { wrapper })

    await waitFor(() => {
      const cache = qc.getQueryData<Presupuesto[]>(['presupuestos'])
      expect(cache).toBeDefined()
    })
  })
})

// ── usePresupuesto ────────────────────────────────────────────────────────────

describe('usePresupuesto', () => {
  it('returns a single presupuesto by id', async () => {
    const pres = makePresupuesto()
    vi.mocked(api.getPresupuesto).mockResolvedValue(pres)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePresupuesto('pres1'), { wrapper })

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data).toEqual(pres)
    expect(vi.mocked(api.getPresupuesto)).toHaveBeenCalledWith('pres1')
  })

  it('is disabled (does not fetch) when id is empty string', async () => {
    const { wrapper } = createWrapper()
    const { result } = renderHook(() => usePresupuesto(''), { wrapper })

    await new Promise(r => setTimeout(r, 10))
    expect(result.current.fetchStatus).toBe('idle')
    expect(vi.mocked(api.getPresupuesto)).not.toHaveBeenCalled()
  })
})

// ── useCreatePresupuesto ──────────────────────────────────────────────────────

describe('useCreatePresupuesto', () => {
  it('calls createPresupuesto with the provided data', async () => {
    const pres = makePresupuesto()
    vi.mocked(api.createPresupuesto).mockResolvedValue(pres)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useCreatePresupuesto(), { wrapper })

    const payload: Partial<Presupuesto> = { nombre: 'Nuevo', cliente: 'c1', estado: 'borrador' }
    result.current.mutate(payload)

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.createPresupuesto)).toHaveBeenCalledWith(payload)
  })

  it('invalidates the presupuestos list on success', async () => {
    vi.mocked(api.createPresupuesto).mockResolvedValue(makePresupuesto())

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useCreatePresupuesto(), { wrapper })

    result.current.mutate({})
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['presupuestos'] })
  })

  it('exposes error when mutation fails', async () => {
    vi.mocked(api.createPresupuesto).mockRejectedValue(new Error('create failed'))

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useCreatePresupuesto(), { wrapper })

    result.current.mutate({})
    await waitFor(() => expect(result.current.isError).toBe(true))
  })
})

// ── useUpdatePresupuesto ──────────────────────────────────────────────────────

describe('useUpdatePresupuesto', () => {
  it('calls updatePresupuesto with bound id and partial data', async () => {
    const pres = makePresupuesto({ estado: 'enviado' })
    vi.mocked(api.updatePresupuesto).mockResolvedValue(pres)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useUpdatePresupuesto('pres1'), { wrapper })

    result.current.mutate({ estado: 'enviado' })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.updatePresupuesto)).toHaveBeenCalledWith('pres1', { estado: 'enviado' })
  })

  it('invalidates both the list and the specific detail key on success', async () => {
    vi.mocked(api.updatePresupuesto).mockResolvedValue(makePresupuesto())

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useUpdatePresupuesto('pres1'), { wrapper })

    result.current.mutate({})
    await waitFor(() => expect(result.current.isSuccess).toBe(true))

    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['presupuestos'] })
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['presupuesto', 'pres1'] })
  })
})

// ── useDeletePresupuesto ──────────────────────────────────────────────────────

describe('useDeletePresupuesto', () => {
  it('calls deletePresupuesto with the id', async () => {
    vi.mocked(api.deletePresupuesto).mockResolvedValue(true)

    const { wrapper } = createWrapper()
    const { result } = renderHook(() => useDeletePresupuesto(), { wrapper })

    result.current.mutate('pres1')
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(vi.mocked(api.deletePresupuesto)).toHaveBeenCalledWith('pres1')
  })

  it('invalidates the presupuestos list on success', async () => {
    vi.mocked(api.deletePresupuesto).mockResolvedValue(true)

    const { wrapper, qc } = createWrapper()
    const invalidateSpy = vi.spyOn(qc, 'invalidateQueries')
    const { result } = renderHook(() => useDeletePresupuesto(), { wrapper })

    result.current.mutate('pres1')
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['presupuestos'] })
  })
})
