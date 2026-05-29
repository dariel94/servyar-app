import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Empleado, Documento } from './types'

// ── Mock the PocketBase singleton ─────────────────────────────────────────────
// vi.mock factories are hoisted to the top of the file by Vitest, so any
// variables they reference must also be hoisted with vi.hoisted().

const { mockCollection, mockFiles } = vi.hoisted(() => {
  const mockCollection = {
    getFullList: vi.fn(),
    getOne: vi.fn(),
    getFirstListItem: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  }
  const mockFiles = {
    getURL: vi.fn(),
  }
  return { mockCollection, mockFiles }
})

vi.mock('../../lib/pocketbase', () => ({
  pb: {
    collection: vi.fn(() => mockCollection),
    files: mockFiles,
  },
}))

import {
  getEmpleados,
  getEmpleado,
  createEmpleado,
  updateEmpleado,
  deleteEmpleado,
  linkUsuarioEmpleado,
  getEmpleadoByUsuario,
  getFotoUrl,
  getDocumentos,
  createDocumento,
  deleteDocumento,
  getArchivoUrl,
} from './api'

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

function makeDocumento(overrides: Partial<Documento> = {}): Documento {
  return {
    id: 'doc1',
    collectionId: 'documentos',
    collectionName: 'documentos',
    created: '',
    updated: '',
    empleado: 'emp1',
    tipo: 'dni',
    archivo: '',
    fecha_vencimiento: null,
    estado: 'vigente',
    ...overrides,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

// ── getEmpleados ──────────────────────────────────────────────────────────────

describe('getEmpleados', () => {
  it('calls getFullList on the empleados collection with no filter when search is empty', async () => {
    mockCollection.getFullList.mockResolvedValue([])
    await getEmpleados()
    expect(mockCollection.getFullList).toHaveBeenCalledWith({
      sort: 'apellido,nombre',
      filter: '',
    })
  })

  it('passes a multi-field filter when search is provided', async () => {
    mockCollection.getFullList.mockResolvedValue([])
    await getEmpleados('juan')
    expect(mockCollection.getFullList).toHaveBeenCalledWith({
      sort: 'apellido,nombre',
      filter: 'nombre ~ "juan" || apellido ~ "juan" || dni ~ "juan"',
    })
  })

  it('returns the list of employees from PocketBase', async () => {
    const employees = [makeEmpleado()]
    mockCollection.getFullList.mockResolvedValue(employees)
    const result = await getEmpleados()
    expect(result).toEqual(employees)
  })

  it('propagates errors from PocketBase', async () => {
    mockCollection.getFullList.mockRejectedValue(new Error('network error'))
    await expect(getEmpleados()).rejects.toThrow('network error')
  })
})

// ── getEmpleado ───────────────────────────────────────────────────────────────

describe('getEmpleado', () => {
  it('calls getOne with the correct id', async () => {
    const emp = makeEmpleado()
    mockCollection.getOne.mockResolvedValue(emp)
    await getEmpleado('emp1')
    expect(mockCollection.getOne).toHaveBeenCalledWith('emp1')
  })

  it('returns the employee record', async () => {
    const emp = makeEmpleado()
    mockCollection.getOne.mockResolvedValue(emp)
    const result = await getEmpleado('emp1')
    expect(result).toEqual(emp)
  })

  it('propagates errors from PocketBase', async () => {
    mockCollection.getOne.mockRejectedValue(new Error('not found'))
    await expect(getEmpleado('missing')).rejects.toThrow('not found')
  })
})

// ── createEmpleado ────────────────────────────────────────────────────────────
// This uses the split-FormData pattern: JSON body first, then separate FormData
// upload only when a non-empty file is attached.

describe('createEmpleado', () => {
  it('creates with JSON body (text fields only) when no photo is provided', async () => {
    const created = makeEmpleado({ id: 'emp-new' })
    mockCollection.create.mockResolvedValue(created)

    const fd = new FormData()
    fd.append('nombre', 'Ana')
    fd.append('apellido', 'García')
    // foto is intentionally absent

    await createEmpleado(fd)

    expect(mockCollection.create).toHaveBeenCalledTimes(1)
    expect(mockCollection.create).toHaveBeenCalledWith({ nombre: 'Ana', apellido: 'García' })
    // No second update call
    expect(mockCollection.update).not.toHaveBeenCalled()
  })

  it('creates with JSON body then uploads photo in a second request when file is non-empty', async () => {
    const created = makeEmpleado({ id: 'emp-new' })
    const updated = makeEmpleado({ id: 'emp-new', foto: 'photo.jpg' })
    mockCollection.create.mockResolvedValue(created)
    mockCollection.update.mockResolvedValue(updated)

    const fd = new FormData()
    fd.append('nombre', 'Ana')
    // Create a File with actual content so size > 0
    const file = new File(['img-data'], 'photo.jpg', { type: 'image/jpeg' })
    fd.append('foto', file)

    const result = await createEmpleado(fd)

    // First call: JSON body without photo key
    expect(mockCollection.create).toHaveBeenCalledWith({ nombre: 'Ana' })
    // Second call: FormData containing only the photo
    expect(mockCollection.update).toHaveBeenCalledTimes(1)
    const uploadArg = mockCollection.update.mock.calls[0][1] as FormData
    expect(uploadArg).toBeInstanceOf(FormData)
    expect(uploadArg.get('foto')).toBe(file)
    expect(result).toEqual(updated)
  })

  it('skips the photo upload when photo File has size === 0 (empty file input)', async () => {
    const created = makeEmpleado({ id: 'emp-new' })
    mockCollection.create.mockResolvedValue(created)

    const fd = new FormData()
    fd.append('nombre', 'Ana')
    const emptyFile = new File([], 'empty.jpg', { type: 'image/jpeg' })
    fd.append('foto', emptyFile)

    await createEmpleado(fd)

    expect(mockCollection.create).toHaveBeenCalledTimes(1)
    expect(mockCollection.update).not.toHaveBeenCalled()
  })
})

// ── updateEmpleado ────────────────────────────────────────────────────────────

describe('updateEmpleado', () => {
  it('updates with JSON body when no photo provided', async () => {
    const emp = makeEmpleado()
    mockCollection.update.mockResolvedValue(emp)

    const fd = new FormData()
    fd.append('nombre', 'Carlos')

    await updateEmpleado('emp1', fd)

    expect(mockCollection.update).toHaveBeenCalledTimes(1)
    expect(mockCollection.update).toHaveBeenCalledWith('emp1', { nombre: 'Carlos' })
  })

  it('calls update twice — JSON body first, then FormData with photo', async () => {
    const first = makeEmpleado()
    const second = makeEmpleado({ foto: 'new.jpg' })
    mockCollection.update
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(second)

    const fd = new FormData()
    fd.append('nombre', 'Carlos')
    const file = new File(['data'], 'new.jpg', { type: 'image/jpeg' })
    fd.append('foto', file)

    const result = await updateEmpleado('emp1', fd)

    expect(mockCollection.update).toHaveBeenCalledTimes(2)
    // First: JSON body
    expect(mockCollection.update).toHaveBeenNthCalledWith(1, 'emp1', { nombre: 'Carlos' })
    // Second: FormData with photo
    const uploadFd = mockCollection.update.mock.calls[1][1] as FormData
    expect(uploadFd).toBeInstanceOf(FormData)
    expect(uploadFd.get('foto')).toBe(file)
    expect(result).toEqual(second)
  })
})

// ── deleteEmpleado ────────────────────────────────────────────────────────────

describe('deleteEmpleado', () => {
  it('calls delete with the correct id', async () => {
    mockCollection.delete.mockResolvedValue(true)
    await deleteEmpleado('emp1')
    expect(mockCollection.delete).toHaveBeenCalledWith('emp1')
  })

  it('propagates errors', async () => {
    mockCollection.delete.mockRejectedValue(new Error('delete failed'))
    await expect(deleteEmpleado('emp1')).rejects.toThrow('delete failed')
  })
})

// ── linkUsuarioEmpleado ───────────────────────────────────────────────────────

describe('linkUsuarioEmpleado', () => {
  it('links an employee to a user account', async () => {
    const emp = makeEmpleado({ usuario: 'user1' })
    mockCollection.update.mockResolvedValue(emp)
    await linkUsuarioEmpleado('emp1', 'user1')
    expect(mockCollection.update).toHaveBeenCalledWith('emp1', { usuario: 'user1' })
  })

  it('unlinks by sending empty string when usuarioId is null', async () => {
    const emp = makeEmpleado({ usuario: '' })
    mockCollection.update.mockResolvedValue(emp)
    await linkUsuarioEmpleado('emp1', null)
    expect(mockCollection.update).toHaveBeenCalledWith('emp1', { usuario: '' })
  })
})

// ── getEmpleadoByUsuario ──────────────────────────────────────────────────────

describe('getEmpleadoByUsuario', () => {
  it('returns the employee when found', async () => {
    const emp = makeEmpleado()
    mockCollection.getFirstListItem.mockResolvedValue(emp)
    const result = await getEmpleadoByUsuario('user1')
    expect(result).toEqual(emp)
    expect(mockCollection.getFirstListItem).toHaveBeenCalledWith('usuario = "user1"')
  })

  it('returns null (not throws) when no employee is linked to that user', async () => {
    mockCollection.getFirstListItem.mockRejectedValue(new Error('not found'))
    const result = await getEmpleadoByUsuario('ghost-user')
    expect(result).toBeNull()
  })
})

// ── getFotoUrl ────────────────────────────────────────────────────────────────

describe('getFotoUrl', () => {
  it('returns null when employee has no foto', () => {
    const emp = makeEmpleado({ foto: '' })
    const result = getFotoUrl(emp)
    expect(result).toBeNull()
  })

  it('calls pb.files.getURL with the thumbnail option when foto exists', () => {
    mockFiles.getURL.mockReturnValue('https://pb/files/emp/photo.jpg?thumb=100x100')
    const emp = makeEmpleado({ foto: 'photo.jpg' })
    const result = getFotoUrl(emp)
    expect(mockFiles.getURL).toHaveBeenCalledWith(emp, 'photo.jpg', { thumb: '100x100' })
    expect(result).toBe('https://pb/files/emp/photo.jpg?thumb=100x100')
  })
})

// ── getDocumentos ─────────────────────────────────────────────────────────────

describe('getDocumentos', () => {
  it('queries documentos filtered by empleadoId, sorted by -created', async () => {
    mockCollection.getFullList.mockResolvedValue([])
    await getDocumentos('emp1')
    expect(mockCollection.getFullList).toHaveBeenCalledWith({
      filter: 'empleado = "emp1"',
      sort: '-created',
    })
  })

  it('returns the list of documents', async () => {
    const docs = [makeDocumento()]
    mockCollection.getFullList.mockResolvedValue(docs)
    const result = await getDocumentos('emp1')
    expect(result).toEqual(docs)
  })
})

// ── createDocumento ───────────────────────────────────────────────────────────
// Uses FormData cleanup pattern: remove empty files and empty strings.

describe('createDocumento', () => {
  it('creates a document and strips empty string fields before sending', async () => {
    const doc = makeDocumento()
    mockCollection.create.mockResolvedValue(doc)

    const fd = new FormData()
    fd.append('empleado', 'emp1')
    fd.append('tipo', 'dni')
    fd.append('fecha_vencimiento', '') // empty string — should be stripped

    await createDocumento(fd)

    const sentFd = mockCollection.create.mock.calls[0][0] as FormData
    expect(sentFd.get('empleado')).toBe('emp1')
    expect(sentFd.get('tipo')).toBe('dni')
    // Empty string was removed
    expect(sentFd.has('fecha_vencimiento')).toBe(false)
  })

  it('strips empty File objects (size === 0) before sending', async () => {
    const doc = makeDocumento()
    mockCollection.create.mockResolvedValue(doc)

    const fd = new FormData()
    fd.append('empleado', 'emp1')
    fd.append('tipo', 'contrato')
    const emptyFile = new File([], 'empty.pdf')
    fd.append('archivo', emptyFile)

    await createDocumento(fd)

    const sentFd = mockCollection.create.mock.calls[0][0] as FormData
    expect(sentFd.has('archivo')).toBe(false)
  })

  it('keeps non-empty File objects', async () => {
    const doc = makeDocumento()
    mockCollection.create.mockResolvedValue(doc)

    const fd = new FormData()
    fd.append('empleado', 'emp1')
    const realFile = new File(['pdf-content'], 'contrato.pdf', { type: 'application/pdf' })
    fd.append('archivo', realFile)

    await createDocumento(fd)

    const sentFd = mockCollection.create.mock.calls[0][0] as FormData
    expect(sentFd.get('archivo')).toBe(realFile)
  })

  it('propagates creation errors', async () => {
    mockCollection.create.mockRejectedValue(new Error('validation failed'))
    const fd = new FormData()
    fd.append('empleado', 'emp1')
    await expect(createDocumento(fd)).rejects.toThrow('validation failed')
  })
})

// ── deleteDocumento ───────────────────────────────────────────────────────────

describe('deleteDocumento', () => {
  it('calls delete on documentos with the correct id', async () => {
    mockCollection.delete.mockResolvedValue(true)
    await deleteDocumento('doc1')
    expect(mockCollection.delete).toHaveBeenCalledWith('doc1')
  })
})

// ── getArchivoUrl ─────────────────────────────────────────────────────────────

describe('getArchivoUrl', () => {
  it('returns null when document has no archivo', () => {
    const doc = makeDocumento({ archivo: '' })
    expect(getArchivoUrl(doc)).toBeNull()
  })

  it('calls pb.files.getURL without thumb option for documents', () => {
    mockFiles.getURL.mockReturnValue('https://pb/files/doc1/contrato.pdf')
    const doc = makeDocumento({ archivo: 'contrato.pdf' })
    const result = getArchivoUrl(doc)
    expect(mockFiles.getURL).toHaveBeenCalledWith(doc, 'contrato.pdf')
    expect(result).toBe('https://pb/files/doc1/contrato.pdf')
  })
})
