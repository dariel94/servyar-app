/// <reference types="node" />

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

interface CollectionRules {
  name: string
  listRule: string | null
  viewRule: string | null
  createRule: string | null
  updateRule: string | null
  deleteRule: string | null
}

const schema = JSON.parse(
  readFileSync(resolve(process.cwd(), 'pocketbase/pb_schema.json'), 'utf8'),
) as CollectionRules[]

const byName = new Map(schema.map(collection => [collection.name, collection]))
const protectedCollections = [
  'clientes',
  'servicios',
  'visitas',
  'capacitaciones',
  'maquinas',
  'materiales',
  'mantenimientos_maquinas',
  'documentos',
  'localizaciones',
]

describe('PocketBase RBAC schema', () => {
  it.each(protectedCollections)('%s no permite escrituras por mera autenticación', name => {
    const collection = byName.get(name)
    expect(collection, `Falta la colección ${name}`).toBeDefined()

    for (const action of ['createRule', 'updateRule', 'deleteRule'] as const) {
      const rule = collection?.[action] ?? ''
      expect(rule).toContain('@request.auth.rol')
      expect(rule.trim()).not.toMatch(/^@request\.auth\.id\s*!=\s*["']{2}$/)
    }
  })

  it('limita clientes a los roles definidos por el módulo', () => {
    const clientes = byName.get('clientes')
    expect(clientes?.listRule).toContain("'operaciones'")
    expect(clientes?.listRule).not.toContain("'supervisor'")
    expect(clientes?.listRule).not.toContain("'operario'")
  })

  it('filtra servicios de operario y encargado mediante sus turnos', () => {
    const servicios = byName.get('servicios')
    expect(servicios?.listRule).toContain('@collection.turnos.servicio ?= id')
    expect(servicios?.listRule).toContain('@collection.turnos.empleado.usuario ?= @request.auth.id')
  })

  it('impide que un supervisor atribuya visitas o capacitaciones a otro usuario', () => {
    for (const name of ['visitas', 'capacitaciones']) {
      expect(byName.get(name)?.createRule).toContain(
        '@request.body.supervisor = @request.auth.id',
      )
    }
  })
})
