import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Presupuesto } from './types'

// ── Mock PocketBase singleton ─────────────────────────────────────────────────

const mockCollection = {
  getFullList: vi.fn(),
  getOne: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

vi.mock('../../lib/pocketbase', () => ({
  pb: {
    collection: vi.fn(() => mockCollection),
  },
}))

import {
  getPresupuestos,
  getPresupuesto,
  createPresupuesto,
  updatePresupuesto,
  deletePresupuesto,
} from './api'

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

beforeEach(() => {
  vi.clearAllMocks()
})

// ── getPresupuestos ───────────────────────────────────────────────────────────

describe('getPresupuestos', () => {
  it('calls getFullList on the presupuestos collection with correct options', async () => {
    mockCollection.getFullList.mockResolvedValue([])
    await getPresupuestos()
    expect(mockCollection.getFullList).toHaveBeenCalledWith({
      sort: '-fecha',
      expand: 'cliente',
      requestKey: 'presupuestos-list',
    })
  })

  it('returns the list of presupuestos', async () => {
    const list = [makePresupuesto()]
    mockCollection.getFullList.mockResolvedValue(list)
    const result = await getPresupuestos()
    expect(result).toEqual(list)
  })

  it('propagates errors', async () => {
    mockCollection.getFullList.mockRejectedValue(new Error('network error'))
    await expect(getPresupuestos()).rejects.toThrow('network error')
  })
})

// ── getPresupuesto ────────────────────────────────────────────────────────────

describe('getPresupuesto', () => {
  it('calls getOne with id and expands cliente', async () => {
    const pres = makePresupuesto()
    mockCollection.getOne.mockResolvedValue(pres)
    await getPresupuesto('pres1')
    expect(mockCollection.getOne).toHaveBeenCalledWith('pres1', { expand: 'cliente' })
  })

  it('returns the presupuesto record', async () => {
    const pres = makePresupuesto()
    mockCollection.getOne.mockResolvedValue(pres)
    const result = await getPresupuesto('pres1')
    expect(result).toEqual(pres)
  })

  it('propagates not-found errors', async () => {
    mockCollection.getOne.mockRejectedValue(new Error('404'))
    await expect(getPresupuesto('missing')).rejects.toThrow('404')
  })
})

// ── createPresupuesto ─────────────────────────────────────────────────────────

describe('createPresupuesto', () => {
  it('creates with the provided partial data', async () => {
    const pres = makePresupuesto()
    mockCollection.create.mockResolvedValue(pres)

    const data: Partial<Presupuesto> = {
      cliente: 'cliente1',
      nombre: 'Nuevo presupuesto',
      fecha: '2026-03-01',
      estado: 'borrador',
    }
    await createPresupuesto(data)
    expect(mockCollection.create).toHaveBeenCalledWith(data)
  })

  it('returns the created record', async () => {
    const pres = makePresupuesto({ nombre: 'Nuevo' })
    mockCollection.create.mockResolvedValue(pres)
    const result = await createPresupuesto({ nombre: 'Nuevo' })
    expect(result).toEqual(pres)
  })

  it('propagates validation errors', async () => {
    mockCollection.create.mockRejectedValue(new Error('invalid data'))
    await expect(createPresupuesto({})).rejects.toThrow('invalid data')
  })
})

// ── updatePresupuesto ─────────────────────────────────────────────────────────

describe('updatePresupuesto', () => {
  it('calls update with the id and partial data', async () => {
    const pres = makePresupuesto({ estado: 'enviado' })
    mockCollection.update.mockResolvedValue(pres)

    await updatePresupuesto('pres1', { estado: 'enviado' })
    expect(mockCollection.update).toHaveBeenCalledWith('pres1', { estado: 'enviado' })
  })

  it('returns the updated record', async () => {
    const pres = makePresupuesto({ monto_total: 9999 })
    mockCollection.update.mockResolvedValue(pres)
    const result = await updatePresupuesto('pres1', { monto_total: 9999 })
    expect(result).toEqual(pres)
  })
})

// ── deletePresupuesto ─────────────────────────────────────────────────────────

describe('deletePresupuesto', () => {
  it('calls delete with the correct id', async () => {
    mockCollection.delete.mockResolvedValue(true)
    await deletePresupuesto('pres1')
    expect(mockCollection.delete).toHaveBeenCalledWith('pres1')
  })

  it('propagates errors', async () => {
    mockCollection.delete.mockRejectedValue(new Error('delete failed'))
    await expect(deletePresupuesto('pres1')).rejects.toThrow('delete failed')
  })
})
